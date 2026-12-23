# frozen_string_literal: true

# A resource is any asset our source document that is associated with a text.
class Resource < ApplicationRecord
  include Authority::Abilities
  include Collectable
  include SerializedAbilitiesFor
  include TrackedCreator
  include Filterable
  include ProjectProperty
  include Attachments
  include ResourceAttachmentValidation
  include ResourceAttributeResets
  include HasFormattedAttributes
  include HasSortTitle
  include Fingerprinted
  include Taggable
  include Sluggable
  include Metadata
  include SearchIndexable
  include HasKeywordSearch

  TYPEAHEAD_ATTRIBUTES = [:title].freeze
  ALLOWED_KINDS = %w(image video audio link pdf document file spreadsheet presentation
                     interactive).freeze
  ALLOWED_SUB_KINDS = %w(external_video h5p).freeze
  IFRAME_ALLOWS_ATTRIBUTES = %w(camera fullscreen).freeze

  has_paper_trail meta: {
    parent_item_id: :project_id,
    parent_item_type: "Project"
  }

  with_metadata %w(
    series_title container_title isbn issn doi original_publisher
    original_publisher_place original_title publisher publisher_place version
    series_number edition issue volume rights rights_territory restrictions rights_holder
    creator credit copyright_status citation_override
  )
  has_sort_title :sort_title_candidate

  belongs_to :project, counter_cache: true
  has_one :thumbnail_fetch_attempt, dependent: :destroy
  has_one :resource_created_event, -> { where event_type: EventType[:resource_added] },
          class_name: "Event",
          as: :subject,
          dependent: :destroy,
          inverse_of: :subject
  has_one :resource_import_row, inverse_of: :resource, dependent: :nullify
  has_many :collection_resources, dependent: :destroy, inverse_of: :resource
  has_many :resource_collections, through: :collection_resources
  has_many :comments, as: :subject, dependent: :destroy, inverse_of: :subject
  has_many :annotations, dependent: :destroy, inverse_of: :resource
  has_many :text_tracks, dependent: :destroy, inverse_of: :resource
  has_many :content_block_references, as: :referencable, dependent: :destroy

  delegate :slug, to: :project, prefix: true

  manifold_has_attached_file :attachment, :resource
  manifold_has_attached_file :high_res, :image, no_styles: true
  manifold_has_attached_file :variant_thumbnail, :image
  manifold_has_attached_file :variant_poster, :image
  manifold_has_attached_file :variant_format_one, :resource, no_styles: true
  manifold_has_attached_file :variant_format_two, :resource, no_styles: true
  manifold_has_attached_file :translation, :resource, no_styles: true
  manifold_has_attached_file :transcript, :resource, no_styles: true

  has_formatted_attributes :title, :caption,
                           include_wrap: false
  has_formatted_attribute :description

  classy_enum_attr :license, class_name: "License", allow_nil: true

  validates :title, presence: true
  validates :kind, inclusion: { in: ALLOWED_KINDS }, presence: true
  validates :sub_kind,
            inclusion: { in: ALLOWED_SUB_KINDS },
            allow_blank: true
  validates :fingerprint,
            uniqueness: { scope: :project,
                          message: "has already been taken. " \
                                   "Verify resource content is unique to project" }
  validate :validate_kind_fields
  validate :validate_interactive_dimensions
  validate :validate_iframe_allows
  validate :validate_h5p_enabled, if: :sub_kind_changed?

  scope :by_project, lambda { |project|
    return all unless project.present?

    where(project: project)
  }
  scope :by_resource_collection, lambda { |collection|
    return all unless collection.present?

    id_from_slug = ResourceCollection.friendly.find(collection)
    id = id_from_slug || collection

    joins(:collection_resources)
      .where(collection_resources: { resource_collection_id: id })
  }
  scope :by_kind, lambda { |kind|
    return all unless kind.present?

    where(kind: kind)
  }
  scope :with_collection_order, lambda { |collection_id|
    id = ResourceCollection.friendly.find(collection_id)
    joins(:collection_resources)
      .where(collection_resources: { resource_collection_id: id })
      .order("collection_resources.position ASC")
  }

  scope :in_default_order, -> { order(sort_title: :asc) }
  scope :in_featured_order, -> { reorder(sort_order: :asc, created_at: :desc) }
  scope :with_order, ->(by = nil) { by.present? ? reorder(by) : in_default_order }

  before_validation :update_kind, :set_fingerprint!
  before_validation :parse_and_set_external_id!, if: :external_video?
  before_update :reset_stale_fields
  after_commit :queue_fetch_thumbnail, on: [:create, :update]
  after_commit :trigger_event_creation, on: [:create]
  after_commit :delete_h5p_activity, on: [:destroy]

  multisearch_parent_name :project

  multisearches! :description_plaintext, secondary_from: :caption

  has_keyword_search! against: %i[title description]

  def effective_license
    license.presence || project&.license
  end

  def multisearch_full_text
    [description_plaintext, caption].compact_blank.join("\n")
  end

  def multisearch_keywords
    [*super, attachment_file_name].compact_blank
  end

  def multisearch_parent_keywords
    [].tap do |a|
      a.concat(resource_collections.map(&:title))
      a << project.try(:title)
    end.compact_blank
  end

  def should_index?
    project.present? && !project.draft? && super
  end

  def fetch_thumbnail?
    return false unless Thumbnail::Fetcher.accepts?(self)

    !variant_thumbnail.present? || previous_changes.key?(:external_id)
  end

  def queue_fetch_thumbnail(force: false)
    return unless force || fetch_thumbnail?

    FetchResourceThumbnail.perform_later(id)
  end

  def validate_kind_fields
    send("validate_#{kind}_fields")
  end

  def reset_stale_fields
    send("reset_non_#{kind}_attributes")
  end

  def update_kind
    sub_kind.presence
    return self.kind = determine_kind unless kind
    return self.kind = kind.downcase if ALLOWED_KINDS.include?(kind.downcase)

    self.kind = determine_kind # fallback
  end

  def force_update_kind
    self.kind = determine_kind
  end

  def sort_title_candidate
    candidate = pending_sort_title.presence || title_plaintext
    candidate.delete "\"", "'"
  end

  # rubocop:disable Metrics/PerceivedComplexity
  # rubocop:disable Metrics/CyclomaticComplexity
  def determine_kind
    ext = attachment_extension
    return :image if attachment_is_image?
    return :pdf if ext == "pdf"
    return :document if %w(doc docx txt).include?(ext)
    return :spreadsheet if %w(xls xlsx).include?(ext)
    return :presentation if %w(ppt pptx).include?(ext)
    return :video if %w(mp4 webm).include?(ext)
    return :video if sub_kind == "external_video"
    return :audio if ["mp3"].include?(ext)
    return :link if !attachment.present? && external_url.present?

    # We return a default because we always want the resource kind to be valid. If it's
    # not valid, we have a problem because it will prevent Paperclip from processing
    # attachments.
    :file
  end
  # rubocop:enable Metrics/PerceivedComplexity
  # rubocop:enable Metrics/CyclomaticComplexity

  # I believe this is here to allow us to pass `Resource` as a scope in our resourceful
  # controllers. See the load_resources_for in the resourceful_methods controller concern.
  # -ZD
  def self.call
    all
  end

  def to_s
    title
  end

  def alt_text
    metadata["alt_text"]
  end

  # rubocop:disable Style/RedundantSelf
  def alt_text=(value)
    self.metadata["alt_text"] = value
  end
  # rubocop:enable Style/RedundantSelf

  def downloadable_kind?
    attachment? && !external_video?
  end

  def downloadable?
    downloadable_kind? && allow_download
  end

  def external_video?
    kind == "video" && sub_kind == "external_video"
  end

  # Whether this resource is an activity in the H5P service, which stores it under
  # this resource's id.
  #
  # @see H5pService
  def h5p?
    kind == "interactive" && sub_kind == "h5p"
  end

  def youtube?
    external_video? && external_type == "youtube"
  end

  def vimeo?
    external_video? && external_type == "vimeo"
  end

  def external_video_service_url
    if youtube?
      URI::HTTPS.build(host: "www.youtube.com", path: "/watch", query: { v: external_id }.to_query).to_s
    elsif vimeo?
      URI.join("https://vimeo.com/", external_id).to_s
    end
  end

  def external_video_packaging_metadata
    return {} unless external_video?

    slice(:sub_kind, :external_id, :external_type, :external_video_service_url)
  end

  # @return [{ Symbol => Object }]
  def packaging_metadata
    simplified = {
      title: title_plaintext,
      description: description_plaintext,
      caption: caption_plaintext,
      tags: tag_list,
    }.compact

    metadata.with_indifferent_access
      .merge(slice(:id, :slug, :kind, :external_url, :created_at, :updated_at))
      .merge(**simplified)
      .merge(external_video_packaging_metadata)
  end

  private

  def parse_and_set_external_id!
    outcome = Resources::ExtractExternalVideoId.run(
      external_id: external_id,
      external_type: external_type
    )

    if outcome.valid?
      self.external_id = outcome.result
    else
      merge_errors! outcome.errors
    end
  end

  def validate_h5p_enabled
    errors.add(:sub_kind, "needs the H5P service, which isn't set up") if h5p? && !H5pService.enabled?
  end

  # Whatever kind it is now, since a resource keeps its activity when it changes
  # to another kind, in case it's changed back.
  def delete_h5p_activity
    DeleteH5pActivityJob.perform_later(id) if H5pService.enabled?
  end

  def trigger_event_creation
    Event.trigger(EventType[:resource_added], self)
  end

  def set_fingerprint!
    return if fingerprint.present?

    self.fingerprint = generate_fingerprint fingerprint_candidates
  end

  def fingerprint_candidates
    candidates = %w(external_url).map { |c| __send__ c }
    candidates << %w(external_type external_id).map { |c| __send__ c }.join
    candidates << %w(title attachment_file_name).map { |c| __send__ c }.join
    candidates
  end

  def allowed_units?(value)
    return true if value.blank?

    value.match(/^\d+(px|rem|vh|vw)*$/)
  end

  def validate_interactive_dimensions
    errors.add(:minimum_width, "must be an integer or use allowed units") unless allowed_units?(minimum_width)

    errors.add(:minimum_height, "must be an integer or use allowed units") unless allowed_units?(minimum_height)
  end

  def validate_iframe_allows
    iframe_allows.each do |attr|
      errors.add(:iframe_allows, "#{attr} is not an allowed iframe attribute") unless IFRAME_ALLOWS_ATTRIBUTES.include?(attr)
    end
  end
end
