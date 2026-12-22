// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at http://mozilla.org/MPL/2.0/.

function textOf(parent, name) {
  return parent.getElementsByTagNameNS("*", name)[0]?.textContent.trim() ?? "";
}

/**
 * The conversation id in an entry's link.
 *
 * @param {string} href
 * @returns {string}
 */
export function messageIdOf(href) {
  return /[?&]message_id=([^&#]+)/.exec(href)?.[1] ?? "";
}

/**
 * @param {string} xml
 * @returns {{email: string | null, messages: object[]} | null} The account
 *   and its unread messages, newest first, or null when this is not a feed.
 */
export function parseInboxFeed(xml) {
  const doc = new DOMParser().parseFromString(xml, "text/xml");
  const feed = doc.documentElement;
  if (feed.localName !== "feed") {
    return null;
  }
  const email = /\bfor\s+(\S+@\S+)/.exec(textOf(feed, "title"))?.[1] ?? null;
  const messages = [];
  for (const entry of feed.getElementsByTagNameNS("*", "entry")) {
    const author = entry.getElementsByTagNameNS("*", "author")[0];
    const href =
      entry.getElementsByTagNameNS("*", "link")[0]?.getAttribute("href") ?? "";
    messages.push({
      id: messageIdOf(href),
      title: textOf(entry, "title"),
      snippet: textOf(entry, "summary"),
      sender: author ? textOf(author, "name") : "",
      senderEmail: author ? textOf(author, "email") : "",
      time:
        Date.parse(textOf(entry, "modified") || textOf(entry, "issued")) || 0,
    });
  }
  messages.sort((a, b) => b.time - a.time);
  return { email, messages };
}
