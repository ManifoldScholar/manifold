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

          def create
            authorize_action_for @collection
            resource = find_project_resource(resource_collection_resource_id_params)
            return head :conflict if @collection.collection_resources.exists?(resource:)

            @collection_resource = @collection.collection_resources.create(resource: resource)
            render_single_resource(
              @collection_resource,
              serializer: ::V1::CollectionResourceSerializer,
              ok_status: :created,
              location: api_v1_resource_collection_relationships_collection_resource_url(
                @collection, @collection_resource
              )
            )
          end

          def destroy
            authorize_action_for @collection
            resource = find_project_resource(params[:id])
            destroyed = @collection.collection_resources.find_by(resource:)&.destroy
            head destroyed ? :no_content : :not_found
          end

          private

          def location
            api_v1_resource_collection_relationships_resources_url(@collection)
          end

          def find_project_resource(id)
            @collection.project.resources.friendly.find(id)
          end

          def set_collection
            @collection = ResourceCollection.friendly.find(params[:resource_collection_id])
          end
        end
      end
    end
  end
end
