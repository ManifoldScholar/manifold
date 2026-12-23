# frozen_string_literal: true

module API
  module V1
    # Sections controller
    class TextSectionsController < ApplicationController
      resourceful! TextSection, authorize_options: { except: [:index] }

      def update
        @text_section = load_and_authorize_text_section
        ::Updaters::TextSection.new(text_section_params).update(@text_section)
        discard_draft! if @text_section.errors.none? && text_section_params.dig(:data, :attributes)&.key?(:body)
        render_single_resource @text_section
      end

      def destroy
        @text_section = load_text_section
        @text_section.destroy
      end

      private

      # Saving the body supersedes the draft that the editor kept meanwhile
      def discard_draft!
        @text_section.drafts.where(creator: current_user).find_each(&:discard!)
      end
    end
  end
end
