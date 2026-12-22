/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

#include "ZenCommonUtils.h"
#include "nsString.h"

#include <gio/gio.h>
#include <string.h>

namespace zen {

namespace {

GSettings* SettingsFor(const char* aSchemaId) {
  GSettingsSchemaSource* source = g_settings_schema_source_get_default();
  if (!source) {
    return nullptr;
  }
  GSettingsSchema* schema =
      g_settings_schema_source_lookup(source, aSchemaId, TRUE);
  if (!schema) {
    return nullptr;
  }
  GSettings* settings = g_settings_new_full(schema, nullptr, nullptr);
  g_settings_schema_unref(schema);
  return settings;
}

bool PrefersDarkScheme() {
  GSettings* interface = SettingsFor("org.gnome.desktop.interface");
  if (!interface) {
    return false;
  }
  bool dark = false;
  GSettingsSchema* schema = nullptr;
  g_object_get(interface, "settings-schema", &schema, nullptr);
  if (schema && g_settings_schema_has_key(schema, "color-scheme")) {
    gchar* scheme = g_settings_get_string(interface, "color-scheme");
    dark = scheme && !strcmp(scheme, "prefer-dark");
    g_free(scheme);
  }
  if (schema) {
    g_settings_schema_unref(schema);
  }
  g_object_unref(interface);
  return dark;
}

}  // namespace

bool ZenCommonUtils::GetDesktopBackgroundPathInternal(nsAString& aPath) {
  GSettings* background = SettingsFor("org.gnome.desktop.background");
  if (!background) {
    return false;
  }
  const char* key = "picture-uri";
  GSettingsSchema* schema = nullptr;
  g_object_get(background, "settings-schema", &schema, nullptr);
  if (schema && g_settings_schema_has_key(schema, "picture-uri-dark") &&
      PrefersDarkScheme()) {
    key = "picture-uri-dark";
  }
  if (schema) {
    g_settings_schema_unref(schema);
  }
  gchar* uri = g_settings_get_string(background, key);
  g_object_unref(background);
  if (!uri) {
    return false;
  }
  gchar* filename = g_filename_from_uri(uri, nullptr, nullptr);
  g_free(uri);
  if (!filename) {
    return false;
  }
  CopyUTF8toUTF16(nsDependentCString(filename), aPath);
  g_free(filename);
  return !aPath.IsEmpty();
}

}  // namespace zen
