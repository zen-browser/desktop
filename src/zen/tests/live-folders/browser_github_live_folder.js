/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

ChromeUtils.defineESModuleGetters(this, {
  sinon: "resource://testing-common/Sinon.sys.mjs",
  nsGithubLiveFolderProvider:
    "resource:///modules/zen/GithubLiveFolder.sys.mjs",
});

function getGithubProviderForTest(sandbox, customOptions = {}) {
  const defaultOptions = {
    authorMe: true,
    assignedMe: false,
    reviewRequested: false,
    ...customOptions,
  };

  const mockManager = {
    saveState: sandbox.spy(),
  };

  const initialState = {
    interval: 60,
    maxItems: 10,
    lastFetched: 0,
    type: customOptions.type,
    host: customOptions.host,
    options: defaultOptions,
  };

  let instance = new nsGithubLiveFolderProvider({
    id: "test-github-folder",
    state: initialState,
    manager: mockManager,
  });

  sandbox.stub(instance, "fetch");
  return instance;
}

add_task(async function test_fetch_items_url_construction() {
  info(
    "should construct the correct GitHub search URL based on default options"
  );

  let sandbox = sinon.createSandbox();

  let instance = getGithubProviderForTest(sandbox, {
    authorMe: true,
    assignedMe: false,
    reviewRequested: false,
    type: "pull-requests",
  });

  instance.fetch.resolves({
    status: 200,
    text: "<html></html>",
  });

  await instance.fetchItems();

  Assert.ok(instance.fetch.calledOnce, "Fetch should be called once");

  const fetchedUrl = new URL(instance.fetch.firstCall.args[0]);
  const searchParams = fetchedUrl.searchParams;

  Assert.ok(
    fetchedUrl.href.startsWith("https://github.com/pulls"),
    "PR type should use /pulls endpoint"
  );

  const query = searchParams.get("q");
  Assert.ok(query.includes("is:open"), "Should include state:open");
  Assert.ok(query.includes("is:pr"), "Should include is:PR");
  Assert.ok(query.includes("archived:false"), "Should include archived:false");
  Assert.ok(query.includes("author:@me"), "Should include author:@me");
  Assert.ok(!query.includes("assignee:@me"), "Should NOT include assignee:@me");
  Assert.ok(
    !query.includes("review-requested:@me"),
    "Should NOT include review-requested"
  );
  Assert.ok(
    !query.includes("draft:false"),
    "Should include draft pull requests by default"
  );

  sandbox.restore();
});

add_task(async function test_fetch_items_url_complex_options() {
  info("should construct query with multiple enabled options");

  let sandbox = sinon.createSandbox();

  let instance = getGithubProviderForTest(sandbox, {
    authorMe: true,
    assignedMe: true,
    includeDrafts: false,
    reviewRequested: true,
    type: "pull-requests",
  });

  instance.state.isJsonApi = true;

  instance.fetch.resolves({
    status: 200,
    text: "<html></html>",
  });

  await instance.fetchItems();

  const fetchedUrl = new URL(instance.fetch.firstCall.args[0]);
  const query = fetchedUrl.searchParams.get("q");

  Assert.ok(query.includes("author:@me"), "Should include author");
  Assert.ok(query.includes("assignee:@me"), "Should include assignee");
  Assert.ok(
    query.includes("user-review-requested:@me"),
    "Should include user-review-requested"
  );
  Assert.ok(
    query.includes("draft:false"),
    "Should exclude draft pull requests"
  );

  Assert.ok(query.includes(" OR "), "Should contain OR operators");
  sandbox.restore();
});

add_task(async function test_html_parsing_logic() {
  info("should parse HTML and return structured items");

  let sandbox = sinon.createSandbox();
  let instance = getGithubProviderForTest(sandbox);

  const mockHtml = `
    <html>
      <body>
        <ul>
          <li class="ListItem-module__listItem__wBJcm">
            <h4><a data-testid="issue-listitem-title-link" href="https://github.com/zen-browser/desktop/issues/101"><span><span>Fix the login bug</span></span></a></h4>
            <div class="Description-module__container__hpqJz">
              <span>zen-browser/desktop#101</span>
              <span> · <button data-testid="author-filter-link"><span class="prc-VisuallyHidden-VisuallyHidden-Q0qSB">Filter by author </span>UserA</button></span>
            </div>
          </li>
          <li class="ListItem-module__listItem__wBJcm">
            <h4><a data-testid="issue-listitem-title-link" href="https://github.com/zen-browser/desktop/pull/102"><span><span>Add dark mode</span></span></a></h4>
            <div class="Description-module__container__hpqJz">
              <span>zen-browser/desktop#102</span>
              <span> · <button data-testid="author-filter-link"><span class="prc-VisuallyHidden-VisuallyHidden-Q0qSB">Filter by author </span>UserB</button></span>
            </div>
          </li>
        </ul>
      </body>
    </html>
  `;

  instance.fetch.resolves({
    text: mockHtml,
    status: 200,
  });

  const items = await instance.fetchItems();

  Assert.equal(items.length, 2, "Should find 2 items");

  Assert.equal(items[0].title, "Fix the login bug");
  Assert.equal(items[0].subtitle, "UserA");
  Assert.equal(items[0].id, "zen-browser/desktop#101");
  Assert.equal(
    items[0].url,
    "https://github.com/zen-browser/desktop/issues/101"
  );

  Assert.equal(items[1].title, "Add dark mode");
  Assert.equal(items[1].subtitle, "UserB");
  Assert.equal(items[1].id, "zen-browser/desktop#102");
  Assert.equal(items[1].url, "https://github.com/zen-browser/desktop/pull/102");

  sandbox.restore();
});

add_task(async function test_fetch_network_error() {
  info("should gracefully handle network exceptions");

  let sandbox = sinon.createSandbox();
  let instance = getGithubProviderForTest(sandbox);

  instance.fetch.rejects(new Error("Network down"));

  const errorId = await instance.fetchItems();
  Assert.equal(
    errorId,
    "zen-live-folder-failed-fetch",
    "Should return an error on failed fetch"
  );

  sandbox.restore();
});

add_task(async function test_no_filter_enabled_returns_error() {
  info(
    "should short-circuit and return the no-filter error when every option is off"
  );

  let sandbox = sinon.createSandbox();
  let instance = getGithubProviderForTest(sandbox, {
    type: "pull-requests",
    authorMe: false,
    assignedMe: false,
    reviewRequested: false,
  });

  const result = await instance.fetchItems();

  Assert.equal(
    result,
    "zen-live-folder-github-no-filter",
    "Should return the no-filter error id"
  );
  Assert.ok(
    instance.fetch.notCalled,
    "Should not issue a fetch when no filter is enabled"
  );

  sandbox.restore();
});

add_task(async function test_custom_host_state_construction() {
  info("should construct state correctly with custom host");

  let sandbox = sinon.createSandbox();

  // PR type
  let prInstance = getGithubProviderForTest(sandbox, {
    type: "pull-requests",
    host: "https://github.corp.com",
  });
  Assert.equal(
    prInstance.state.host,
    "https://github.corp.com",
    "Custom host should be preserved"
  );
  Assert.ok(
    prInstance.state.url.startsWith("https://github.corp.com/pulls"),
    "URL should use custom host for PRs"
  );

  // Issues type
  let issueInstance = getGithubProviderForTest(sandbox, {
    type: "issues",
    host: "https://github.corp.com",
  });
  Assert.ok(
    issueInstance.state.url.startsWith(
      "https://github.corp.com/issues/assigned"
    ),
    "URL should use custom host for issues"
  );

  sandbox.restore();
});

add_task(async function test_non_2xx_triggers_auth_error() {
  info("should treat non-2xx responses as auth errors for github.com");

  let sandbox = sinon.createSandbox();
  let instance = getGithubProviderForTest(sandbox, {
    type: "pull-requests",
  });

  instance.fetch.resolves({
    status: 403,
    text: "<html>Forbidden</html>",
  });

  const errorId = await instance.fetchItems();
  Assert.equal(
    errorId,
    "zen-live-folder-github-no-auth",
    "Should return auth error for 403 status"
  );

  sandbox.restore();
});

add_task(async function test_404_returns_no_auth() {
  info("should treat a 404 as a missing-auth signal");

  let sandbox = sinon.createSandbox();
  let instance = getGithubProviderForTest(sandbox, {
    type: "pull-requests",
    authorMe: true,
  });

  instance.fetch.resolves({ status: 404, text: "" });

  const result = await instance.fetchItems();

  Assert.equal(
    result,
    "zen-live-folder-github-no-auth",
    "Should return the no-auth error id"
  );

  sandbox.restore();
});

add_task(async function test_empty_results_triggers_auth_error() {
  info("should treat empty results as auth error (login page returned)");

  let sandbox = sinon.createSandbox();
  let instance = getGithubProviderForTest(sandbox);

  instance.fetch.resolves({
    status: 200,
    text: "<html><body>Please log in</body></html>",
  });

  const errorId = await instance.fetchItems();
  Assert.equal(
    errorId,
    "zen-live-folder-github-no-auth",
    "Should return auth error when 200 but no items parsed"
  );

  sandbox.restore();
});

add_task(async function test_state_host_defaults() {
  info("should default host to github.com when not specified");

  let sandbox = sinon.createSandbox();

  let instance = getGithubProviderForTest(sandbox, {
    type: "pull-requests",
  });
  Assert.equal(
    instance.state.host,
    "https://github.com",
    "Default host should be github.com"
  );
  Assert.ok(
    instance.state.url.startsWith("https://github.com/pulls"),
    "URL should use github.com for PRs"
  );

  let gheInstance = getGithubProviderForTest(sandbox, {
    type: "issues",
    host: "https://github.corp.com",
  });
  Assert.equal(
    gheInstance.state.host,
    "https://github.corp.com",
    "Custom host should be preserved"
  );
  Assert.ok(
    gheInstance.state.url.startsWith("https://github.corp.com/issues/assigned"),
    "URL should use custom host for issues"
  );

  sandbox.restore();
});

add_task(async function test_server_error_returns_failed_fetch() {
  info("should treat a rate limit or server error as a failed fetch");

  let sandbox = sinon.createSandbox();
  let instance = getGithubProviderForTest(sandbox, {
    type: "pull-requests",
    authorMe: true,
  });
  instance.state.repos = new Set(["zen-browser/desktop"]);

  for (const status of [429, 500, 503]) {
    instance.fetch.resolves({ status, text: "" });

    const result = await instance.fetchItems();

    Assert.equal(
      result,
      "zen-live-folder-failed-fetch",
      `Should return a fetch error for status ${status}, not an empty list`
    );
    Assert.deepEqual(
      [...instance.state.repos],
      ["zen-browser/desktop"],
      "Should keep the known repositories"
    );
  }

  sandbox.restore();
});

add_task(async function test_repo_excludes_emit_negative_repo_filters() {
  info("should add -repo:<repo> clauses for each excluded repository");

  let sandbox = sinon.createSandbox();
  let instance = getGithubProviderForTest(sandbox, {
    type: "pull-requests",
    authorMe: true,
    assignedMe: false,
    reviewRequested: false,
    repoExcludes: ["zen-browser/desktop", "foo/bar"],
  });

  instance.fetch.resolves({ status: 200, text: "<html></html>" });

  await instance.fetchItems();

  const fetchedUrl = new URL(instance.fetch.firstCall.args[0]);
  const query = fetchedUrl.searchParams.get("q");

  Assert.ok(
    query.includes("-repo:zen-browser/desktop"),
    "Should exclude zen-browser/desktop from the query"
  );
  Assert.ok(
    query.includes("-repo:foo/bar"),
    "Should exclude foo/bar from the query"
  );

  sandbox.restore();
});

add_task(async function test_pull_requests_json_api_parsing() {
  info("should parse the new PR dashboard JSON payload");

  let sandbox = sinon.createSandbox();
  let instance = getGithubProviderForTest(sandbox, {
    type: "pull-requests",
    authorMe: true,
  });

  const payload = JSON.stringify({
    payload: {
      pullsDashboardSurfaceContentRoute: {
        results: [
          {
            repoNameWithOwner: "zen-browser/desktop",
            number: 42,
            title: "Add live folders",
            author: { displayLogin: "alice" },
            permalink: "https://github.com/zen-browser/desktop/pull/42",
            updatedAt: "2026-12-01T10:00:00Z",
          },
          {
            repoNameWithOwner: "zen-browser/desktop",
            number: 43,
            title: "Fix bug",
            author: { displayLogin: "bob" },
            permalink: "https://github.com/zen-browser/desktop/pull/43",
          },
          {
            repoNameWithOwner: "zen-browser/desktop",
            number: 44,
            title: "Bump deps",
            author: { displayLogin: "dependabot[bot]" },
            permalink: "https://github.com/zen-browser/desktop/pull/44",
          },
        ],
      },
    },
  });

  instance.fetch.resolves({ status: 200, text: payload });

  const items = await instance.fetchItems();

  Assert.equal(items.length, 3, "Should parse the PRs from the JSON payload");
  Assert.equal(items[0].id, "zen-browser/desktop#42");
  Assert.equal(items[0].title, "Add live folders");
  Assert.equal(items[0].subtitle, "alice");
  Assert.equal(items[0].url, "https://github.com/zen-browser/desktop/pull/42");
  Assert.equal(items[1].id, "zen-browser/desktop#43");
  Assert.equal(
    items[0].details.updatedAt,
    Date.parse("2026-12-01T10:00:00Z"),
    "The timestamp comes through as the search gave it"
  );
  Assert.equal(
    items[2].subtitle,
    "dependabot",
    "A bot's tab is labelled without its [bot]"
  );
  Assert.ok(
    instance.state.isJsonApi,
    "Should mark the provider as using the JSON API"
  );

  sandbox.restore();
});

add_task(async function test_pull_requests_json_api_falls_back_to_html() {
  info(
    "should fall back to HTML parsing when an HTML response arrives unexpectedly"
  );

  let sandbox = sinon.createSandbox();
  let instance = getGithubProviderForTest(sandbox, {
    type: "pull-requests",
    authorMe: true,
  });

  // Simulate a previous fetch having locked the provider into JSON-API mode.
  instance.state.isJsonApi = true;

  instance.fetch.resolves({
    status: 200,
    text: "<html><body>not JSON</body></html>",
  });

  const result = await instance.fetchItems();

  Assert.equal(
    instance.state.isJsonApi,
    false,
    "Should clear isJsonApi after seeing a non-JSON response"
  );
  Assert.equal(
    result,
    "zen-live-folder-failed-fetch",
    "Should surface a fetch error so the user is prompted to retry"
  );

  sandbox.restore();
});
