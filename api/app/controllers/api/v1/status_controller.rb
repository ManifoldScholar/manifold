# frozen_string_literal: true

# Endpoints for reporting on the status and health of the API.
module API
  module V1
    class StatusController < ApplicationController
      authority_actions diagnostics: :update

      before_action :authorize_diagnostics!, only: :diagnostics

      # A ping endpoint.
      #
      # @return [void]
      def ping
        render json: { pong: true }
      end

      # Facts about this instance for admins to include in bug reports.
      #
      # @return [void]
      def diagnostics
        response.headers["Cache-Control"] = "no-store"

        render json: {
          data: {
            id: "diagnostics",
            type: "diagnostics",
            attributes: ::Diagnostics::Report.new.as_json
          }
        }
      end

      private

      # @return [void]
      def authorize_diagnostics!
        authorize_action_for Settings.instance
      end
    end
  end
end
