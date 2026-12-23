# frozen_string_literal: true

RSpec.describe "ContentBlocks API", type: :request do
  let(:content_block) { FactoryBot.create(:markdown_block) }
  let(:path) { api_v1_content_block_path(content_block) }
  let(:api_response) { response.parsed_body }

  describe "sends a content block" do
    context "when the user is an admin" do
      let(:headers) { admin_headers }

      describe "the response" do
        it "has a 200 status code" do
          get path, headers: headers
          expect(response).to have_http_status(:ok)
        end
      end
    end

    context "when the user is a reader" do
      let(:headers) { reader_headers }

      describe "the response" do
        it "has a 200 status code" do
          get path, headers: headers
          expect(response).to have_http_status(:ok)
        end
      end
    end
  end

  describe "updates a content block" do
    context "when the user is an admin" do
      let(:headers) { admin_headers }

      describe "the response" do
        it "has a 200 OK status code" do
          patch path, headers: headers, params: build_json_payload
          expect(response).to have_http_status(:ok)
        end

        context "body" do
          it("contains the updated attributes") { expect_updated_param("body", "new body") }

          it "contains the updated relationships" do
            toc_block = FactoryBot.create(:toc_block)
            new_text = FactoryBot.create(:text, project: toc_block.project)
            path = api_v1_content_block_path(toc_block)

            params = {
              text: {
                data: {
                  id: new_text.id,
                  type: "texts"
                }
              }
            }

            patch path, headers: headers, params: build_json_payload(relationships: params)
            api_response = response.parsed_body
            expect(api_response.dig("data", "relationships", "text", "data", "id")).to eq new_text.id
          end
        end
      end
    end
  end

  describe "the admin title of a Markdown block" do
    let(:content_block) { FactoryBot.create(:markdown_block, admin_title: "Course schedule") }
    let(:project_path) { api_v1_project_path(content_block.project) }
    let(:blocks_path) { api_v1_project_relationships_content_blocks_path(content_block.project) }

    it "can be set by an admin" do
      patch path, headers: admin_headers, params: build_json_payload(attributes: { admin_title: "Reading list" })
      expect(api_response.dig("data", "attributes", "adminTitle")).to eq "Reading list"
    end

    it "is empty on a block saved without one" do
      ContentBlock.where(id: content_block.id).update_all(configuration: { style: "normal", body: "Hello" })

      get path, headers: admin_headers
      expect(api_response.dig("data", "attributes")).to include("adminTitle" => nil, "body" => "Hello", "renderable" => true)
    end

    it "is sent to an admin with the project and in its list of blocks", :aggregate_failures do
      content_block

      [project_path, blocks_path].each do |url|
        get url, headers: admin_headers
        expect(response.body).to include "Course schedule"
      end
    end

    it "is never sent to readers", :aggregate_failures do
      [{}, reader_headers].each do |headers|
        [path, project_path, blocks_path].each do |url|
          get url, headers: headers
          expect(response).to have_http_status(:ok)
          expect(response.body).to include content_block.id
          expect(response.body).not_to match(/Course schedule|adminTitle/)
        end
      end
    end
  end

  describe "destroys a content block" do
    context "when the user is an admin" do
      it "has a 204 status code" do
        delete path, headers: admin_headers
        expect(response).to have_http_status(:no_content)
      end
    end

    context "when the user is a reader" do
      it "has a 403 FORBIDDEN status code" do
        delete path, headers: reader_headers
        expect(response).to have_http_status(:forbidden)
      end
    end
  end
end
