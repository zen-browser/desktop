// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at http://mozilla.org/MPL/2.0/.

export function isWebUrl(url) {
  const protocol = URL.parse(url)?.protocol;
  return protocol === "https:" || protocol === "http:";
}

/**
 * Reads the events of a Google Calendar `events.list` API response. The API
 * gives real end times and conference links, which the agenda page does not.
 *
 * @param {object} payload - The parsed JSON of the events call.
 * @returns {object[]} Items sorted all-day first, then by start.
 */
export function parseEvents(payload) {
  const items = [];
  for (const event of payload?.items || []) {
    const response = event.attendees?.find(attendee => attendee.self)
      ?.responseStatus;
    if (
      event.status === "cancelled" ||
      response === "declined" ||
      response === "needsAction"
    ) {
      continue;
    }
    const title = (event.summary || "").replace(/\s+/g, " ").trim();
    if (!title) {
      continue;
    }
    const allDay = !!event.start?.date && !event.start?.dateTime;
    const at = part =>
      part?.dateTime
        ? new Date(part.dateTime).getTime()
        : new Date(`${part.date}T00:00:00`).getTime();
    const video =
      event.hangoutLink ||
      event.conferenceData?.entryPoints?.find(
        point => point.entryPointType === "video"
      )?.uri ||
      "";
    const meetUrl = isWebUrl(video) ? video : "";
    items.push({
      id: event.id,
      title,
      allDay,
      start: at(event.start),
      end: at(event.end),
      htmlLink: event.htmlLink || "",
      meetUrl,
      location: (event.location || "").replace(/\s+/g, " ").trim(),
      color: "",
    });
  }
  items.sort(
    (a, b) => Number(b.allDay) - Number(a.allDay) || a.start - b.start
  );
  return items;
}

/**
 * The signed-in account's address, read from the calendar app's own page
 *
 * @param {string} html
 * @returns {string} The address, or "" when none was found.
 */
export function findAccountEmail(html) {
  const menu = /aria-label="[^"]*\(([^)"@\s]+@[^)"\s]+)\)/.exec(html);
  if (menu) {
    return menu[1];
  }
  const candidates = html.match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g) || [];
  return (
    candidates.find(
      email => !/(?:gstatic|googleusercontent|schema|w3)\./i.test(email)
    ) || ""
  );
}
