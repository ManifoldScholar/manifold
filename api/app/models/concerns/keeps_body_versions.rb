# frozen_string_literal: true

# Keeps recent versions of a {TextSection}'s body, however it's changed: in the
# editor, by reingesting, or by restoring an earlier version.
module KeepsBodyVersions
  extend ActiveSupport::Concern

  included do
    has_many :versions, -> { newest_first }, class_name: "TextSectionVersion",
                                             dependent: :delete_all, inverse_of: :text_section

    before_update :keep_replaced_body!, if: :body_changed?
    after_save :keep_present_body!, if: :saved_change_to_body?
  end

  # @param [TextSectionVersion] version
  # @param [String, nil] unsaved_body text in the editor that restoring will replace
  # @return [void]
  def restore_version!(version, unsaved_body: nil)
    with_lock do
      keep_version!(unsaved_body, kind: :unsaved) unless unsaved_body == body

      update!(body: version.body)
    end
  end

  # Records a version, unless it repeats the newest one of its kind.
  #
  # @param [String, nil] body
  # @param [:saved, :unsaved] kind
  # @return [void]
  def keep_version!(body, kind:, creator: RequestStore[:current_user], created_at: Time.current)
    of_kind = versions.where(kind: kind)

    return if body.blank? || of_kind.first&.body == body

    versions.create!(body: body, kind: kind, creator: creator, created_at: created_at)

    versions.where(id: of_kind.offset(TextSectionVersion.limit_per_kind).pluck(:id)).delete_all
  end

  # @return [String, nil] the ID of the version that matches the section's body
  def current_version_id
    newest = versions.saved.first

    newest.id if newest&.body == body
  end

  private

  # Usually a no-op, since the body was recorded when it was saved. This catches
  # bodies saved before Manifold kept versions.
  def keep_replaced_body!
    keep_version!(body_was, kind: :saved, creator: nil, created_at: updated_at_was)
  end

  def keep_present_body!
    keep_version!(body, kind: :saved)
  end
end
