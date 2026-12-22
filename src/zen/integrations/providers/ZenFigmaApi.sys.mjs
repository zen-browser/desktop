// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at http://mozilla.org/MPL/2.0/.

/**
 * @param {object} json
 * @returns {{id: string, title: string, icon: null, time: number}[] | null}
 *   The files most recently touched first, or null when this is not that
 *   answer.
 */
export function parseRecentFiles(json) {
  const files = json?.meta?.recent_files;
  if (!Array.isArray(files)) {
    return null;
  }
  return files
    .filter(file => file?.key)
    .map(file => ({
      id: file.key,
      title: file.name ?? "",
      icon: null,
      time: Date.parse(file.touched_at ?? file.updated_at) || 0,
    }))
    .sort((a, b) => b.time - a.time);
}
