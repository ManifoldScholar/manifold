# frozen_string_literal: true

module API
  module V1
    module TextSections
      module Relationships
        # Lists and restores the versions kept of a section's body.
        class VersionsController < ApplicationController
          # Versions may hold text that readers haven't seen, or no longer should.
          authority_actions index: :update, restore: :update

          resourceful! TextSection

          before_action :set_text_section

          def index
            render_multiple_resources(
              @text_section.versions.without_body.includes(:creator),
              serializer: ::V1::TextSectionVersionSerializer,
              params: { current_version_id: @text_section.current_version_id }
            )
          end

          def restore
            version = @text_section.versions.find(params[:id])

            @text_section.restore_version!(version, unsaved_body: unsaved_body)
            @text_section.drafts.where(creator: current_user).find_each(&:discard!)

            render_single_resource @text_section
          end

          private

          def set_text_section
            @text_section = TextSection.find(params[:text_section_id])

            authorize_action_for @text_section
          end

          def unsaved_body
            params.permit(data: { attributes: [:unsaved_body] }).dig(:data, :attributes, :unsaved_body)
          end
        end
      end
    end
  end
end
