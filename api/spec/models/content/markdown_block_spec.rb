# frozen_string_literal: true

require "rails_helper"

RSpec.describe Content::MarkdownBlock do
  let(:markdown_block) { FactoryBot.create(:markdown_block) }

  it "has a valid factory" do
    expect(FactoryBot.build(:markdown_block)).to be_valid
  end

  it "is configurable" do
    expect(markdown_block).to be_configurable
  end

  it "is invalid if style is blank" do
    expect(FactoryBot.build(:markdown_block, style: "")).not_to be_valid
  end

  it "is invalid if style is not \"shaded\" or \"normal\"" do
    expect(FactoryBot.build(:markdown_block, style: "camo")).not_to be_valid
  end

  it "has the correct available attributes" do
    expect(markdown_block.available_attributes).to contain_exactly(:style, :body, :admin_title)
  end

  it "does not need an admin title" do
    expect(FactoryBot.build(:markdown_block, admin_title: nil)).to be_valid
  end

  it "limits the admin title to 100 characters" do
    expect(FactoryBot.build(:markdown_block, admin_title: "a" * 100)).to be_valid
    expect(FactoryBot.build(:markdown_block, admin_title: "a" * 101)).not_to be_valid
  end

  describe "#renderable?" do
    context "when :style and :body are present" do
      it "is true" do
        expect(FactoryBot.build(:markdown_block)).to be_renderable
      end
    end

    context "when :style or :body are not present" do
      it "is false" do
        expect(FactoryBot.build(:markdown_block, style: "")).not_to be_renderable
      end
    end
  end

  it_behaves_like "a model with formatted attributes"
end
