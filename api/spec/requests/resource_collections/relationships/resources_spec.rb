# frozen_string_literal: true

require "rails_helper"

RSpec.describe "Collection Resources API", type: :request do
  before do
    @collection = FactoryBot.create(:resource_collection)
    @resource = FactoryBot.create(:resource, project: @collection.project)
    @collection_resource = FactoryBot.create(:collection_resource, resource: @resource, resource_collection: @collection)
  end

  describe "sends a list of resources in a collection" do
    describe "the response" do
      it "has a 200 status code" do
        get api_v1_resource_collection_relationships_resources_path(@collection)
        expect(response).to have_http_status(:ok)
      end
    end
  end

  describe "sends a single resource" do
    describe "the response" do
      it "has a 200 status code" do
        get api_v1_resource_collection_relationships_collection_resource_path(@collection, @collection_resource)
        expect(response).to have_http_status(:ok)
      end
    end
  end

  describe "adds a resource to a collection" do
    let(:path) { api_v1_resource_collection_relationships_resources_path(@collection) }
    let(:other_resource) { FactoryBot.create(:resource, project: @collection.project) }
    let(:payload) { { data: { type: "resources", id: other_resource.id } }.to_json }

    context "when the user is an admin" do
      let(:headers) { admin_headers }

      it "adds only that resource and responds 201 CREATED" do
        expect do
          post path, headers: headers, params: payload
        end.to change { @collection.reload.resources.count }.from(1).to(2)
        expect(response).to have_http_status(:created)
        expect(@collection.resources).to include(@resource, other_resource)
      end

      it "succeeds without changing anything when the resource is already in the collection" do
        payload = { data: { type: "resources", id: @resource.id } }.to_json
        expect do
          post path, headers: headers, params: payload
        end.not_to(change { @collection.reload.resources.count })
        expect(response).to have_http_status(:ok)
      end

      it "responds 404 NOT FOUND for a resource from another project" do
        foreign = FactoryBot.create(:resource)
        post path, headers: headers, params: { data: { type: "resources", id: foreign.id } }.to_json
        expect(response).to have_http_status(:not_found)
      end
    end

    context "when the user is a reader" do
      let(:headers) { reader_headers }

      it "has a 403 FORBIDDEN status code" do
        post path, headers: headers, params: payload
        expect(response).to have_http_status(:forbidden)
      end
    end
  end

  describe "removes a resource from a collection" do
    let(:path) { api_v1_resource_collection_relationships_resource_path(@collection, @resource) }

    context "when the user is an admin" do
      let(:headers) { admin_headers }

      it "removes only that resource and responds 204 NO CONTENT" do
        kept = FactoryBot.create(:resource, project: @collection.project)
        FactoryBot.create(:collection_resource, resource: kept, resource_collection: @collection)

        delete path, headers: headers
        expect(response).to have_http_status(:no_content)
        expect(@collection.reload.resources).to include(kept)
        expect(@collection.resources).not_to include(@resource)
        expect(Resource.exists?(@resource.id)).to be true
      end

      it "succeeds when the resource isn't in the collection" do
        other = FactoryBot.create(:resource, project: @collection.project)
        delete api_v1_resource_collection_relationships_resource_path(@collection, other), headers: headers
        expect(response).to have_http_status(:no_content)
      end
    end

    context "when the user is a reader" do
      let(:headers) { reader_headers }

      it "has a 403 FORBIDDEN status code" do
        delete path, headers: headers
        expect(response).to have_http_status(:forbidden)
        expect(@collection.reload.resources).to include(@resource)
      end
    end
  end
end
