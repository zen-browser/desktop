/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { AppConstants } from "resource://gre/modules/AppConstants.sys.mjs";

const lazy = {};

ChromeUtils.defineESModuleGetters(lazy, {
  Downloads: "resource://gre/modules/Downloads.sys.mjs",
  DownloadsCommon:
    "moz-src:///browser/components/downloads/DownloadsCommon.sys.mjs",
  DownloadUtils: "resource://gre/modules/DownloadUtils.sys.mjs",
});

ChromeUtils.defineLazyGetter(lazy, "mimeService", () =>
  Cc["@mozilla.org/mime;1"].getService(Ci.nsIMIMEService)
);

ChromeUtils.defineLazyGetter(
  lazy,
  "l10n",
  () =>
    new Localization(["browser/zen-library.ftl", "browser/downloads.ftl"], true)
);

ChromeUtils.defineLazyGetter(
  lazy,
  "numberFormat",
  () => new Services.intl.NumberFormat()
);

// What a file holds

/**
 * Groups the browser cannot name on its own. Pictures, video and sound come
 * from the content type instead, so they are not listed here.
 */
const GROUP_EXTENSIONS = {
  documents:
    "pdf doc docx xls xlsx ppt pptx txt md rtf odt ods odp csv epub pages numbers key",
  archives: "zip rar 7z tar gz bz2 xz tgz zst",
  apps: "dmg pkg exe msi app deb rpm appimage apk jar",
};

/**
 * The few the browser has no type for, or types differently from how these
 * lists read them. Matroska is unknown to it, and Ogg is reported as a
 * container rather than as sound.
 */
const EXTRA_KINDS = new Map([
  ["mkv", "video"],
  ["ogg", "audio"],
]);

const GROUP_BY_EXTENSION = new Map();
for (const [group, extensions] of Object.entries(GROUP_EXTENSIONS)) {
  for (const extension of extensions.split(" ")) {
    GROUP_BY_EXTENSION.set(extension, group);
  }
}

// The library shows a space by building copies of its real tabs and folders,
// which fire the same events the real ones do.
export const LIBRARY_COPY_ATTRIBUTE = "zen-library-copy";

/**
 * Every copy is marked as it is made, tabs and folders alike, and what has to
 * be held back are the events a tab or a folder raises about itself, so the
 * element in hand is the whole answer.
 *
 * @param {EventTarget} target - What an event happened to
 * @returns {boolean} Whether it is one of the library's copies, connected or
 *   already thrown away
 */
export function isLibraryCopy(target) {
  return !!target?.hasAttribute?.(LIBRARY_COPY_ATTRIBUTE);
}

/** The groups a file can be filtered by, in the order they are offered. */
export const FILE_GROUPS = [
  "images",
  "video",
  "audio",
  ...Object.keys(GROUP_EXTENSIONS),
];

/**
 * The extensions the Media scan bothers to carry back out of a folder. What
 * a file holds is still decided by its content type (see {@link mediaKindOf})
 */
export const MEDIA_EXTENSIONS = [
  // Pictures
  ...`jpg jpeg jpe png gif webp avif bmp ico icns svg
      heic heif jxl tif tiff cr2 cr3 nef arw dng raf orf rw2`.split(/\s+/),
  // Video
  ...`mp4 m4v mov webm mkv avi wmv flv mpg mpeg mpe
      3gp 3g2 ogv mts m2ts`.split(/\s+/),
];

const NOT_DRAWN = new Set([
  "image/svg+xml",
  "image/heic",
  "image/heic-sequence",
  "image/heif",
  "image/heif-sequence",
  "image/jxl",
  "image/tiff",
  "image/x-canon-cr2",
  "image/x-nikon-nef",
  "image/x-sony-arw",
  "image/x-adobe-dng",
]);

/**
 * @param {string} fileName - A file's name, with or without its path
 * @returns {string} Its extension, lowercased, or "" when it has none
 */
export function extensionOf(fileName) {
  const name = fileName?.split(/[/\\]/).pop() ?? "";
  const dot = name.lastIndexOf(".");
  return dot > 0 ? name.slice(dot + 1).toLowerCase() : "";
}

const TYPE_BY_EXTENSION = new Map();

/**
 * @param {string} fileName - A file's name
 * @returns {string} What the browser believes the file holds, or "" when it
 *   has no idea
 */
export function contentTypeOf(fileName) {
  const extension = extensionOf(fileName);
  if (!extension) {
    return "";
  }
  let type = TYPE_BY_EXTENSION.get(extension);
  if (type === undefined) {
    try {
      type = lazy.mimeService.getTypeFromExtension(extension);
    } catch {
      type = "";
    }
    TYPE_BY_EXTENSION.set(extension, type);
  }
  return type;
}

/**
 * @param {string} fileName - A file's name
 * @returns {string|null} "image", "video" or "audio", or null for anything
 *   that is none of those
 */
export function mediaKindOf(fileName) {
  const type = contentTypeOf(fileName);
  for (const kind of ["image", "video", "audio"]) {
    if (type.startsWith(`${kind}/`)) {
      return kind;
    }
  }
  return EXTRA_KINDS.get(extensionOf(fileName)) ?? null;
}

/**
 * @param {string} fileName - A file's name
 * @returns {string|null} The group it belongs to, of {@link FILE_GROUPS}
 */
export function fileGroupOf(fileName) {
  const kind = mediaKindOf(fileName);
  if (kind) {
    return kind === "image" ? "images" : kind;
  }
  return GROUP_BY_EXTENSION.get(extensionOf(fileName)) ?? null;
}

/**
 * @param {string} fileName - A file's name
 * @returns {boolean} Whether the file itself can stand in for its icon
 */
export function canDrawThumbnail(fileName) {
  const type = contentTypeOf(fileName);
  return type.startsWith("image/") && !NOT_DRAWN.has(type);
}

/**
 * @param {object} download - A download in the library or its widget
 * @returns {string} The icon to show when there is no image preview
 */
export function downloadIconUrl(download) {
  const { path, exists } = download.target;
  if (!path) {
    return "moz-icon://.unknown?size=32";
  }

  // moz-icon://name looks up the file type. Windows needs a file URI to
  // retrieve the executable's own icon. Keep UNC paths out of the lookup.
  if (
    AppConstants.platform === "win" &&
    download.succeeded &&
    exists &&
    !download.deleted &&
    /^[a-z]:\\[^:]+\.exe$/i.test(path)
  ) {
    // The widget embeds the URI in a single-quoted CSS url(). Keep the
    // download version on the inner file URI: moz-icon drops unknown options.
    const uri = PathUtils.toFileURI(path).replaceAll("'", "%27");
    return `moz-icon:${uri}#download-${download.endTime}?size=32`;
  }

  const state = download.succeeded ? "&state=normal" : "";
  return `moz-icon://${path}?size=32${state}`;
}

/**
 * Why a download was stopped before it landed.
 *
 * @param {object} download - A download blocked by the reputation check
 * @returns {string} What to say about it
 */
export function blockedText(download) {
  switch (download.error?.reputationCheckVerdict) {
    case lazy.Downloads.Error.BLOCK_VERDICT_UNCOMMON:
      return downloadString("downloads-blocked-uncommon");
    case lazy.Downloads.Error.BLOCK_VERDICT_INSECURE:
      return downloadString("downloads-blocked-potentially-insecure");
    case lazy.Downloads.Error.BLOCK_VERDICT_POTENTIALLY_UNWANTED:
      return downloadString("downloads-blocked-potentially-unwanted");
    default:
      return downloadString("downloads-blocked-malware");
  }
}

/**
 * Reads one of Firefox's own download strings.
 *
 * @param {string} id - A message id from browser/downloads.ftl.
 * @param {object} [args] - Its arguments, if it takes any.
 * @returns {string} The translated text.
 */
export function downloadString(id, args) {
  return lazy.l10n.formatValueSync(id, args);
}

/**
 * Joins the parts of a download's status the way Firefox writes them.
 *
 * @param {...string} parts - The parts, of which empty ones are dropped.
 * @returns {string} The joined status.
 */
export function joinDownloadStatus(...parts) {
  return parts
    .filter(Boolean)
    .reduce((start, end) =>
      downloadString("downloads-status-separator", { start, end })
    );
}

/**
 * @param {object} download - Any download
 * @returns {boolean} Whether the reputation check stopped it
 */
export function isBlocked(download) {
  return !!download.error?.becauseBlockedByReputationCheck;
}

/**
 * @param {object} download - Any download
 * @returns {boolean} Whether there is anything to try again
 */
export function canRetry(download) {
  return (
    download.stopped &&
    !download.succeeded &&
    !isBlocked(download) &&
    (download.canceled || !!download.error)
  );
}

/**
 * Picks a download back up (see gh-15928).
 *
 * @param {object} download - A download that stopped before it was done
 * @param {Window} window - The window to download into, for the rare entry
 *   that has no download left to pick up
 */
export function retryDownload(download, window) {
  if (download.start) {
    // Errors when retrying are already reported as download failures.
    download.start().catch(() => {});
    return;
  }
  const targetName = download.target.path
    ? PathUtils.filename(download.target.path)
    : null;
  window.DownloadURL(download.source.url, targetName, window.document);
}

/**
 * Asks whether a download the reputation check stopped should be kept after
 * all, the way the downloads panel does, and does what the answer says.
 *
 * @param {object} download - A download blocked by the reputation check
 * @param {Window} window - The window to ask in
 * @param {Function} [openDownload] - Called with the download once it is
 *   unblocked, when the answer is to open it
 * @returns {Promise<void>}
 */
export function confirmUnblock(download, window, openDownload) {
  return lazy.DownloadsCommon.confirmUnblockDownload({
    verdict: download.error.reputationCheckVerdict,
    becauseBlockedByReputationCheck: true,
    window,
    dialogType: "chooseUnblock",
  })
    .then(answer => {
      switch (answer) {
        case "open":
          return download.unblock().then(() => openDownload?.(download));
        case "unblock":
          return download.unblock();
        case "confirmBlock":
          return download.confirmBlock();
        default:
          return undefined;
      }
    })
    .catch(console.error);
}

// What a download has to say for itself

/**
 * What each download's last text settled on as its time left, so that the
 * countdown moves the way it does in the downloads panel rather than with
 * every swing of the transfer rate.
 */
const lastSeconds = new WeakMap();

/**
 * @param {object} download - A download that is still coming in
 * @returns {string} What is left of it, as "1m 14s", or nothing at all while
 *   its speed gives no answer
 */
function timeLeftText(download) {
  const seconds =
    download.hasProgress && download.speed > 0
      ? (download.totalBytes - download.currentBytes) / download.speed
      : -1;
  if (seconds < 0) {
    return "";
  }
  // Only for the smoothing it does; the text it makes is the long form.
  const [, smoothed] = lazy.DownloadUtils.getTimeLeft(
    seconds,
    lastSeconds.get(download) ?? Infinity
  );
  lastSeconds.set(download, smoothed);
  const [time, unit, subTime, subUnit] =
    lazy.DownloadUtils.convertTimeUnits(smoothed);
  const format = value => lazy.numberFormat.format(value);
  return subTime > 0
    ? `${format(time)}${unit} ${format(subTime)}${subUnit}`
    : `${format(time)}${unit}`;
}

/**
 * @param {object} download - A download that is still coming in
 * @returns {string} How fast it is coming in, as "3.2 MB/s", or nothing at
 *   all while it has no speed to go by
 */
function speedText(download) {
  if (download.stopped || !(download.speed > 0)) {
    return "";
  }
  const [rate, unit] = lazy.DownloadUtils.convertByteUnits(download.speed);
  return lazy.l10n.formatValueSync("library-downloads-speed", { rate, unit });
}

/**
 * @param {object} download - A download that is still coming in
 * @param {object} [options]
 * @param {boolean} [options.speed] - Whether to say how fast it is coming in
 * @returns {string} How much of it is here, how fast it comes in and how long
 *   is left of it, as "156 MB/1.07 GB · 3.2 MB/s · 1m 14s"
 */
export function transferText(download, { speed = false } = {}) {
  const [current, currentUnit] = lazy.DownloadUtils.convertByteUnits(
    download.currentBytes
  );
  const rate = speed ? speedText(download) : "";
  if (!download.hasProgress) {
    return [`${current} ${currentUnit}`, rate].filter(Boolean).join(" · ");
  }
  const [total, totalUnit] = lazy.DownloadUtils.convertByteUnits(
    download.totalBytes
  );
  const transfer =
    currentUnit === totalUnit
      ? `${current}/${total} ${totalUnit}`
      : `${current} ${currentUnit}/${total} ${totalUnit}`;
  const left = timeLeftText(download);
  return [transfer, rate, left].filter(Boolean).join(" · ");
}
