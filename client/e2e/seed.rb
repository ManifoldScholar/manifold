# frozen_string_literal: true

# Creates what the browser tests use; see client/bin/e2e. Safe to run again.

PASSWORD = "password123"

def find_or_create_user(email, first_name, role: nil)
  user = User.find_or_initialize_by(email: email)
  if user.new_record?
    user.update!(first_name: first_name, last_name: "Tester",
                 password: PASSWORD, password_confirmation: PASSWORD)
  end
  user.add_role(role) if role
  user
end

admin = find_or_create_user("admin@example.test", "Ada", role: :admin)
find_or_create_user("reader@example.test", "Rae")

project = Project.find_or_initialize_by(slug: "moby-dick")
project.update!(title: "Moby-Dick", draft: false, creator: admin)

Content::TextsBlock.create!(project: project) unless project.content_blocks.exists?

# Let the annotation test start from an unannotated text
project.texts.flat_map(&:annotations).each(&:destroy!)

# And the editor tests without text left over from a run that failed
TextSectionDraft.where(text_section: project.text_sections).delete_all

unless project.texts.exists?
  text = Text.new(project: project, creator: admin, published: true)
  text.titles.build(value: "The Whale", kind: "main")
  text.save!

  sections = {
    "Loomings" => "Call me Ishmael. Some years ago I went to sea.",
    "The Carpet-Bag" => "I stuffed a shirt or two into my old carpet-bag."
  }
  sections.each.with_index(1) do |(name, body), position|
    words = { node_type: "text", content: body, node_uuid: "text-#{position}", text_digest: "digest-#{position}" }
    paragraph = { node_type: "element", tag: "p", node_uuid: "p-#{position}", children: [words] }
    root = { node_type: "element", tag: "div", node_uuid: "root-#{position}", children: [paragraph] }
    text.text_sections.create!(name: name, kind: "section", position: position,
                               source_identifier: "section-#{position}",
                               body: "<p>#{body}</p>", body_json: root.deep_stringify_keys)
  end
end
