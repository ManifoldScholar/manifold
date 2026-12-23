# frozen_string_literal: true

# A copy of a {TextSection}'s body, kept so that it can be restored.
#
# @see TextSection#restore_version!
class TextSectionVersion < ApplicationRecord
  include TrackedCreator

  belongs_to :text_section, inverse_of: :versions

  # - `saved` versions were the section's body, as readers saw it.
  # - `unsaved` versions hold text from the editor that would otherwise have
  #   been lost before anyone saved it.
  enum :kind, { saved: "saved", unsaved: "unsaved" }

  validates :body, presence: true

  before_validation :count_words

  scope :newest_first, -> { order(created_at: :desc, id: :desc) }
  scope :without_body, -> { select(column_names - %w[body]) }

  class << self
    # How many versions of each kind a section keeps. The minimum of 2 leaves
    # room for a section's present body and the one it replaced.
    #
    # @return [Integer]
    def limit_per_kind
      [Rails.application.config.manifold.text_versions_kept.to_i, 2].max
    end

    # @param [String] html
    # @return [<String>]
    def words_in(html)
      Nokogiri::HTML.fragment(html.to_s).xpath(".//text()").map(&:text).join(" ").split
    end
  end

  private

  def count_words
    return unless body_changed?

    self.word_count = self.class.words_in(body).size
  end
end
