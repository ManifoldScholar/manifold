# frozen_string_literal: true

# Loads each file in config/locales/mailers under the locale in its filename.
#
# Crowdin writes the translated files, and the language code it puts at the root of
# a file can differ from the filename (e.g. `es-419:` in es.yml). Rails would ignore
# those translations if it went by the root key.
Rails.root.glob("config/locales/mailers/*.yml").to_h do |file|
  [file.basename(".yml").to_s.to_sym, YAML.safe_load(file.read).values.first]
end
