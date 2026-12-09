/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

add_task(function test_time_ranges() {
  const cases = [
    ["9:30 – 10:15am", 570, 615, ""],
    ["9am to 10am", 540, 600, ""],
    ["12:30 – 1pm", 750, 780, ""],
    ["11:30am – 12:15pm", 690, 735, ""],
    ["14:00 – 15:30", 840, 930, ""],
    ["9h30 à 10h", 570, 600, ""],
    ["9am", 540, null, ""],
    ["12am – 1am", 0, 60, ""],
    ["De 19:00 a 20:00, Comida", 1140, 1200, "Comida"],
    ["Planning, 10 – 11am, Work", 600, 660, "Planning, Work"],
  ];
  for (const [label, start, end, rest] of cases) {
    Assert.deepEqual(
      parseTimeRange(label),
      { start, end, rest },
      `"${label}" parses`
    );
  }
  Assert.equal(parseTimeRange(""), null, "An empty time column is all-day");
  Assert.equal(parseTimeRange("All day"), null);
  Assert.deepEqual(
    parseTimeRange("Room 12, 9am meeting"),
    { start: 540, end: null, rest: "Room 12, meeting" },
    "A bare number is not a time, a marked one anywhere is"
  );
});

add_task(function test_agenda_page() {
  const dayStart = new Date(2026, 11, 9).getTime();
  const items = parseAgenda(
    agendaHtml([
      agendaRow("late", "Late sync", "4 – 5pm"),
      agendaRow("early", "Stand-up", "9:30 – 10:15am"),
      agendaRow("day", "Offsite"),
      agendaRow("early", "Stand-up", "9:30 – 10:15am"),
      agendaRow("open", "Open ended", "2pm"),
    ]),
    dayStart
  );
  Assert.deepEqual(
    items.map(item => item.title),
    ["Offsite", "Stand-up", "Open ended", "Late sync"],
    "All-day first, then by time, without the duplicate"
  );
  const [offsite, standup, open, late] = items;
  Assert.ok(offsite.allDay);
  Assert.equal(offsite.start, dayStart);
  Assert.equal(offsite.end, new Date(2026, 11, 10).getTime());
  Assert.equal(standup.start, new Date(2026, 11, 9, 9, 30).getTime());
  Assert.equal(standup.end, new Date(2026, 11, 9, 10, 15).getTime());
  Assert.equal(standup.eid, "early", "The event id opens the event later");
  Assert.equal(
    open.end - open.start,
    60 * 60000,
    "A start without an end lasts an hour"
  );
  Assert.equal(late.start, new Date(2026, 11, 9, 16).getTime());

  Assert.deepEqual(
    parseAgenda("<html><body>Nothing here</body></html>", dayStart),
    [],
    "A page without a day section has no events"
  );

  // The last Sunday of March is the clock change in Europe, where the test
  // machines live; elsewhere the day is 24 hours and the test still holds.
  const changeDay = new Date(2026, 2, 29).getTime();
  const [holiday, meeting] = parseAgenda(
    agendaHtml([
      agendaRow("m", "Meeting", "9 – 10am"),
      agendaRow("h", "Holiday"),
    ]),
    changeDay
  );
  Assert.equal(
    meeting.start,
    new Date(2026, 2, 29, 9).getTime(),
    "Times are read off the local clock, not added to midnight"
  );
  Assert.equal(meeting.end, new Date(2026, 2, 29, 10).getTime());
  Assert.equal(
    holiday.end,
    new Date(2026, 2, 30).getTime(),
    "An all-day event ends at the next midnight, however long the day is"
  );
});

add_task(function test_account_email() {
  Assert.equal(
    findAccountEmail(appPageHtml("mauro@example.com")),
    "mauro@example.com",
    "The account menu names the signed-in address"
  );
  Assert.equal(
    findAccountEmail(
      '<img src="https://lh3.googleusercontent.com/a/b"/><span>other@example.org</span>'
    ),
    "other@example.org",
    "Without the menu, a plausible address in the page is used"
  );
  Assert.equal(
    findAccountEmail('<img src="https://x.gstatic.com/a@b.gstatic.com"/>'),
    "",
    "Google's own hosts do not count"
  );
});
