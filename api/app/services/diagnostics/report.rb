# frozen_string_literal: true

module Diagnostics
  # Collects facts about this Manifold instance that maintainers commonly need
  # when an admin reports a bug.
  #
  # Every check is read-only. Secret values are never included: credentials are
  # reported only as configured or not configured.
  #
  # Each section is built independently, so a check that raises turns into an
  # `error` item rather than breaking the whole report.
  #
  # TODO: Section and item labels and values are English strings. Localize them
  # with the client page (see client/src/backend/containers/settings/Diagnostics).
  class Report
    STATUSES = %w[ok info warning error].freeze

    STALE_QUEUE_THRESHOLD = 15.minutes

    COMMAND_TIMEOUT = 3.seconds

    VERSION_PATTERN = /\d+(?:\.\d+)+(?:-\d+)?/

    SECTIONS = %i[manifold database_and_storage background_jobs ingestion_tools integrations].freeze

    # @return [Array<Hash>]
    def sections
      SECTIONS.map { |key| build_section(key) }
    end

    # @return [Hash]
    def as_json(*)
      { sections: }
    end

    private

    def build_section(key)
      { key: key.to_s, label: key.to_s.humanize, items: section_items(key) }
    end

    def section_items(key)
      send(:"#{key}_items")
    rescue StandardError => e
      [item("Error", "#{e.class}: #{e.message}", :error)]
    end

    def item(label, value, status = :info)
      { label:, value: value.to_s, status: status.to_s }
    end

    def manifold_items
      [
        item("Instance URL", Rails.configuration.manifold.url),
        item("Version", Settings.manifold_version),
        item("Default locale", I18n.default_locale)
      ]
    end

    # Database and storage checks run separately, so one failing doesn't hide the other.
    def database_and_storage_items
      section_items(:database) + section_items(:storage)
    end

    def database_items
      connection = ActiveRecord::Base.connection
      pending = ActiveRecord::Base.connection_pool.migration_context.needs_migration?

      [
        item("PostgreSQL version", connection.select_value("SHOW server_version")),
        item("Pending migrations", pending ? "Yes" : "None", pending ? :warning : :ok)
      ]
    end

    def background_jobs_items
      workers = GoodJob::Process.active.count
      queued = GoodJob::Job.queued
      oldest = queued.minimum(:created_at)
      errored = GoodJob::DiscreteExecution.where.not(error: nil).where(created_at: 24.hours.ago..).count

      [
        item("Active workers", workers, workers.positive? ? :ok : :warning),
        item("Queued jobs", queued.count),
        oldest_queued_item(oldest),
        item("Jobs errored in the last 24 hours", errored, errored.positive? ? :warning : :ok)
      ]
    end

    def oldest_queued_item(oldest)
      return item("Oldest queued job", "Queue is empty", :ok) if oldest.nil?

      age = Time.current - oldest
      status = age > STALE_QUEUE_THRESHOLD ? :warning : :ok

      item("Oldest queued job", "#{ActiveSupport::Duration.build(age.round).inspect} ago", status)
    end

    def storage_items
      [
        item("Storage backend", storage_backend_label(Storage::Factory.primary_store)),
        item("Mirror store", Storage::Factory.mirror_store_enabled? ? "Enabled" : "Disabled")
      ]
    end

    def storage_backend_label(store)
      return "S3" if store.s3?
      return "Google Cloud Storage" if store.gcs?

      "File system"
    end

    def ingestion_tools_items
      [
        tool_item("pandoc", "pandoc", version_flag: "--version"),
        file_item("mammoth", Rails.configuration.manifold.mammoth_path.to_s),
        file_item("epubcheck", EpubCheck::JAR_PATH.to_s),
        tool_item("Java (for epubcheck)", "java"),
        tool_item("ImageMagick", "convert", version_flag: "-version")
      ]
    end

    def tool_item(label, command, version_flag: nil)
      path = executable_path(command)

      return item(label, "Not installed", :warning) if path.nil?

      version = command_version(command, version_flag) if version_flag

      item(label, ["Installed", version && "version #{version}"].compact.join(", "), :ok)
    end

    def file_item(label, path)
      present = path.present? && File.exist?(path)

      item(label, present ? "Installed" : "Not installed", present ? :ok : :warning)
    end

    # The first version-like number on the first line of output, such as
    # "2.17.1.1" from pandoc or "6.9.11-60" from ImageMagick.
    def command_version(command, flag)
      output = Timeout.timeout(COMMAND_TIMEOUT) do
        Terrapin::CommandLine.new(command, flag, swallow_stderr: true).run
      end

      output.lines.first.to_s[VERSION_PATTERN]
    rescue StandardError
      nil
    end

    def executable_path(command)
      ENV.fetch("PATH", "").split(File::PATH_SEPARATOR).each do |dir|
        candidate = File.join(dir, command)

        return candidate if File.file?(candidate) && File.executable?(candidate)
      end

      nil
    end

    def integrations_items
      email = Settings.instance.email
      smtp_configured = email.smtp_settings_address.present?
      providers = AuthConfig.providers.map(&:display_name)

      [
        item("Email delivery method", email.delivery_method.to_s.upcase),
        item("SMTP server", smtp_configured ? "Address set" : "No address set", smtp_configured ? :ok : :warning),
        item("SSO providers", providers.presence&.to_sentence || "None"),
        item("LTI", Settings.instance.lti.enabled ? "Enabled" : "Disabled")
      ]
    end
  end
end
