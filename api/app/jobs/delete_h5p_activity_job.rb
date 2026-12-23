# frozen_string_literal: true

# Deletes a resource's activity from the H5P service once the resource is gone.
class DeleteH5pActivityJob < ApplicationJob
  queue_as :low_priority

  retry_on Faraday::Error, H5pService::DeletionFailed, wait: 5.minutes, attempts: 10

  # @param [String] resource_id
  def perform(resource_id)
    H5pService.delete_activity(resource_id) if H5pService.enabled?
  end
end
