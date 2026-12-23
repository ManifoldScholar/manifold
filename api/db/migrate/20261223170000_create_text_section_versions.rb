# frozen_string_literal: true

class CreateTextSectionVersions < ActiveRecord::Migration[7.0]
  def change
    create_table :text_section_versions, id: :uuid do |t|
      t.references :text_section, null: false, type: :uuid, foreign_key: { on_delete: :cascade }, index: false
      t.references :creator, type: :uuid, foreign_key: { to_table: :users, on_delete: :nullify }
      t.string :kind, null: false, default: "saved"
      t.text :body, null: false
      t.integer :word_count, null: false, default: 0

      t.timestamps null: false, default: -> { "CURRENT_TIMESTAMP" }

      t.index %i[text_section_id kind created_at], name: "index_text_section_versions_newest"
    end
  end
end
