# frozen_string_literal: true

module V1
  class TextSectionDraftSerializer < ManifoldSerializer
    include ::V1::Concerns::ManifoldSerializer

    typed_attribute :body, Types::String
    typed_attribute :base_body_hash, Types::String.optional.meta(
      description: "The bodyHash of the section when this draft was started. " \
                   "If it differs from the section's, the section has been saved since."
    )
    typed_attribute :updated_at, Types::DateTime.meta(read_only: true)
  end
end
