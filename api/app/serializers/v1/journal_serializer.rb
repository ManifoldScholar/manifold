# frozen_string_literal: true

module V1
  class JournalSerializer < ManifoldSerializer
    include ::V1::Concerns::ManifoldSerializer
    include ::V1::Concerns::HasOAIRecordSerializer

    abilities

    typed_attribute :title, Types::String
    typed_attribute :subtitle, Types::String.optional
    typed_attribute :subtitle_formatted, Types::String.meta(read_only: true)
    typed_attribute :subtitle_plaintext, Types::String.meta(read_only: true)
    typed_attribute :title_formatted, Types::String.meta(read_only: true)
    typed_attribute :title_plaintext, Types::String.meta(read_only: true)
    typed_attribute :created_at, Types::DateTime.meta(read_only: true)
    typed_attribute :updated_at, Types::DateTime.meta(read_only: true)
    typed_attribute :slug, Types::String.meta(read_only: true)
    typed_attribute :avatar_color, Types::String.enum("primary", "secondary", "tertiary", "quaternary", "quinary", "sentary")
    typed_attribute :avatar_meta, Types::Hash.meta(read_only: true)
    typed_attribute :draft, Types::Bool
    typed_attribute :show_on_homepage, Types::Bool
    typed_attribute :avatar_styles, Types::Serializer::Attachment.meta(read_only: true)
    typed_attribute :avatar_alt_text, Types::String.optional
    typed_attribute :tag_list, Types::Array.of(Types::String)
    typed_attribute :journal_issues_count, Types::Integer
    typed_attribute :journal_volumes_count, Types::Integer
    typed_attribute :home_page_priority, Types::Integer
    typed_attribute :custom_icon_styles, Types::Serializer::Attachment.meta(read_only: true)
    typed_attribute :hero_layout, Types::String.enum("square_inset", "wide_inset", "full_bleed")
    typed_attribute :social_description, Types::String.optional
    typed_attribute :social_title, Types::String.optional
    typed_attribute :social_image_styles, Types::Serializer::Attachment.meta(read_only: true)
    typed_attribute :hero_background_color, Types::String.optional
    typed_attribute :journal_issues_without_volume_count, Types::Integer.meta(read_only: true)
    typed_attribute :hero_styles, Types::Serializer::Attachment.meta(read_only: true)
    typed_attribute :hero_alt_text, Types::String.optional
    typed_attribute :description, Types::String.optional
    typed_attribute :description_formatted, Types::String.meta(read_only: true)
    typed_attribute :description_plaintext, Types::String.optional.meta(read_only: true)
    typed_attribute :logo_styles, Types::Serializer::Attachment.meta(read_only: true)
    typed_attribute :logo_alt_text, Types::String.optional
    typed_attribute :logo_meta, Types::Serializer::Attachment.meta(read_only: true)
    typed_attribute :entitlement_subject_url, Types::String.meta(read_only: true)
    typed_attribute :exclude_from_directory, Types::Bool

    typed_has_many :recent_journal_volumes, serializer: ::V1::JournalVolumeSerializer, record_type: "journalVolume"
    typed_has_many :recent_journal_issues, serializer: ::V1::JournalIssueSerializer, record_type: "journalIssue"

    typed_attribute :available_journal_issues_count, Types::Integer.meta(read_only: true) do |object, params|
      object.journal_issues.with_read_ability(params[:current_user]).count
    end

    when_full do
      metadata(metadata: true, properties: true, formatted: true)
      typed_attribute :hashtag, Types::String.optional
      typed_attribute :image_credits, Types::String.optional
      typed_attribute :image_credits_formatted, Types::String.meta(read_only: true)
      typed_attribute :pending_slug, Types::String
      typed_attribute :external_identifier, Types::String.optional do |object, params|
        object.external_identifier&.identifier
      end
      typed_attribute :license, Types::String.optional
      typed_attribute :license_label, Types::String.optional do |object|
        object.license.presence&.label
      end

      typed_attribute :available_journal_issues_without_volume_count, Types::Integer.meta(read_only: true) do |object, params|
        object.journal_issues.where(journal_volume: nil).with_read_ability(params[:current_user]).count
      end

      typed_has_many :collaborators,
                     serializer: FlattenedCollaboratorSerializer,
                     record_type: "flattened_collaborator"

      typed_has_many :journal_volumes, serializer: ::V1::JournalVolumeSerializer, record_type: "journalVolume"
      typed_has_many :journal_issues, serializer: ::V1::JournalIssueSerializer, record_type: "journalIssue"
      typed_has_many :permitted_users, serializer: ::V1::UserSerializer
      typed_has_many :subjects
      typed_has_many :action_callouts

      typed_attribute :issues_nav, Types::Array.of(
        Types::Hash.schema(
          id: Types::Serializer::ID,
          label: Types::String
        )
      ).meta(read_only: true).optional do |object, params|
        object.issues_nav(user: params[:current_user])
      end
    end
  end
end
