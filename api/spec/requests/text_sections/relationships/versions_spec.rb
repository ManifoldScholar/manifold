# frozen_string_literal: true

RSpec.describe "Text Section Versions API", type: :request do
  let(:chapter) { "<p>Call me Ishmael. Some years ago I went to sea.</p>" }
  let(:text_section) { FactoryBot.create(:text_section, body: chapter) }
  let(:versions_path) { api_v1_text_section_relationships_versions_path(text_section.id) }
  let(:api_response) { response.parsed_body }

  def restore_path(version)
    restore_api_v1_text_section_relationships_version_path(text_section_id: text_section.id, id: version)
  end

  it "undoes a bulk delete from the version list", :aggregate_failures do
    patch api_v1_text_section_path(text_section.id), headers: admin_headers,
          params: build_json_payload(attributes: { body: "<p>Call</p>" })

    get versions_path, headers: admin_headers
    expect(response).to have_http_status(:ok)
    expect(api_response["data"].pluck("attributes")).to match [
      a_hash_including("wordCount" => 1, "current" => true, "kind" => "saved", "creatorName" => be_present),
      a_hash_including("wordCount" => 10, "current" => false)
    ]

    post restore_path(api_response["data"].last["id"]), headers: admin_headers
    expect(response).to have_http_status(:ok)
    expect(text_section.reload.body).to eq chapter
  end

  it "keeps the editor's unsaved text when it restores" do
    post restore_path(text_section.versions.first.id), headers: admin_headers,
         params: build_json_payload(attributes: { unsaved_body: "<p>Draft</p>" })

    expect(text_section.versions.unsaved.first.body).to eq "<p>Draft</p>"
  end

  it "doesn't restore another section's version" do
    other = FactoryBot.create(:text_section, body: "<p>Other</p>")
    post restore_path(other.versions.first.id), headers: admin_headers

    expect(response).to have_http_status(:not_found)
  end

  it "is closed to readers", :aggregate_failures do
    get versions_path, headers: reader_headers
    expect(response).to have_http_status(:forbidden)

    post restore_path(text_section.versions.first.id), headers: reader_headers
    expect(response).to have_http_status(:forbidden)
  end
end
