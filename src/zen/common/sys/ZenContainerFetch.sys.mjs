// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at http://mozilla.org/MPL/2.0/.

const lazy = {};
ChromeUtils.defineESModuleGetters(lazy, {
  NetUtil: "resource://gre/modules/NetUtil.sys.mjs",
  NetworkHelper:
    "resource://devtools/shared/network-observer/NetworkHelper.sys.mjs",
  clearTimeout: "resource://gre/modules/Timer.sys.mjs",
  setTimeout: "resource://gre/modules/Timer.sys.mjs",
});

/**
 * Normalizes a charset label and validates it is supported by TextDecoder.
 *
 * @param {string} label - The raw encoding label from headers or meta tags.
 * @returns {string|null} The normalized, validated label, or null if invalid.
 */
export function normalizeEncodingLabel(label) {
  const l = (label || "").trim();
  if (!l) {
    return null;
  }
  try {
    // TextDecoder constructor handles aliases and validation.
    return new TextDecoder(l).encoding;
  } catch (e) {
    // The label was invalid or unsupported.
  }
  return null;
}

/**
 * Sniff an effective charset for the given response bytes using the HTML standard's precedence:
 *   1) Byte Order Mark (BOM)
 *   2) <meta charset> or http-equiv in the first 8KB of the document
 *   3) HTTP Content-Type header charset (if provided and valid)
 *   4) Default to utf-8
 *
 * @param {Uint8Array} bytes - The raw response bytes.
 * @param {string} headerCharset - The charset from the Content-Type header.
 * @returns {string} A validated, effective charset label for TextDecoder.
 */
export function sniffCharset(bytes, headerCharset = "") {
  // 1. BOM detection (highest priority)
  if (
    bytes.length >= 3 &&
    bytes[0] === 0xef &&
    bytes[1] === 0xbb &&
    bytes[2] === 0xbf
  ) {
    return "utf-8";
  }
  if (bytes.length >= 2) {
    if (bytes[0] === 0xfe && bytes[1] === 0xff) {
      return "utf-16be";
    }
    if (bytes[0] === 0xff && bytes[1] === 0xfe) {
      return "utf-16le";
    }
  }

  // 2. Scan the first 8KB for a meta-declared charset. This is checked before
  // the HTTP header as a heuristic for misconfigured servers where the HTML
  // is more likely to be correct.
  try {
    const headLen = Math.min(bytes.length, 8192);
    const head = new TextDecoder("windows-1252").decode(
      bytes.subarray(0, headLen)
    );

    const metaCharsetRegex = /<meta\s+charset\s*=\s*["']?([a-z0-9_-]+)/i;
    let match = head.match(metaCharsetRegex);

    if (!match) {
      const httpEquivRegex =
        /<meta\s+http-equiv\s*=\s*["']?content-type["']?[^>]*content\s*=\s*["'][^"']*charset\s*=\s*([a-z0-9_-]+)/i;
      match = head.match(httpEquivRegex);
    }

    if (match && match[1]) {
      const norm = normalizeEncodingLabel(match[1]);
      if (norm) {
        return norm;
      }
    }
  } catch (e) {
    // Ignore errors during meta scan and fall through.
  }

  // 3. Use charset from HTTP header if it's valid.
  if (headerCharset) {
    const norm = normalizeEncodingLabel(headerCharset);
    if (norm) {
      return norm;
    }
  }

  // 4. Default to UTF-8 if no other charset is found.
  return "utf-8";
}

/**
 * Fetches a text document with the cookies of the given container, so a page
 * the site only serves to a signed-in user comes back as a tab in that
 * container would see it. Used by live folders and integrations.
 *
 * @param {string} url
 * @param {object} [options]
 * @param {number} [options.userContextId] - Container whose cookies to send.
 * @param {Record<string, string>} [options.headers] - Extra request headers.
 * @param {number} [options.maxContentLength] - Reject bodies larger than this.
 * @param {number} [options.timeout] - Cancel after this many milliseconds; 0 disables.
 * @param {string} [options.body] - Sent as the request body, as a POST unless
 *   `method` says otherwise.
 * @param {string} [options.method]
 * @param {string} [options.contentType] - The body's media type.
 * @returns {Promise<{text: string, status: number|null, contentType: string, finalUrl: string}>}
 */
export function fetchWithContainer(
  url,
  {
    userContextId = 0,
    headers = {},
    maxContentLength = 5 * 1024 * 1024,
    timeout = 0,
    body,
    method = body === undefined ? "GET" : "POST",
    contentType: bodyType = "application/json",
  } = {}
) {
  const uri = lazy.NetUtil.newURI(url);
  const principal = Services.scriptSecurityManager.createContentPrincipal(uri, {
    userContextId,
  });

  const channel = lazy.NetUtil.newChannel({
    uri,
    // Use TYPE_SAVEAS_DOWNLOAD instead of TYPE_DOCUMENT because otherwise,
    // the loading principal will be inherited from the loadingNode, which doesn't exist.
    // Meaning that we will never properly inject cookies. For some reason thouh,
    // using TYPE_SAVEAS_DOWNLOAD doesn't have this issue and correctly uses the provided principal.
    contentPolicyType: Ci.nsIContentPolicy.TYPE_SAVEAS_DOWNLOAD,
    loadingPrincipal: principal,
    securityFlags:
      Ci.nsILoadInfo.SEC_ALLOW_CROSS_ORIGIN_SEC_CONTEXT_IS_NULL |
      Ci.nsILoadInfo.SEC_COOKIES_INCLUDE,
    triggeringPrincipal: principal,
  }).QueryInterface(Ci.nsIHttpChannel);
  channel.loadFlags |=
    Ci.nsIRequest.LOAD_BYPASS_CACHE | Ci.nsIRequest.INHIBIT_CACHING;

  for (const [name, value] of Object.entries(headers)) {
    channel.setRequestHeader(name, value, false);
  }
  if (body !== undefined) {
    const stream = Cc["@mozilla.org/io/string-input-stream;1"].createInstance(
      Ci.nsIStringInputStream
    );
    stream.setUTF8Data(body);
    channel
      .QueryInterface(Ci.nsIUploadChannel2)
      .explicitSetUploadStream(stream, bodyType, -1, method);
  } else if (method !== "GET") {
    channel.requestMethod = method;
  }

  let httpStatus = null;
  let contentType = "";
  let headerCharset = null;

  const { promise, resolve, reject } = Promise.withResolvers();

  const byteChunks = [];
  let totalLength = 0;
  const timer = timeout
    ? lazy.setTimeout(() => channel.cancel(Cr.NS_ERROR_NET_TIMEOUT), timeout)
    : null;

  channel.asyncOpen({
    onDataAvailable: (request, stream, _offset, count) => {
      totalLength += count;
      if (totalLength > maxContentLength) {
        request.cancel(Cr.NS_ERROR_FILE_TOO_BIG);
      } else {
        byteChunks.push(lazy.NetUtil.readInputStream(stream, count));
      }
    },
    onStartRequest: request => {
      const http = request.QueryInterface(Ci.nsIHttpChannel);

      try {
        httpStatus = http.responseStatus;
      } catch (ex) {
        httpStatus = null;
      }

      try {
        contentType = http.getResponseHeader("content-type");
      } catch (ex) {}

      if (
        contentType &&
        !lazy.NetworkHelper.isTextMimeType(contentType.split(";")[0].trim())
      ) {
        request.cancel(Cr.NS_ERROR_FILE_UNKNOWN_TYPE);
      }

      // Save charset without quotes or spaces for TextDecoder
      const match = contentType.match(/charset=["' ]*([^;"' ]+)/i);
      if (match) {
        headerCharset = match[1];
      }

      // Enforce max length if provided by server
      try {
        const headerLen = Number(http.getResponseHeader("content-length"));
        if (Number.isFinite(headerLen) && headerLen > maxContentLength) {
          request.cancel(Cr.NS_ERROR_FILE_TOO_BIG);
        }
      } catch (ex) {}
    },
    onStopRequest: (request, status) => {
      lazy.clearTimeout(timer);
      if (!Components.isSuccessCode(status)) {
        reject(Components.Exception("Failed to fetch document", status));
        return;
      }

      const bytes = new Uint8Array(totalLength);
      let writeOffset = 0;
      for (const chunk of byteChunks) {
        bytes.set(new Uint8Array(chunk), writeOffset);
        writeOffset += chunk.byteLength;
      }

      let effectiveCharset = "utf-8";

      const mimeType = contentType
        ? contentType.split(";")[0].trim().toLowerCase()
        : "";
      if (mimeType === "text/html") {
        effectiveCharset = sniffCharset(bytes, headerCharset);
      } else if (headerCharset) {
        const norm = normalizeEncodingLabel(headerCharset);
        if (norm) {
          effectiveCharset = norm;
        }
      }

      let decoded;
      try {
        decoded = new TextDecoder(effectiveCharset).decode(bytes);
      } catch (e) {
        decoded = new TextDecoder("utf-8").decode(bytes);
      }

      resolve({
        text: decoded,
        status: httpStatus,
        contentType,
        finalUrl: request.QueryInterface(Ci.nsIChannel).URI.spec,
      });
    },
  });

  return promise;
}
