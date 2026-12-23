# frozen_string_literal: true

# Talks to the optional H5P service, which lives in `h5p/`. That service stores
# and shows H5P activities. Manifold decides who may edit and see them.
#
# An activity's id is the id of its {Resource}. That way nobody can claim another
# resource's activity: the id isn't an attribute that API clients can set.
#
# @see Resource#h5p?
class H5pService
  AUDIENCE = "manifold-h5p"
  ALGORITHM = "HS256"

  # A save after an edit token expires is refused, so it lasts a working day.
  EDIT_TTL = 12.hours
  VIEW_TTL = 4.hours
  ADMIN_TTL = 5.minutes

  class DeletionFailed < StandardError; end

  class << self
    def enabled?
      config.url.present? && config.token_secret.present?
    end

    # @return [String, nil] the service's address, for browsers
    def url
      config.url.to_s.chomp("/") if enabled?
    end

    # @param [Resource] resource
    # @param [User] user someone who may update the resource
    # @return [String] the address of the editor, for an iframe
    def edit_url(resource, user)
      # Content types are code that runs for every reader. H5P packages can
      # contain them, so only admins' uploads may install any.
      token = encode(user, scope: "edit", cid: resource.id, ttl: EDIT_TTL, libraries: user.admin?)

      "#{url}/edit/#{resource.id}?t=#{token}"
    end

    # @param [Resource] resource
    # @param [User, AnonymousUser, nil] user
    # @return [String, nil] the address of the activity, for an iframe. It only
    #   works for a limited time if the public can't see the activity.
    def embed_url(resource, user = nil)
      return unless enabled? && resource.h5p?
      return public_url(resource) if publicly_visible?(resource)
      return unless user.kind_of?(User) && resource.fully_readable_by?(user)

      "#{public_url(resource)}?t=#{encode(user, scope: 'view', cid: resource.id, ttl: VIEW_TTL)}"
    end

    # @param [Resource, nil] resource
    def publicly_visible?(resource)
      return false unless enabled? && resource&.h5p?
      return false if resource.project.blank? || resource.project.soft_deleted?

      resource.fully_readable_by?(AnonymousUser.new)
    end

    # @param [String] id
    # @return [void]
    def delete_activity(id)
      token = encode(nil, scope: "admin", ttl: ADMIN_TTL)

      response = Faraday.delete("#{server_url}/activities/#{id}") do |request|
        request.headers["Authorization"] = "Bearer #{token}"
        request.options.timeout = 30
      end

      # It's missing if nothing was ever saved in it.
      return if response.success? || response.status == 404

      raise DeletionFailed, "H5P service answered #{response.status} for activity #{id}"
    end

    # @return [String] a token that can manage content types and every activity
    def admin_token
      encode(nil, scope: "admin", ttl: ADMIN_TTL)
    end

    private

    def config
      Rails.application.config.manifold.h5p
    end

    def server_url
      config.server_url.presence&.chomp("/") || url
    end

    def public_url(resource)
      "#{url}/embed/#{resource.id}"
    end

    # @param [User, nil] user nil for Manifold itself
    def encode(user, scope:, ttl:, **claims)
      payload = {
        aud: AUDIENCE,
        sub: user&.id || "manifold",
        name: user&.full_name || "Manifold",
        exp: ttl.from_now.to_i,
        scope: scope,
        **claims
      }

      JWT.encode(payload, config.token_secret, ALGORITHM)
    end
  end
end
