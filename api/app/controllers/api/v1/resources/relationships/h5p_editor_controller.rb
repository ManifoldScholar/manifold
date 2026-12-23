# frozen_string_literal: true

module API
  module V1
    module Resources
      module Relationships
        # Gives someone who may update an H5P resource the address of its editor.
        # The address contains a token, so it's made on request and not sent
        # with the resource.
        class H5pEditorController < ApplicationController
          before_action :authenticate_request!

          def show
            resource = Resource.friendly.find(params[:resource_id])
            # Not `authorize_action_for`, which would only check that they may read it
            Authority.enforce :update, resource, authority_user

            return head(:not_found) unless H5pService.enabled? && resource.h5p?

            response.headers["Cache-Control"] = "no-store"
            render json: { data: { url: H5pService.edit_url(resource, current_user) } }
          end
        end
      end
    end
  end
end
