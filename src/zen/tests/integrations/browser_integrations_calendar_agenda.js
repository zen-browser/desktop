/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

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

add_task(function test_parse_events_api() {
  const base = "2026-12-10";
  const day = new Date(`${base}T00:00:00`).getTime();
  const iso = minutes => new Date(day + minutes * 60000).toISOString();

  const payload = {
    items: [
      {
        id: "a",
        status: "confirmed",
        summary: "  Stand  up  ",
        start: { dateTime: iso(9 * 60) },
        end: { dateTime: iso(9 * 60 + 30) },
        htmlLink: "https://cal/a",
        hangoutLink: "https://meet.google.com/abc-defg-hij",
        location: "Room  5",
      },
      {
        id: "b",
        summary: "Review",
        start: { dateTime: iso(19 * 60 + 45) },
        end: { dateTime: iso(22 * 60) },
        conferenceData: {
          entryPoints: [
            { entryPointType: "phone", uri: "tel:+1" },
            { entryPointType: "video", uri: "https://meet.google.com/xyz" },
          ],
        },
      },
      {
        id: "f",
        summary: "Odd link",
        start: { dateTime: iso(10 * 60) },
        end: { dateTime: iso(11 * 60) },
        conferenceData: {
          entryPoints: [
            { entryPointType: "video", uri: "file:///etc/hostname" },
          ],
        },
      },
      {
        id: "g",
        summary: "Script link",
        start: { dateTime: iso(11 * 60) },
        end: { dateTime: iso(12 * 60) },
        hangoutLink: "javascript:alert(1)",
      },
      ...["accepted", "tentative", "declined", "needsAction"].map(
        responseStatus => ({
          id: responseStatus,
          summary: `Invite ${responseStatus}`,
          start: { dateTime: iso(13 * 60) },
          end: { dateTime: iso(14 * 60) },
          attendees: [
            { email: "boss@example.com", responseStatus: "accepted" },
            { email: "me@example.com", self: true, responseStatus },
          ],
        })
      ),
      {
        id: "c",
        summary: "Holiday",
        start: { date: base },
        end: { date: "2026-12-11" },
      },
      {
        id: "d",
        status: "cancelled",
        summary: "Gone",
        start: { dateTime: iso(60) },
        end: { dateTime: iso(120) },
      },
      {
        id: "e",
        summary: "",
        start: { dateTime: iso(60) },
        end: { dateTime: iso(120) },
      },
    ],
  };

  const items = parseEvents(payload);
  Assert.equal(
    items.length,
    7,
    "cancelled, untitled, declined and unanswered events are dropped"
  );
  Assert.deepEqual(
    items.filter(i => i.title.startsWith("Invite")).map(i => i.id),
    ["accepted", "tentative"],
    "An invitation shows once it is answered yes or maybe, whatever others said"
  );

  Assert.ok(items[0].allDay, "the all-day event sorts first");
  Assert.equal(items[0].title, "Holiday");
  Assert.equal(items[0].start, day, "all-day starts at local midnight");
  Assert.equal(
    items[0].end,
    new Date("2026-12-11T00:00:00").getTime(),
    "all-day end is the exclusive next day"
  );

  const standup = items.find(i => i.id === "a");
  Assert.equal(
    standup.title,
    "Stand up",
    "whitespace in the title is collapsed"
  );
  Assert.equal(standup.start, day + 9 * 60 * 60000);
  Assert.equal(
    standup.end,
    day + (9 * 60 + 30) * 60000,
    "the real end time is kept"
  );
  Assert.equal(
    standup.meetUrl,
    "https://meet.google.com/abc-defg-hij",
    "hangoutLink is the meet url"
  );
  Assert.equal(standup.location, "Room 5");
  Assert.equal(standup.htmlLink, "https://cal/a");

  const review = items.find(i => i.id === "b");
  Assert.equal(
    review.meetUrl,
    "https://meet.google.com/xyz",
    "the video conference entry point is the meet url"
  );
  Assert.equal(
    review.end - review.start,
    135 * 60000,
    "a long event keeps its true length"
  );
  Assert.equal(review.location, "", "no location is an empty string");
  Assert.deepEqual(
    ["f", "g"].map(id => items.find(i => i.id === id).meetUrl),
    ["", ""],
    "A meeting link that is not a web page is dropped, so it never shows a Join button"
  );
});
