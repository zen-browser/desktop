// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at http://mozilla.org/MPL/2.0/.

function unwrap(record) {
  const value = record?.value;
  return value && "value" in value && "role" in value ? value.value : value;
}

/**
 * The workspaces in a loadUserContent answer, in the order the sidebar
 * lists them.
 *
 * @param {object} json
 * @returns {{id: string, name: string}[]}
 */
export function workspacesOf(json) {
  const spaces = json?.recordMap?.space ?? {};
  const views = Object.values(json?.recordMap?.space_view ?? {}).map(unwrap);
  const ordered = views.map(view => view?.space_id).filter(id => spaces[id]);
  const ids = [...new Set([...ordered, ...Object.keys(spaces)])];
  return ids.map(id => ({ id, name: unwrap(spaces[id])?.name ?? "" }));
}

/**
 * The pages in a getRecentPageVisits answer, most recently visited first.
 *
 * @param {object} json
 * @returns {{id: string, title: string, icon: string, time: number}[]}
 */
export function parseRecentPages(json) {
  const pages = Array.isArray(json?.pages) ? json.pages : [];
  return pages
    .filter(page => page?.id)
    .map(page => ({
      id: page.id,
      title: page.name ?? "",
      icon: page.iconEmoji ?? "",
      time: Number(page.visitedAt) || 0,
    }))
    .sort((a, b) => b.time - a.time);
}
