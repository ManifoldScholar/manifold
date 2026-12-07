# frozen_string_literal: true

RSpec.describe V1::JournalSerializer do
  let(:object) { FactoryBot.create(:journal, description: "Some **bold** <em>text</em>") }
  let(:hash) { described_class.new(object, params: { full: true }).serializable_hash }

  it "includes a plaintext description for social cards" do
    expect(hash[:data][:attributes][:descriptionPlaintext]).to eq("Some bold text")
  end
end
