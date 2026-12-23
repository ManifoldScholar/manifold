# frozen_string_literal: true

module V1
  class TextSectionVersionSerializer < ManifoldSerializer
    include ::V1::Concerns::ManifoldSerializer

    typed_attribute :kind, Types::String.enum("saved", "unsaved").meta(
      description: "Whether the text was saved to the section, or rescued from the editor before it was",
      read_only: true
    )
    typed_attribute :word_count, Types::Integer.meta(read_only: true)
    typed_attribute :created_at, Types::DateTime.meta(read_only: true)
    typed_attribute :creator_name, Types::String.optional.meta(read_only: true) do |object|
      object.creator&.name
    end
    typed_attribute :current, Types::Bool.meta(
      description: "Whether this is the section's present text",
      read_only: true
    ) do |object, params|
      object.id == params[:current_version_id]
    end
  end
end
