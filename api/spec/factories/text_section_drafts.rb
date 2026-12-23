# frozen_string_literal: true

FactoryBot.define do
  factory :text_section_draft do
    text_section
    creator factory: :user
    body { "<p>#{Faker::Lorem.sentence}</p>" }
  end
end
