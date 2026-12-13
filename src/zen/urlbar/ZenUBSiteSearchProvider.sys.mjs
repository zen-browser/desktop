/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { UrlbarProvider } from "moz-src:///browser/components/urlbar/UrlbarUtils.sys.mjs";
import { UrlbarShared } from "chrome://browser/content/urlbar/UrlbarShared.mjs";

const lazy = {};

ChromeUtils.defineESModuleGetters(lazy, {
  UrlbarResult: "chrome://browser/content/urlbar/UrlbarResult.mjs",
  ZenSiteSearch: "resource:///modules/ZenSiteSearch.sys.mjs",
});

ChromeUtils.defineLazyGetter(lazy, "l10n", () => {
  return new Localization(["browser/zen-general.ftl"], true);
});

/**
 * Answers the site search mode with the site's own results page.
 */
export class ZenUrlbarProviderSiteSearch extends UrlbarProvider {
  get name() {
    return "ZenUrlbarProviderSiteSearch";
  }

  /**
   * @returns {Values<typeof UrlbarShared.PROVIDER_TYPE>}
   */
  get type() {
    return UrlbarShared.PROVIDER_TYPE.HEURISTIC;
  }

  async isActive(queryContext) {
    return (
      queryContext.searchMode?.source ==
        UrlbarShared.RESULT_SOURCE.ZEN_SITE_SEARCH &&
      !!lazy.ZenSiteSearch.getById(queryContext.searchMode.zenSiteSearch)
    );
  }

  async startQuery(queryContext, addCallback) {
    const site = lazy.ZenSiteSearch.getById(
      queryContext.searchMode.zenSiteSearch
    );
    const query = queryContext.searchString.trim();
    const url = lazy.ZenSiteSearch.urlFor(site, query);
    addCallback(
      this,
      new lazy.UrlbarResult({
        type: UrlbarShared.RESULT_TYPE.URL,
        source: UrlbarShared.RESULT_SOURCE.ZEN_SITE_SEARCH,
        heuristic: true,
        payload: {
          url,
          title: query
            ? lazy.l10n.formatValueSync("zen-site-search-result", {
                name: site.name,
                query,
              })
            : site.name,
          icon: UrlbarShared.getIconForUrl(url),
        },
      })
    );
  }

  getPriority() {
    return 0;
  }
}
