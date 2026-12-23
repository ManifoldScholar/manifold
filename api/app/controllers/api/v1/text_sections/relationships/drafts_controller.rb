# frozen_string_literal: true

module API
  module V1
    module TextSections
      module Relationships
        # The current user's own draft of a section. It never shows, or changes,
        # anyone else's.
        class DraftsController < ApplicationController
          authority_actions show: :update, destroy: :update

          resourceful! TextSection

          before_action :set_text_section

          def show
            draft = drafts.first

            return render json: { data: nil } unless draft

            render_draft draft
          end

          def update
            draft = @text_section.with_lock do
              drafts.first_or_initialize.tap { |found| found.update(draft_attributes) }
            end

            render_draft draft
          end

          def destroy
            drafts.each(&:discard!)

            head :no_content
          end

          private

          def set_text_section
            @text_section = TextSection.find(params[:text_section_id])

            authorize_action_for @text_section
          end

          def render_draft(draft)
            render_single_resource draft, serializer: ::V1::TextSectionDraftSerializer
          end

          def drafts
            @text_section.drafts.where(creator: current_user)
          end

          def draft_attributes
            params.permit(data: { attributes: %i[body base_body_hash] }).dig(:data, :attributes).to_h
          end
        end
      end
    end
  end
end
