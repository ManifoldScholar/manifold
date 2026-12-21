# frozen_string_literal: true

require_relative "boot"

require "rails"

# Load only required Railties/frameworks
%w[
  active_model/railtie
  active_job/railtie
  active_record/railtie
  action_controller/railtie
  action_mailer/railtie
  action_view/railtie
  rails/test_unit/railtie
  dynamic_mailer/mailer
].each { require it }

# Require the gems listed in Gemfile, including any gems
# you've limited to :test, :development, or :production.
Bundler.require(*Rails.groups)

require "dotenv/rails"
Dotenv::Rails.overwrite = Rails.env.development?

# Make sure this is included _after_ the environment is setup.
require_relative "../lib/manifold_env"

ActionMailer::Base.add_delivery_method :manifold_dynamic, DynamicMailer::Mailer

require_relative "../lib/global_types/array_types"
require_relative "../lib/patches/support_websearch"

module ManifoldApi
  # Manifold main application
  class Application < Rails::Application
    # Configure the path for configuration classes that should be used before initialization
    # NOTE: path should be relative to the project root (Rails.root)
    # config.anyway_config.autoload_static_config_path = "config/configs"
    #

    # Initialize configuration defaults for originally generated Rails version.
    config.load_defaults 7.2

    config.autoload_paths += %W(#{config.root}/app/lib)

    config.action_mailer.delivery_method = :manifold_dynamic

    config.active_record.belongs_to_required_by_default = true

    # Settings in config/environments/* take precedence over those specified
    # here. Application configuration should go into files in
    # config/initializers
    # -- all .rb files in that directory are automatically loaded.

    # Set Time.zone default to the specified zone and make Active Record
    # auto-convert to this zone.
    # Run "rake -D time" for a list of tasks for finding time zone names.
    # Default is UTC.
    # config.time_zone = 'Central Time (US & Canada)'

    # The default locale is :en and all translations from
    # config/locales/*.rb,yml are auto loaded.
    config.i18n.load_path += Rails.root.glob('config/locales/**/*.{rb,yml}')
    # config.i18n.default_locale = :de

    # Manifold is available in the languages that its emails are translated into.
    # Strings that aren't translated yet appear in English.
    config.i18n.available_locales = Rails.root.glob("config/locales/mailers/*.yml").map { |file| file.basename(".yml").to_s.to_sym }
    config.i18n.fallbacks = [:en]

    # Only loads a smaller set of middleware suitable for API only apps.
    # Middleware like session, flash, cookies can be added back manually.
    # Skip views, helpers and assets when generating a new resource.
    config.api_only = true

    config.middleware.use ActionDispatch::RemoteIp
    config.middleware.use Rack::MethodOverride

    config.eager_load_paths += [
      "#{config.root}/app/jobs",
      "#{config.root}/app/models",
      "#{config.root}/app/operations",
      "#{config.root}/app/services",
      "#{config.root}/app/serializers",
      "#{config.root}/app/presenters",
      "#{config.root}/app/lib",
      "#{config.root}/app/enums"
    ]

    config.generators do |g|
      g.assets false
      g.helper false
      g.stylesheets false
      g.view_specs false
      g.integration_specs false

      g.orm :active_record, primary_key_type: :uuid
    end

    config.active_job.queue_adapter = :good_job

    config.active_record.schema_format = :sql

    config.cache_store = :solid_cache_store
  end
end
