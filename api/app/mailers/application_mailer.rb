# frozen_string_literal: true

class ApplicationMailer < ActionMailer::Base
  layout "email"

  before_action :assign_global_email_vars

  private

  def assign_global_email_vars
    @settings = Settings.instance
    @closing = @settings.email[:closing]
    @api_routes = ManifoldApi::Container["system.routes"]
    @client_url = Rails.configuration.manifold.url
    @installation_name = @settings.general[:installation_name]
  end

  def hide_valediction
    @closing = nil
  end

  # Writes an email in the language its recipient chose in the client, or in the
  # default language if there are no translations for that one.
  #
  # The client saves codes like "de-DE", and the API's translations are named "de".
  #
  # @param [User] user
  def in_language_of(user, &)
    code = user.persistent_ui.language.to_s

    locale = [code, code.split("-").first].compact_blank.find { |candidate| I18n.locale_available?(candidate) }

    I18n.with_locale(locale || I18n.default_locale, &)
  end
end
