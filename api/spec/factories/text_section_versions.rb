# frozen_string_literal: true

FactoryBot.define do
  factory :text_section_version do
    text_section
    body { "<p>#{Faker::Lorem.sentence}</p>" }
  end
end
