// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at http://mozilla.org/MPL/2.0/.

// Google Calendar still serves its old embeddable agenda as plain HTML at
// /calendar/u/N/htmlembed?mode=AGENDA, one `.date-section` per day with a
// `tr.event` per event, and it honours the signed-in session when the source
// is one of the user's own calendars. Asking for it in English keeps the
// time column parseable.

// A clock time: "9", "9:30", "14h", "9h30", each optionally with am/pm in
// the forms "am", "a.m." and "p. m.". A bare hour only counts inside a range.
const TIME =
  /(\d{1,2})(?:[:.h](\d{2})|h)?(?:\s?([ap])\.?\s?m\.?)?(?=[\s,–—-]|$)/gi;
const RANGE_SEPARATOR = /^\s*(?:–|—|-|to|a|bis|à|hasta|até|al?)\s*$/i;

function parseClock(text) {
  const times = [];
  for (const match of text.matchAll(TIME)) {
    const hours = Number(match[1]);
    const minutes = Number(match[2] || 0);
    if (hours > 24 || minutes > 59) {
      continue;
    }
    times.push({
      hours,
      minutes,
      meridiem: match[3]?.toLowerCase(),
      strong: match[2] !== undefined || /h/i.test(match[0]) || !!match[3],
      index: match.index,
      end: match.index + match[0].length,
    });
  }
  return times;
}

function toMinutes({ hours, minutes, meridiem }, fallbackMeridiem) {
  const m = meridiem || fallbackMeridiem;
  if (m === "p" && hours < 12) {
    hours += 12;
  } else if (m === "a" && hours === 12) {
    hours = 0;
  }
  return hours * 60 + minutes;
}

/**
 * The first time range in a label, in minutes from midnight, and the label
 * with that range taken out. "9:30 – 10:15am", "9 to 10am", "14:00 – 15:30",
 * "9h30 à 10h" and a lone "9am" are all understood, and an AM/PM marker on
 * the end applies to the start as well.
 *
 * @param {string} label
 * @returns {{start: number, end: number | null, rest: string} | null}
 */
export function parseTimeRange(label) {
  const text = label.replace(/\s+/g, " ").trim();
  const times = parseClock(text);
  for (let i = 0; i < times.length; i++) {
    const first = times[i];
    const second = times[i + 1];
    const ranged =
      second && RANGE_SEPARATOR.test(text.slice(first.end, second.index));
    if (!first.strong && !(ranged && second.strong)) {
      continue;
    }
    const end = ranged ? toMinutes(second, first.meridiem) : null;
    const start = toMinutes(first, ranged ? second.meridiem : undefined);
    const consumed = ranged ? second.end : first.end;
    const before = text
      .slice(0, first.index)
      .replace(/\b(?:de|from|von|dalle|das)\s*$/i, "");
    const rest = `${before} ${text.slice(consumed)}`
      .replace(/\s+/g, " ")
      .replace(/,\s*,/g, ",")
      .replace(/^[\s,]+|[\s,]+$/g, "");
    return { start, end, rest };
  }
  return null;
}

/**
 * Reads the events of the first day in an agenda page.
 *
 * @param {string} html - The agenda page.
 * @param {number} dayStart - Local midnight of the day asked for, in ms.
 * @returns {object[]} Items sorted all-day first, then by start.
 */
export function parseAgenda(html, dayStart) {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const section = doc.querySelector(".date-section");
  const items = [];
  const seen = new Set();
  for (const row of section?.querySelectorAll("tr.event") || []) {
    const title = row
      .querySelector(".event-summary")
      ?.textContent.replace(/\s+/g, " ")
      .trim();
    if (!title) {
      continue;
    }
    const href = row.querySelector("a.event-link")?.getAttribute("href") || "";
    const eid = /[?&]eid=([^&]+)/.exec(href)?.[1] || "";
    const time = row.querySelector(".event-time")?.textContent || "";
    const range = parseTimeRange(time);
    const key = `${eid || title}|${range?.start ?? "day"}`;
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    // Times are wall-clock minutes, so they go through the local calendar
    // rather than being added to midnight, which a clock change would skew.
    const at = minutes => new Date(dayStart).setHours(0, minutes, 0, 0);
    let start = dayStart;
    let end = at(1440);
    if (range) {
      start = at(range.start);
      if (range.end === null) {
        end = at(range.start + 60);
      } else {
        end = at(range.end > range.start ? range.end : range.end + 1440);
      }
    }
    items.push({
      id: key,
      eid,
      title,
      allDay: !range,
      start,
      end,
      color: "",
    });
  }
  items.sort(
    (a, b) => Number(b.allDay) - Number(a.allDay) || a.start - b.start
  );
  return items;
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
    if (event.status === "cancelled") {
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
    const meetUrl =
      event.hangoutLink ||
      event.conferenceData?.entryPoints?.find(
        point => point.entryPointType === "video"
      )?.uri ||
      "";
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
