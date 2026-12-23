# frozen_string_literal: true

RSpec.describe "Text Section Drafts API", type: :request do
  let(:published) { "<p>Published</p>" }
  let(:text_section) { FactoryBot.create(:text_section, body: published) }
  let(:path) { api_v1_text_section_relationships_draft_path(text_section.id) }
  let(:draft_attributes) { response.parsed_body.dig("data", "attributes") }

  def save_draft(body, headers: admin_headers)
    put path, headers: headers, params: build_json_payload(attributes: { body: body, base_body_hash: "123" })
  end

  it "saves a draft without changing what readers see", :aggregate_failures do
    save_draft "<p>First</p>"
    save_draft "<p>Second</p>"
    expect(response).to have_http_status(:ok)

    get path, headers: admin_headers
    expect(draft_attributes).to include("body" => "<p>Second</p>", "baseBodyHash" => "123")
    expect(text_section.reload.body).to eq published
    expect(text_section.drafts.count).to eq 1
  end

  it "says so when there's no draft", :aggregate_failures do
    get path, headers: admin_headers

    expect(response).to have_http_status(:ok)
    expect(response.parsed_body).to eq("data" => nil)
  end

  it "keeps each user's draft to themselves" do
    FactoryBot.create(:text_section_draft, text_section: text_section)
    get path, headers: admin_headers

    expect(response.parsed_body).to eq("data" => nil)
  end

  it "ends the draft when the section is saved", :aggregate_failures do
    save_draft "<p>Final</p>"
    patch api_v1_text_section_path(text_section.id), headers: admin_headers,
          params: build_json_payload(attributes: { body: "<p>Final</p>" })

    expect(text_section.drafts).to be_empty
    expect(text_section.versions.unsaved).to be_empty
  end

  it "leaves the draft alone when only the section's properties are saved" do
    save_draft "<p>Final</p>"
    patch api_v1_text_section_path(text_section.id), headers: admin_headers,
          params: build_json_payload(attributes: { hidden_in_reader: true })

    expect(text_section.drafts.count).to eq 1
  end

  it "ends the draft when a version is restored, keeping its text", :aggregate_failures do
    save_draft "<p>Draft</p>"
    version = text_section.versions.first
    post restore_api_v1_text_section_relationships_version_path(text_section_id: text_section.id, id: version.id),
         headers: admin_headers

    expect(text_section.drafts).to be_empty
    expect(text_section.versions.unsaved.map(&:body)).to eq ["<p>Draft</p>"]
  end

  it "discards a draft on request" do
    save_draft "<p>Draft</p>"
    delete path, headers: admin_headers

    expect(response).to have_http_status(:no_content)
    expect(text_section.drafts).to be_empty
  end

  it "is closed to readers", :aggregate_failures do
    save_draft "<p>Mine</p>", headers: reader_headers
    expect(response).to have_http_status(:forbidden)

    get path, headers: reader_headers
    expect(response).to have_http_status(:forbidden)

    delete path, headers: reader_headers
    expect(response).to have_http_status(:forbidden)
  end
end
