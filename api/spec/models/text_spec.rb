# frozen_string_literal: true

require "rails_helper"

RSpec.describe Text, type: :model do
  describe "#effective_license" do
    let(:project) { FactoryBot.create :project, license: "cc_by" }
    let(:text) { FactoryBot.create :text, project: project }

    it "returns its own license when set" do
      text.license = "public_domain"
      expect(text.effective_license.to_s).to eq "public_domain"
    end

    it "inherits the project's license when its own is blank" do
      expect(text.effective_license.to_s).to eq "cc_by"
    end

    it "is nil when neither the text nor its project has a license" do
      licenseless = FactoryBot.create :text, project: FactoryBot.create(:project)
      expect(licenseless.effective_license).to be_nil
    end
  end

  describe "#section_at" do
    let!(:text) { FactoryBot.create :text }

    let!(:section_1) { FactoryBot.create :text_section, text: text, position: 1 }
    let!(:section_2) { FactoryBot.create :text_section, text: text, position: 2 }

    it "finds the right sections" do
      aggregate_failures "for each position" do
        expect(text.section_at(1)).to eq section_1
        expect(text.section_at(2)).to eq section_2
      end
    end
  end

  describe "its starting section" do
    let!(:text) { FactoryBot.create(:text, title: "test text") }
    let!(:valid_section) { FactoryBot.create(:text_section, text: text) }
    let!(:invalid_section) { FactoryBot.create(:text_section) }

    it "is valid when it is a section of the text" do
      text.start_text_section_id = valid_section.id
      expect(text.valid?).to be true
    end

    it "is invalid when it is not a section of the text" do
      text.start_text_section_id = invalid_section.id
      expect(text.valid?).to be false
    end
  end

  describe "its toc" do
    let!(:text) { FactoryBot.create(:text, title: "test text") }
    let!(:section_one) { FactoryBot.create(:text_section, text: text) }
    let!(:section_two) { FactoryBot.create(:text_section, text: text) }
    let(:new_toc) { [{ label: "one", id: section_one.id, type: "test" }, { label: "two", id: section_two.id }] }
    let(:new_toc_invalid_entry) { [*new_toc, { label: "three" }] }

    it "is valid when all entries have a valid section id" do
      text.toc = new_toc

      expect(text).to be_valid
    end

    it "is invalid when an entry has an invalid section id" do
      text.toc = new_toc_invalid_entry

      expect(text).to be_invalid
    end
  end

  context "when citations are updated" do
    before do
      @calling_class = FactoryBot.create(:text, title: "A Title")
      @child_class = FactoryBot.create(:text_section, text: @calling_class, name: "Section Name")
    end

    it_behaves_like "a citable class with_citable_children"
  end

  describe "its titles" do
    def expect_setting_to_change!(attribute, new_value)
      expect do
        text.update! attribute => new_value
      end.to execute_safely.and change { text.reload.public_send(attribute) }.to(new_value)
    end

    describe "its main title" do
      let(:text) { FactoryBot.create(:text, title: "**Formatted** _Title_") }

      it "can be set" do
        expect_setting_to_change!(:title, "New Title")
      end

      it "correctly returns the formatted value of main TextTitle association" do
        expect(text.title_formatted).to eq text.title_main.title_formatted
      end

      it "correctly returns the plaintext value of main TextTitle association" do
        expect(text.title_plaintext).to eq text.title_main.title_plaintext
      end
    end

    describe "its subtitle" do
      let(:text) { FactoryBot.create(:text, subtitle: "**Formatted** _Subtitle_") }

      it "can be set" do
        expect_setting_to_change! :subtitle, "New Subtitle"
      end

      it "correctly returns the formatted value of subtitle TextTitle association" do
        expect(text.subtitle_formatted).to eq text.title_subtitle.subtitle_formatted
      end

      it "correctly returns the plaintext value of subtitle TextTitle association" do
        expect(text.subtitle_plaintext).to eq text.title_subtitle.subtitle_plaintext
      end
    end
  end

  specify "a new text can create sections from a list of names" do
    new_text = described_class.new
    new_text.section_names = %w[foo bar]

    expect(new_text.text_sections.size).to eq 2
  end

  context "when created from an api request" do
    let!(:new_text) { FactoryBot.create(:text, title: nil) }

    it "validates its main title" do
      expect(new_text).to be_invalid(:from_api)

      new_text.title = "something"

      expect(new_text).to be_valid(:from_api)
    end
  end

  context "when a section is deleted" do
    let!(:text) { FactoryBot.create(:text) }
    let!(:section_one) { FactoryBot.create(:text_section, text: text) }
    let!(:section_two) { FactoryBot.create(:text_section, text: text) }
    let(:toc) { [{ label: "one", id: section_one.id }, { label: "two", id: section_two.id, children: [{ label: "one_child", id: section_one.id }] }, { label: "three", id: section_one.id }] }

    before do
      text.update! toc: toc
    end

    specify "all linked toc entries are also deleted" do
      section_one.destroy
      text.reload

      expect(text.toc.size).to eq 1
      expect(text.toc.first[:children].empty?).to be true
    end
  end

  context "when dealing with indexing a text whose project is made a draft" do
    let_it_be(:project, refind: true) { FactoryBot.create :project, title: "Testing Project", draft: false }

    let_it_be(:title) { "Testing Text" }

    let_it_be(:text, refind: true) { FactoryBot.create :text, title:, project: }

    it "becomes unsearchable" do
      expect do
        perform_enqueued_jobs do
          project.update! draft: true
        end
      end.to execute_safely
        .and change { project.reload.should_index? }.from(true).to(false)
        .and change { text.reload.should_index? }.from(true).to(false)
        .and change(PgSearch::Document.where(searchable: project), :count).by(-1)
        .and change(PgSearch::Document.where(searchable: text), :count).by(-1)
        .and change { Search::Query.run!(keyword: title, facets: %w[Text]).first&.searchable_model }.from(text).to(nil)
    end
  end

  context "when dealing with indexing a text whose project is taken out of draft status" do
    let_it_be(:project, refind: true) { FactoryBot.create :project, title: "Testing Project", draft: true }

    let_it_be(:title) { "Testing Text" }

    let_it_be(:text, refind: true) { FactoryBot.create :text, title:, project: }

    it "becomes searchable" do
      expect do
        perform_enqueued_jobs do
          project.update! draft: false
        end
      end.to execute_safely
        .and change { project.reload.should_index? }.from(false).to(true)
        .and change { text.reload.should_index? }.from(false).to(true)
        .and change(PgSearch::Document.where(searchable: project), :count).by(1)
        .and change(PgSearch::Document.where(searchable: text), :count).by(1)
        .and change { Search::Query.run!(keyword: title, facets: %w[Text]).first&.searchable_model }.from(nil).to(text)
    end
  end

  it_behaves_like "a model that stores its fingerprint" do
    subject { FactoryBot.create :text }
  end

  describe "its text added event" do
    let(:project) { FactoryBot.create(:project) }
    let(:events) { Event.where(event_type: EventType[:text_added]) }

    it "is created when the text is created in a project" do
      expect do
        perform_enqueued_jobs { FactoryBot.create(:text, project: project) }
      end.to change(events, :count).by(1)
    end

    it "is not recreated when the text is updated after the event was deleted" do
      text = perform_enqueued_jobs { FactoryBot.create(:text, project: project) }
      events.where(subject: text).destroy_all

      expect do
        perform_enqueued_jobs { text.update!(description: "A new description") }
      end.not_to change(events, :count)
    end

    it "is created when the text moves to another project" do
      text = perform_enqueued_jobs { FactoryBot.create(:text, project: project) }
      events.where(subject: text).destroy_all
      other_project = FactoryBot.create(:project)

      expect do
        perform_enqueued_jobs { text.update!(project: other_project) }
      end.to change(events.where(project: other_project), :count).by(1)
    end
  end

  it_behaves_like "a model with formatted attributes"

  it_behaves_like "a collectable"
end
