# frozen_string_literal: true

require "rails_helper"

RSpec.describe "Localized emails", type: :mailer do
  let(:language) { "de-DE" }
  let(:user) { FactoryBot.create(:user, raw_persistent_ui: { locale: { language: language } }) }
  let(:mail) { AccountMailer.reset_password(user) }

  around do |example|
    original_locales = I18n.available_locales
    I18n.available_locales = [:en, :de]
    I18n.backend.store_translations(:de, account_mailer: { reset_password: { subject: "Passwort zurücksetzen" } })
    example.run
  ensure
    I18n.available_locales = original_locales
    I18n.reload!
  end

  it "uses the recipient's language" do
    expect(mail.subject).to eq "Passwort zurücksetzen"
  end

  it "falls back to English for strings without a translation" do
    expect(mail.body.encoded).to include "You recently requested to reset your password"
  end

  it "leaves the current locale alone" do
    expect { mail.message }.not_to change(I18n, :locale)
  end

  ["en", "en-US", "nl", "", nil].each do |code|
    context "when the recipient's language is #{code.inspect}" do
      let(:language) { code }

      it "uses English" do
        expect(mail.subject).to eq "Password reset requested"
      end
    end
  end

  context "when the recipient has not chosen a language" do
    let(:user) { FactoryBot.create(:user) }

    it "uses English" do
      expect(mail.subject).to eq "Password reset requested"
    end
  end

  describe "config/locales/mailers.rb" do
    it "loads each file under the locale in its filename" do
      path = Rails.root.join("config/locales/mailers.rb")
      translations = eval(path.read, binding, path.to_s)

      expect(translations.keys).to match_array(I18n.config.available_locales - [:de])
      expect(translations).to all(satisfy { |_locale, strings| strings.key?("account_mailer") })
    end
  end
end
