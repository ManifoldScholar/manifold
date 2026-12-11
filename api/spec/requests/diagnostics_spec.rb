# frozen_string_literal: true

RSpec.describe "Diagnostics API", type: :request do
  let(:path) { api_v1_diagnostics_path }

  context "when the user is an admin" do
    it "returns every diagnostics section" do
      get path, headers: admin_headers

      expect(response).to have_http_status(:ok)
      expect(response.headers["Cache-Control"]).to include("no-store")

      sections = response.parsed_body.dig("data", "attributes", "sections")

      expect(sections.pluck("key")).to eq(Diagnostics::Report::SECTIONS.map(&:to_s))
      expect(sections.flat_map { it["items"] }.pluck("status")).to all(be_in(Diagnostics::Report::STATUSES))
    end

    it "does not expose secret values" do
      settings = Settings.instance
      settings.email.smtp_settings_address = "smtp.example.com"
      settings.secrets.smtp_settings_password = "super-secret-smtp-password"
      settings.save!

      get path, headers: admin_headers

      expect(response.body).not_to include("super-secret-smtp-password")
      expect(response.body).not_to include("smtp.example.com")
    end

    it "turns a failing check into an error item instead of failing the request" do
      allow(GoodJob::Process).to receive(:active).and_raise(StandardError, "boom")

      get path, headers: admin_headers

      expect(response).to have_http_status(:ok)

      jobs = response.parsed_body.dig("data", "attributes", "sections").find { it["key"] == "background_jobs" }

      expect(jobs["items"]).to contain_exactly(include("status" => "error", "value" => include("boom")))
    end
  end

  context "when the user is a reader" do
    it "is forbidden" do
      get path, headers: reader_headers

      expect(response).to have_http_status(:forbidden)
    end
  end

  context "when the user is anonymous" do
    it "is not allowed" do
      get path, headers: anonymous_headers

      expect(response).not_to be_successful
    end
  end
end
