# frozen_string_literal: true

module API
  module V1
    module ResourceCollections
      module Relationships
        # Responds with resources in a collection
        class ResourcesController < ApplicationController
          before_action :set_collection, only: [:index, :create, :destroy]

          # Adding or removing one resource changes the collection, so both
          # need the same permission as updating it.
          authority_actions create: :update, destroy: :update

          resourceful! Resource, authorize_options: { except: [:index, :show] } do
            ids = @collection.resources.pluck(:id)
            Resource.filtered(
              **with_pagination!(resource_filter_params),
              scope: Resource.all.where(resources: { id: ids })
            )
          end

          # GET /resources
          def index
            @resources = load_zresources
            render_multiple_resources(
              @resources,
              include: %w(collection_resources),
              meta: { pagination: pagination_dict(@resources) },
              location: location
            )
          end

          def show
            @resource = load_zresource
            render_single_resource(@resource)
          end

          # POST /resource_collections/:resource_collection_id/relationships/resources
          #
          # Adds one resource to the collection. Adding a resource that is
          # already in the collection succeeds without changing anything.
          def create
            authorize_action_for @collection
            resource = find_project_resource(resource_id_param)
            @collection_resource = @collection.collection_resources
              .find_or_create_by(resource: resource)
            render_single_resource(
              @collection_resource,
              serializer: ::V1::CollectionResourceSerializer,
              ok_status: @collection_resource.previously_new_record? ? :created : :ok,
              location: api_v1_resource_collection_relationships_collection_resource_url(
                @collection, @collection_resource
              )
            )
          end

          # DELETE /resource_collections/:resource_collection_id/relationships/resources/:id
          #
          # Removes one resource from the collection. Removing a resource that
          # isn't in the collection succeeds without changing anything.
          def destroy
            authorize_action_for @collection
            resource = find_project_resource(params[:id])
            @collection.collection_resources.where(resource: resource).destroy_all
            head :no_content
          end

          private

          def location
            api_v1_resource_collection_relationships_resources_url(@collection)
          end

          def find_project_resource(id)
            @collection.project.resources.friendly.find(id)
          end

          def resource_id_param
            params.require(:data).require(:id)
          end

          def set_collection
            @collection = ResourceCollection.friendly
              .find(params[:resource_collection_id])
          end
        end
      end
    end
  end
end
