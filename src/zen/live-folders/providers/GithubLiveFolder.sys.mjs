// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at http://mozilla.org/MPL/2.0/.

import { nsZenLiveFolderProvider } from "resource:///modules/zen/ZenLiveFolder.sys.mjs";

const lazy = {};

ChromeUtils.defineESModuleGetters(lazy, {
  ZenLittleWindow:
    "resource:///modules/zen/littlewindow/ZenLittleWindow.sys.mjs",
  authorName: "resource:///modules/zen/integrations/ZenGithubPulls.sys.mjs",
  pullItem: "resource:///modules/zen/integrations/ZenGithubPulls.sys.mjs",
});

const LOGIN_URL = "https://github.com/login";

export class nsGithubLiveFolderProvider extends nsZenLiveFolderProvider {
  static type = "github";

  #consecutiveEmptyFetches = 0;

  constructor({ id, state, manager }) {
    super({ id, state, manager });

    this.state.type = state.type;
    this.state.url =
      this.state.type === "pull-requests"
        ? "https://github.com/pulls"
        : "https://github.com/issues/assigned";

    this.state.options = state.options ?? {};
    this.state.repos = new Set(state.repos ?? []);
    this.state.options.repoExcludes = new Set(state.options.repoExcludes ?? []);
  }

  async fetchItems() {
    try {
      const hasAnyFilterEnabled =
        (this.state.options.authorMe ?? false) ||
        (this.state.options.assignedMe ?? true) ||
        (this.state.options.reviewRequested ?? false);

      if (!hasAnyFilterEnabled) {
        return "zen-live-folder-github-no-filter";
      }

      if (
        this.state.type === "pull-requests" &&
        typeof this.state.isJsonApi !== "boolean" &&
        !Services.prefs.getBoolPref(
          "zen.live-folders.github.skip-new-pr-ui-check",
          false
        )
      ) {
        const { text, status } = await this.fetch(this.state.url, {
          headers: {
            Accept: "application/json,text/html",
          },
        });
        if (status === 404) {
          return "zen-live-folder-github-no-auth";
        }
        // Don't decide the page format from an error response, try again on
        // the next fetch instead.
        if (status !== 200) {
          return "zen-live-folder-failed-fetch";
        }
        try {
          JSON.parse(text);
          this.state.isJsonApi = true;
        } catch {
          this.state.isJsonApi = false;
        }
      }

      const queries = this.#buildSearchOptions();
      const requests = await Promise.all(
        queries.map(query => {
          const url = new URL(this.state.url);
          url.searchParams.set("q", query);

          if (this.state.type === "pull-requests") {
            return this.parsePullRequests(url.href);
          }

          return this.parseIssues(url.href);
        })
      );

      const combinedItems = new Map();
      const combinedActiveRepos = new Set();

      for (const { status, items, activeRepos } of requests) {
        // Assume no auth
        if (status === 404) {
          return "zen-live-folder-github-no-auth";
        }

        // Any other error (rate limit, server error) is a failed fetch, not an
        // empty result. Otherwise every tab in the folder gets closed and the
        // known repositories are cleared.
        if (status !== 200) {
          return "zen-live-folder-failed-fetch";
        }

        if (items) {
          for (const item of items) {
            combinedItems.set(item.id, item);
          }
        }

        if (activeRepos) {
          for (const repo of activeRepos) {
            combinedActiveRepos.add(repo);
          }
        }
      }

      // A 200 with an empty result set is indistinguishable from a session that
      // lost access to the repositories, so only trust a second empty fetch.
      if (combinedItems.size) {
        this.#consecutiveEmptyFetches = 0;
      } else if (this.state.repos.size && ++this.#consecutiveEmptyFetches < 2) {
        return "zen-live-folder-failed-fetch";
      }

      // Never drop the known repositories on an empty fetch, or the repository
      // filter submenu stays disabled until some later fetch returns items.
      if (combinedActiveRepos.size) {
        this.state.repos = combinedActiveRepos;
      }

      return Array.from(combinedItems.values());
    } catch (error) {
      console.error("Error fetching or parsing GitHub issues:", error);
      return "zen-live-folder-failed-fetch";
    }
  }

  async parsePullRequests(url) {
    const { text, status } = await this.fetch(url, {
      headers: {
        Accept: "application/json,text/html",
      },
    });

    if (status !== 200) {
      return { status };
    }

    let parsedJson = null;
    try {
      parsedJson = JSON.parse(text);
      this.state.isJsonApi = true;
    } catch {
      if (this.state.isJsonApi) {
        this.state.isJsonApi = false;
        // throw to indicate user to re-try (Url may contain invalid params for non-json /pulls)
        throw new Error("Unexpected content type");
      }
    }

    if (parsedJson) {
      const results =
        parsedJson.payload.pullsDashboardSurfaceContentRoute.results;

      const items = [];
      const activeRepos = new Set();

      for (const pr of results) {
        activeRepos.add(pr.repoNameWithOwner);
        items.push({
          id: `${pr.repoNameWithOwner}#${pr.number}`,
          title: pr.title,
          subtitle: lazy.authorName(pr.author.displayLogin),
          icon: "chrome://browser/content/zen-images/favicons/github.svg",
          url: pr.permalink,
          details: lazy.pullItem(pr),
        });
      }

      return {
        status,

        items,
        activeRepos,
      };
    }
    const document = new DOMParser().parseFromString(text, "text/html");
    const issues = document.querySelectorAll("div[id^=issue_]");

    const items = [];
    const activeRepos = new Set();

    if (issues.length) {
      const authors = document.querySelectorAll(".opened-by a");
      const titles = document.querySelectorAll("a[id^=issue_]");

      for (let i = 0; i < issues.length; i++) {
        const author = authors[i].textContent;
        const title = titles[i].textContent;

        const repo = titles[i].previousElementSibling.textContent.trim();
        if (repo) {
          activeRepos.add(repo);
        }

        const idMatch = authors[i].parentElement.textContent
          .match(/#[0-9]+/)
          .shift();

        items.push({
          title,
          subtitle: lazy.authorName(author),
          icon: "chrome://browser/content/zen-images/favicons/github.svg",
          url: new URL(titles[i].href, this.state.url),
          id: `${repo}${idMatch}`,
        });
      }
    }

    return {
      status,

      items,
      activeRepos,
    };
  }

  async parseIssues(url) {
    const { text, status } = await this.fetch(url);

    if (status !== 200) {
      return { status };
    }

    const document = new DOMParser().parseFromString(text, "text/html");
    const links = document.querySelectorAll(
      'a[data-testid="issue-listitem-title-link"]'
    );
    const items = [];
    const activeRepos = new Set();

    for (const link of links) {
      const issueUrl = new URL(link.getAttribute("href"), this.state.url);
      const pathMatch = issueUrl.pathname.match(
        /^\/([^/]+\/[^/]+)\/(?:issues|pull)\/([0-9]+)/
      );
      if (!pathMatch) {
        continue;
      }

      const [, repo, number] = pathMatch;
      activeRepos.add(repo);

      const author = link
        .closest("li")
        ?.querySelector('[data-testid="author-filter-link"]')
        ?.lastChild?.textContent.trim();

      items.push({
        title: link.textContent.trim(),
        subtitle: lazy.authorName(author),
        icon: "chrome://browser/content/zen-images/favicons/github.svg",
        url: issueUrl.href,
        id: `${repo}#${number}`,
      });
    }

    return {
      status,

      items,
      activeRepos,
    };
  }

  #buildSearchOptions() {
    const baseQuery = [
      this.state.type === "pull-requests" ? "is:pr" : "is:issue",
      "is:open",
      "archived:false",
      "sort:updated-desc",
    ];

    if (
      this.state.type === "pull-requests" &&
      !(this.state.options.includeDrafts ?? true)
    ) {
      baseQuery.push("draft:false");
    }

    const options = [
      {
        value: "author:@me",
        enabled: this.state.options.authorMe ?? false,
      },
      {
        value: "assignee:@me",
        enabled: this.state.options.assignedMe ?? true,
      },
      {
        value: "user-review-requested:@me",
        enabled: this.state.options.reviewRequested ?? false,
      },
    ];

    const excluded = this.state.options.repoExcludes;
    for (const repo of excluded) {
      if (repo && repo.trim()) {
        baseQuery.push(`-repo:${repo.trim()}`);
      }
    }

    const queries = [];
    for (const option of options) {
      if (option.enabled) {
        queries.push(option.value);
      }
    }

    const searchParams = [];
    if (this.state.type === "pull-requests" && !this.state.isJsonApi) {
      for (const query of queries) {
        searchParams.push(`${baseQuery.join(" ")} ${query}`);
      }

      return searchParams;
    }

    // type: issues or pull requests json api
    return [`${baseQuery.join(" ")} (${queries.join(" OR ")})`];
  }

  get options() {
    const excluded = this.state.options.repoExcludes;
    const repoOptions = Array.from(this.state.repos.union(excluded))
      .sort((a, b) => a.localeCompare(b))
      .map(repo => ({
        l10nId: "zen-live-folder-github-option-repo",
        l10nArgs: { repo },

        key: "repoExclude",
        value: repo,

        type: "checkbox",
        checked: !excluded.has(repo),
      }));

    if (repoOptions.length) {
      repoOptions.push({ type: "separator" });
    }

    repoOptions.push({
      l10nId: "zen-live-folder-github-option-repo-list-note",
      disabled: true,
    });

    return [
      {
        l10nId: "zen-live-folder-github-option-author-self",
        key: "authorMe",
        checked: this.state.options.authorMe ?? false,
      },
      {
        l10nId: "zen-live-folder-github-option-assigned-self",
        key: "assignedMe",
        checked: this.state.options.assignedMe ?? true,
      },
      {
        l10nId: "zen-live-folder-github-option-review-requested",
        key: "reviewRequested",
        checked: this.state.options.reviewRequested ?? false,
        hidden: this.state.type === "issues",
      },
      {
        l10nId: "zen-live-folder-github-option-include-drafts",
        key: "includeDrafts",
        checked: this.state.options.includeDrafts ?? true,
        hidden: this.state.type !== "pull-requests",
      },
      { type: "separator" },
      {
        l10nId: "zen-live-folder-github-option-repo-filter",
        key: "repoExclude",
        options: repoOptions,
        // 1 repo + separator + note = 3 options, so if we have less than 4 options it means we don't have any repo to exclude
        disabled: repoOptions.length < 4,
      },
    ];
  }

  onOptionTrigger(option) {
    super.onOptionTrigger(option);

    const key = option.getAttribute("option-key");
    const checked = option.hasAttribute("checked");
    if (!this.options.some(x => x.key === key)) {
      return;
    }

    if (key === "repoExclude") {
      const repo = option.getAttribute("option-value");
      if (!repo) {
        return;
      }

      const excluded = this.state.options.repoExcludes;
      if (checked) {
        excluded.delete(repo);
      } else {
        excluded.add(repo);
      }

      this.state.options.repoExcludes = excluded;
    } else {
      this.state.options[key] = checked;
    }

    this.refresh();
    this.requestSave();
  }

  async onActionButtonClick(errorId) {
    super.onActionButtonClick(errorId);

    switch (errorId) {
      case "zen-live-folder-github-no-auth": {
        const win = this.manager.window;
        if (!lazy.ZenLittleWindow.open({ openerWindow: win, url: LOGIN_URL })) {
          win.gBrowser.selectedTab = win.gBrowser.addTrustedTab(LOGIN_URL);
        }
        break;
      }
      case "zen-live-folder-github-no-filter": {
        this.refresh();
        break;
      }
    }
  }

  serialize() {
    return {
      state: {
        ...this.state,
        repos: Array.from(this.state.repos),
        options: {
          ...this.state.options,
          repoExcludes: Array.from(this.state.options.repoExcludes),
        },
      },
    };
  }
}
