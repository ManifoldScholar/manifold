# frozen_string_literal: true

# One user's unsaved text for a {TextSection}, which the editor saves as they
# type. Readers never see it, and it has no effect on the section until the user
# saves.
class TextSectionDraft < ApplicationRecord
  # Rewriting a draft with this many fewer of its words keeps the old text as an
  # unsaved {TextSectionVersion}.
  WORDS_LOST_BEFORE_KEEPING = 10

  include TrackedCreator

  belongs_to :text_section, inverse_of: :drafts

  validates :body, exclusion: { in: [nil] }

  before_update :keep_lost_text!, if: :body_changed?

  # Discards the draft, but keeps its text as a version unless it was saved.
  #
  # @return [void]
  def discard!
    keep_as_version!(body) unless body == text_section.body

    destroy!
  end

  private

  def keep_lost_text!
    lost = TextSectionVersion.words_in(body_was).tally
    TextSectionVersion.words_in(body).tally.each { |word, count| lost[word] -= count if lost.key?(word) }

    keep_as_version!(body_was) if lost.values.select(&:positive?).sum >= WORDS_LOST_BEFORE_KEEPING
  end

  def keep_as_version!(text)
    text_section.keep_version!(text, kind: :unsaved, creator: creator)
  end
end
