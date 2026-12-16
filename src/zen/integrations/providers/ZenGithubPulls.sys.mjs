// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at http://mozilla.org/MPL/2.0/.

/**
 * @param {nsIURI} uri
 * @returns {{repo: string, number: number} | null} The pull request a GitHub
 *   page is about, or null for any other page.
 */
export function parsePullUrl(uri) {
  const match = /^\/([^/]+\/[^/]+)\/pull\/(\d+)(?:\/|$)/.exec(uri.filePath);
  return match ? { repo: match[1], number: Number(match[2]) } : null;
}

/**
 * A bot's login carries a [bot] suffix that neither its name nor its avatar
 * path is under.
 *
 * @param {string} [login]
 * @returns {string}
 */
export function authorName(login) {
  return (login ?? "").replace(/\[bot\]$/, "");
}

/**
 * What the panel shows for a pull request, from its dashboard result.
 *
 * @param {object} pr
 * @returns {object}
 */
export function pullItem(pr) {
  const author = authorName(pr.author?.displayLogin);
  return {
    id: pr.id ?? `${pr.repoNameWithOwner}#${pr.number}`,
    repo: pr.repoNameWithOwner,
    number: pr.number,
    title: pr.title ?? "",
    author,
    avatarUrl: author ? `https://github.com/${author}.png?size=40` : "",
    url: pr.permalink,
    state: pr.displayState ?? pr.state ?? "OPEN",
    isDraft: !!pr.isDraft,
    commentCount: pr.commentCount ?? 0,
    updatedAt: Date.parse(pr.updatedAt) || 0,
  };
}
