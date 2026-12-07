# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-library-button =
    .label = Library
    .tooltiptext = Library

library-footer-close-button =
    .tooltiptext = Close library
library-footer-donate-button =
    .tooltiptext = Donate to Zen
library-footer-customize-button =
    .tooltiptext = Choose tabs
library-tab-remove-button =
    .title = Take this tab out
library-tab-restore-button =
    .title = Put this tab back

library-history-section-title = History
library-downloads-section-title = Downloads
library-boosts-section-title = Boosts
library-media-section-title = Media
library-spaces-section-title = Spaces

library-filter-button = Filter
library-open-legacy =
    .label = Open the old library window
library-history-clear =
    .label = Clear history
library-history-clear-last-hour =
    .label = Last hour
library-history-clear-last-12-hours =
    .label = Last 12 hours
library-history-clear-today =
    .label = Today
library-history-clear-last-week =
    .label = Last week
library-history-clear-last-month =
    .label = Last month
library-history-clear-all =
    .label = Everything
library-history-clear-prompt-title = Clear history?
library-history-clear-prompt-message = The pages you visited in this time frame will be forgotten. This cannot be undone.
library-history-clear-prompt-accept = Clear history
library-filter-done = Done

library-history-filter-title = Filter History…
library-history-filter-when = When was it visited?
library-history-filter-source = What to look through
library-history-source-history = History
library-history-source-closed = Closed tabs
library-filter-today = Today
library-filter-week = This Week
library-filter-month = This Month
library-history-filter-sort = Sort by
library-history-sort-date = By Date
library-history-sort-site = By Site
library-history-sort-most-visited = By Most Visited
library-history-sort-last-visited = By Last Visited
library-history-site-other = Other
library-history-search-placeholder =
    .placeholder = Search History…
library-history-empty = No history found
library-history-closed-empty = No closed tabs
library-archive-section-title = Archive
library-media-empty = No media found
library-media-turn-off =
    .label = Turn off Media
library-media-search-placeholder =
    .placeholder = Search Media…
library-media-loading = Looking for media…
library-media-opt-in-title = Your Media in the Library
library-media-opt-in-body = Quickly grab screenshots, images and videos from your computer by showing them in the Zen Library.
library-media-opt-in-button = Show Media
library-media-opt-in-note = Media never leaves your computer and is not viewable by anyone but you.
library-media-filter-title = Filter Media…
library-media-filter-folders = Where to look
library-media-open-in = Open in { $app }
library-media-close =
    .title = Close
library-media-previous =
    .title = Previous
library-media-next =
    .title = Next
library-media-more =
    .title = More options
library-media-menu-open =
    .label = Open
library-media-menu-copy =
    .label = Copy
library-history-opened-in-background = Opened tab in a new tab
library-history-forget-button =
    .title = Remove from history
library-history-reopen-button =
    .title = Reopen page
library-history-menu-open =
    .label = Reopen Page
library-history-menu-forget =
    .label = Forget This Page

# Variables:
#   $count (Number) - The number of selected history entries
library-history-menu-open-selected =
    .label = { $count ->
        [one] Reopen { $count } Page
       *[other] Reopen { $count } Pages
    }
# Variables:
#   $count (Number) - The number of selected history entries
library-history-menu-forget-selected =
    .label = { $count ->
        [one] Forget { $count } Page
       *[other] Forget { $count } Pages
    }
# Variables:
#   $count (Number) - The number of selected history entries
library-history-selection-count = { $count } selected
library-history-selection-cancel = Cancel
library-history-selection-forget = Forget

-library-cancel-download = Cancel download
-library-show-in-folder = { PLATFORM() ->
    [macos] Show in Finder
    [windows] Show in File Explorer
   *[other] Show in folder
}

library-space-routing-section-title = Routing
library-space-routing-search-placeholder =
    .placeholder = Search routes
library-space-routing-new-button = New
library-space-routing-new-title = New route
library-space-routing-edit-title = Edit route
library-space-routing-when-the-link = When the link
library-space-routing-contains = Contains
library-space-routing-equal-to = Is Exactly
library-space-routing-regex = RegEx
library-space-routing-open-it-in = Open it in
# Shown as text in a route's row and as the label of an item in the menu
# that picks where a route lands, which XUL draws from an attribute.
-library-space-routing-most-recent = Most recent space
library-space-routing-most-recent-space = { -library-space-routing-most-recent }
    .label = { -library-space-routing-most-recent }
-library-space-routing-little-window-name = Little Zen
library-space-routing-little-window = { -library-space-routing-little-window-name }
    .label = { -library-space-routing-little-window-name }
library-space-routing-cancel = Cancel
library-space-routing-add-route = Add route
library-space-routing-save-route = Save route
library-space-routing-remove-button =
    .title = Remove route
library-space-routing-external-links = Default route for external links
library-space-routing-empty = Routes send links to the space you keep them in. Add one for a site you always open in the same place.
library-space-routing-no-results = No routes found

library-downloads-empty = No downloads found
library-downloads-clear-all =
    .label = Clear all downloads
library-downloads-more-button =
    .title = More options
library-downloads-menu-open =
    .label = Open { $name }
library-downloads-menu-copy =
    .label = Copy { $name }
library-downloads-menu-hide =
    .label = Hide from Zen
library-downloads-menu-delete =
    .label = Delete File
library-downloads-menu-clear-preview =
    .label = Clear Download Preview
library-downloads-menu-retry =
    .label = Retry Download
library-downloads-open-when-done = Opens when finished
# Variables:
#   $rate (string) - How much comes in per second, like 3.2
#   $unit (string) - The unit of $rate, like MB
library-downloads-speed = { $rate } { $unit }/s
library-downloads-cancel-button =
    .title = { -library-cancel-download }
library-downloads-cancel-tooltip =
    .tooltiptext = { -library-cancel-download }
library-downloads-show-button =
    .title = { -library-show-in-folder }
library-downloads-show-tooltip =
    .tooltiptext = { -library-show-in-folder }
library-downloads-filter-title = Filter Downloads…
library-downloads-filter-type = File type
library-downloads-filter-when = When was it downloaded?
library-downloads-type-images = Images
library-downloads-type-video = Video
library-downloads-type-audio = Audio
library-downloads-type-documents = Documents
library-downloads-type-archives = Archives
library-downloads-type-apps = Apps
library-downloads-retry-button =
    .title = Retry download

library-spaces-theme-button =
    .title = Change theme
library-spaces-move-button =
    .title = Drag to reorder
library-spaces-actions-button =
    .tooltiptext = More options
library-spaces-icon-button =
    .title = Change icon
library-spaces-name-button =
    .title = Rename space

library-boosts-search-placeholder =
    .placeholder = Search Boosts…
library-boosts-empty = No boosts yet
library-boosts-toggle =
    .aria-label = Enable boost
library-boosts-delete-button =
    .title = Delete boost
library-boosts-menu-edit =
    .label = Edit Boost
