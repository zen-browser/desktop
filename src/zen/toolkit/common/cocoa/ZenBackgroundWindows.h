/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

#ifndef mozilla_ZenBackgroundWindows_h_
#define mozilla_ZenBackgroundWindows_h_

namespace zen {

/**
 * @brief Show the windows that were taken off the screen so that a link from
 * another application only opened a little window.
 * @return Whether there were any.
 */
bool ShowParkedWindows();

}  // namespace zen

#endif
