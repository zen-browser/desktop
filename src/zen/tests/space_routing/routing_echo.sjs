/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

// Answers with the request's method and body, and keeps a log of them
// (read with ?log, cleared with ?reset).
function handleRequest(request, response) {
  response.setHeader("Content-Type", "text/html", false);
  if (request.queryString == "log" || request.queryString == "reset") {
    if (request.queryString == "reset") {
      setState("log", "");
    }
    response.write(getState("log"));
    return;
  }
  const stream = Cc["@mozilla.org/binaryinputstream;1"].createInstance(
    Ci.nsIBinaryInputStream
  );
  stream.setInputStream(request.bodyInputStream);
  const body = String.fromCharCode(...stream.readByteArray(stream.available()));
  const entry = `${request.method} ${body}`.trim();
  setState("log", getState("log") + entry + ";");
  response.write(`<title>${entry}</title>`);
}
