# frozen_string_literal: true

class CreateTextSectionDrafts < ActiveRecord::Migration[7.0]
  def change
    create_table :text_section_drafts, id: :uuid do |t|
      t.references :text_section, null: false, type: :uuid, foreign_key: { on_delete: :cascade }, index: false
      t.references :creator, null: false, type: :uuid, foreign_key: { to_table: :users, on_delete: :cascade }
      t.text :body, null: false
      t.string :base_body_hash

      t.timestamps null: false, default: -> { "CURRENT_TIMESTAMP" }

      t.index %i[text_section_id creator_id], unique: true
    end
  end
end
