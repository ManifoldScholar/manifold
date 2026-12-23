# frozen_string_literal: true

module API
  module V1
    # The H5P service asks this whether the public may see an activity. It
    # answers for the public, whoever asks, so it ignores any credentials.
    class H5pActivitiesController < ApplicationController
      def show
        resource = Resource.find_by(id: params[:id])

        head H5pService.publicly_visible?(resource) ? :ok : :not_found
      end
    end
  end
end
