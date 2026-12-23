# frozen_string_literal: true

RSpec.describe TextSectionVersion do
  let(:original) { "<section>\n  <p class=\"a\">Call me <em>Ishmael</em>&nbsp;— some years&#8230;</p>\n\n</section>\n" }
  let(:text_section) { FactoryBot.create(:text_section, body: original) }

  def bodies(kind = :saved)
    text_section.versions.where(kind: kind).map(&:body)
  end

  it "keeps each body a section is saved with" do
    text_section.update!(body: "<p>Two</p>")
    text_section.update!(body: "<p>Three</p>")

    expect(bodies).to eq ["<p>Three</p>", "<p>Two</p>", original]
  end

  it "records who saved it" do
    user = FactoryBot.create(:user)
    RequestStore[:current_user] = user
    text_section.update!(body: "<p>Two</p>")

    expect(text_section.versions.first.creator).to eq user
  ensure
    RequestStore.delete(:current_user)
  end

  it "keeps the body of a section that predates versions when it's replaced" do
    text_section.versions.delete_all
    saved_at = text_section.reload.updated_at
    text_section.update!(body: "<p>Two</p>")

    expect(bodies).to eq ["<p>Two</p>", original]
    expect(text_section.versions.last).to have_attributes(creator: nil, created_at: saved_at)
  end

  it "adds nothing when something other than the body changes" do
    text_section

    expect { text_section.update!(name: "Loomings") }.not_to change(described_class, :count)
  end

  it "counts the words in the text, not the markup" do
    text_section.update!(body: "<p>One two</p><p>three</p>")

    expect(text_section.versions.first.word_count).to eq 3
  end

  it "goes when its section does" do
    text_section

    expect { text_section.destroy! }.to change(described_class, :count).by(-1)
  end

  describe "restoring" do
    it "returns the text exactly as saved, and can itself be undone", :aggregate_failures do
      version = text_section.versions.first
      text_section.update!(body: "")
      expect(bodies).to eq [original]

      text_section.update!(body: "<p>Shorter</p>")
      text_section.restore_version!(version)

      expect(text_section.reload.body).to eq original
      expect(bodies).to eq [original, "<p>Shorter</p>", original]
    end

    it "keeps text that was in the editor but not saved" do
      text_section.restore_version!(text_section.versions.first, unsaved_body: "<p>Not yet saved</p>")

      expect(bodies(:unsaved)).to eq ["<p>Not yet saved</p>"]
    end

    it "doesn't keep unsaved text that has since been saved" do
      text_section.restore_version!(text_section.versions.first, unsaved_body: original)

      expect(bodies(:unsaved)).to be_empty
    end
  end

  describe "the limit" do
    before { allow(described_class).to receive(:limit_per_kind).and_return(3) }

    it "drops the oldest of the same kind only" do
      text_section.keep_version!("<p>Unsaved</p>", kind: :unsaved)
      5.times { |n| text_section.update!(body: "<p>#{n}</p>") }

      expect(bodies).to eq ["<p>4</p>", "<p>3</p>", "<p>2</p>"]
      expect(bodies(:unsaved)).to eq ["<p>Unsaved</p>"]
    end
  end

  describe ".limit_per_kind" do
    it "is 25 by default" do
      expect(described_class.limit_per_kind).to eq 25
    end

    it "is never less than 2, so the replaced body is always kept" do
      allow(Rails.application.config.manifold).to receive(:text_versions_kept).and_return("0")

      expect(described_class.limit_per_kind).to eq 2
    end
  end
end
