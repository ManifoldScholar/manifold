# frozen_string_literal: true

RSpec.describe "Resource H5P Editor API", type: :request do
  include_context "with the H5P service"

  let(:project) { FactoryBot.create(:project) }
  let(:resource) { FactoryBot.create(:resource, :h5p, project: project) }

  def request_editor(headers)
    get api_v1_resource_relationships_h5p_editor_path(resource), headers: headers
  end

  def claims
    h5p_claims(response.parsed_body.dig("data", "url"))
  end

  it "can be reached by creating a resource through the API, and still can after an update" do
    post api_v1_project_relationships_resources_path(project),
         headers: editor_headers,
         params: build_json_payload(attributes: { title: "Quiz", kind: "interactive", sub_kind: "h5p" })

    created = response.parsed_body["data"]
    expect(created["attributes"]).to include("subKind" => "h5p", "h5pEmbedUrl" => "https://h5p.example.test/embed/#{created['id']}")

    2.times do |n|
      patch api_v1_resource_path(created["id"]),
            headers: editor_headers,
            params: build_json_payload(attributes: { title: "Quiz #{n}" })
      expect(response).to have_http_status(:ok)
    end

    get api_v1_resource_relationships_h5p_editor_path(created["id"]), headers: editor_headers
    expect(response).to have_http_status(:ok)
  end

  it "gives an editor a token for this activity only" do
    request_editor(editor_headers)

    expect(response).to have_http_status(:ok)
    expect(response.headers["Cache-Control"]).to eq "no-store"
    expect(response.parsed_body.dig("data", "url")).to start_with "https://h5p.example.test/edit/#{resource.id}?t="
    expect(claims).to include("scope" => "edit", "cid" => resource.id, "sub" => editor.id, "libraries" => false)
    expect(claims["exp"]).to be_within(60).of(12.hours.from_now.to_i)
  end

  it "lets only admins install content types" do
    request_editor(admin_headers)

    expect(claims).to include("scope" => "edit", "libraries" => true)
  end

  it "refuses a reader, who can see the resource but not change it" do
    request_editor(reader_headers)

    expect(response).to have_http_status(:forbidden)
    expect(response.body).not_to include "?t="
  end

  it "refuses an anonymous visitor" do
    request_editor(anonymous_headers)

    expect(response).to have_http_status(:unauthorized)
  end

  it "is missing for other kinds of resource" do
    resource.update!(sub_kind: nil, external_url: "https://example.test")
    request_editor(admin_headers)

    expect(response).to have_http_status(:not_found)
  end

  context "when the service isn't set up" do
    it "is missing" do
      resource
      allow(H5pService).to receive(:enabled?).and_return(false)
      request_editor(admin_headers)

      expect(response).to have_http_status(:not_found)
    end
  end
end
