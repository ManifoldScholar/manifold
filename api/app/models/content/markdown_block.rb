# frozen_string_literal: true

module Content
  class MarkdownBlock < ::ContentBlock
    config.required_render_attributes = %i{style body}.freeze

    include ::HasFormattedAttributes

    has_configured_attributes style: [:string, { default: "normal" }],
                              body: :string,
                              admin_title: :string

    has_formatted_attribute :body, renderer_options: {
      filter_html: false,
      no_images: false,
      no_links: false,
      no_styles: false,
      hard_wrap: false
    }

    validates :style, presence: true, inclusion: { in: %w(shaded normal) }

    # Tells blocks apart in the backend. It isn't named `title` because the
    # client shows readers the title of any block that has one.
    validates :admin_title, length: { maximum: 100 }
  end
end
