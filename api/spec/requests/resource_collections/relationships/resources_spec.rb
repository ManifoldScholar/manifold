# frozen_string_literal: true

require "rails_helper"

RSpec.describe "Collection Resources API", type: :request do
  let(:project) { FactoryBot.create(:project) }
  let(:collection) { FactoryBot.create(:resource_collection, project:) }
  let(:resource) { FactoryBot.create(:resource, project:) }
  let!(:collection_resource) { FactoryBot.create(:collection_resource, resource:, resource_collection: collection) }

  describe "sends a list of resources in a collection" do
    describe "the response" do
      it "has a 200 status code" do
        get api_v1_resource_collection_relationships_resources_path(collection)
        expect(response).to have_http_status(:ok)
      end
    end
  end

  describe "sends a single resource" do
    describe "the response" do
      it "has a 200 status code" do
        get api_v1_resource_collection_relationships_collection_resource_path(collection, collection_resource)
        expect(response).to have_http_status(:ok)
      end
    end
  end

  describe "adds a resource to a collection" do
    let(:path) { api_v1_resource_collection_relationships_resources_path(collection) }
    let(:added) { FactoryBot.create(:resource, project:) }
    let(:payload) { { data: { type: "resources", id: added.id } }.to_json }

    context "when the user is an admin" do
      let(:headers) { admin_headers }

      it "adds only that resource and responds 201 CREATED" do
        expect do
          post path, headers:, params: payload
        end.to change { collection.reload.resources.count }.from(1).to(2)
        expect(response).to have_http_status(:created)
        expect(collection.resources).to include(resource, added)
      end

      context "when the resource is already in the collection" do
        let(:added) { resource }

        it "responds 409 CONFLICT without creating a record" do
          expect do
            post path, headers:, params: payload
          end.not_to change(CollectionResource, :count)
          expect(response).to have_http_status(:conflict)
        end
      end

      context "when the resource belongs to another project" do
        let(:added) { FactoryBot.create(:resource) }

        it "responds 404 NOT FOUND" do
          post path, headers:, params: payload
          expect(response).to have_http_status(:not_found)
        end
      end
    end

    context "when the user is a reader" do
      let(:headers) { reader_headers }

      it "has a 403 FORBIDDEN status code" do
        post path, headers:, params: payload
        expect(response).to have_http_status(:forbidden)
      end
    end
  end

  describe "removes a resource from a collection" do
    let(:removed) { resource }
    let(:path) { api_v1_resource_collection_relationships_resource_path(collection, removed) }

    context "when the user is an admin" do
      let(:headers) { admin_headers }
      let(:kept) { FactoryBot.create(:resource, project:) }
      let!(:kept_collection_resource) { FactoryBot.create(:collection_resource, resource: kept, resource_collection: collection) }

      it "removes only that resource and responds 204 NO CONTENT" do
        delete path, headers: headers
        expect(response).to have_http_status(:no_content)
        expect(collection.reload.collection_resources).to contain_exactly(kept_collection_resource)
        expect(Resource.exists?(resource.id)).to be true
      end

      context "when the resource isn't in the collection" do
        let(:removed) { FactoryBot.create(:resource, project:) }

        it "responds 404 NOT FOUND" do
          delete path, headers: headers
          expect(response).to have_http_status(:not_found)
        end
      end
    end

    context "when the user is a reader" do
      let(:headers) { reader_headers }

      it "has a 403 FORBIDDEN status code" do
        delete path, headers: headers
        expect(response).to have_http_status(:forbidden)
        expect(collection.reload.resources).to include(resource)
      end
    end
  end
end
