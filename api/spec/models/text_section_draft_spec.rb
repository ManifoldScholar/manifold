# frozen_string_literal: true

RSpec.describe TextSectionDraft do
  let(:chapter) { "<p>Call me Ishmael. Some years ago I went to sea with little money.</p>" }
  let(:text_section) { FactoryBot.create(:text_section, body: "<p>Saved</p>") }
  let(:draft) { FactoryBot.create(:text_section_draft, text_section: text_section, body: chapter) }

  def kept
    text_section.versions.unsaved.map(&:body)
  end

  it "keeps the old text when a save would lose much of it" do
    draft.update!(body: "<p>Oops</p>")

    expect(kept).to eq [chapter]
  end

  it "keeps the old text when it's replaced by as many other words" do
    draft.update!(body: "<p>#{'whale ' * 13}</p>")

    expect(kept).to eq [chapter]
  end

  it "doesn't keep a copy for ordinary edits" do
    draft.update!(body: chapter.sub("Some years ago", "Once"))
    draft.update!(body: "<div>#{chapter} And then some more.</div>")

    expect(kept).to be_empty
  end

  it "can be empty" do
    draft.update!(body: "")

    expect(draft.reload.body).to eq ""
  end

  describe "#discard!" do
    it "keeps the text as a version", :aggregate_failures do
      draft.discard!

      expect(kept).to eq [chapter]
      expect(text_section.drafts.reload).to be_empty
    end

    it "doesn't keep text that was saved" do
      draft.update!(body: text_section.body)
      text_section.versions.unsaved.delete_all
      draft.discard!

      expect(kept).to be_empty
    end
  end
end
