# frozen_string_literal: true

module Entitlements
  class GetSubjectTitle
    include Dry::Monads[:result]

    # @param [Entitleable, Entitlement, PendingEntitlement] subject
    # @return [String]
    def call(subject)
      return call(subject.subject) if Entitlements::Subjects::Subjectable.(subject)

      Entitlements::Subjects::Matcher.(subject) do |m|
        m.journal do |journal|
          Success I18n.t("entitlement_mailer.subject_title.journal", title: journal.title)
        end

        m.project do |project|
          Success I18n.t("entitlement_mailer.subject_title.project", title: project.title)
        end

        m.project_collection do |project_collection|
          Success I18n.t("entitlement_mailer.subject_title.project_collection", title: project_collection.title)
        end

        m.subscription do
          Success I18n.t("entitlement_mailer.subject_title.subscription")
        end

        m.unknown do |subj|
          # :nocov:
          Failure[:unknown_subject, subj]
          # :nocov:
        end
      end
    end
  end
end
