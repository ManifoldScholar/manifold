# frozen_string_literal: true

class EntitlementMailer < ApplicationMailer
  # @param [User] user
  # @param [Entitlement] entitlement
  def created(user, entitlement)
    in_language_of(user) do
      @user = user
      @entitlement = entitlement

      describe_subject_of entitlement

      mail to: @user.email, subject: default_i18n_subject(subject: @subject_title)
    end
  end

  # @param [PendingEntitlement] pending_entitlement
  def pending(pending_entitlement)
    @pending_entitlement = pending_entitlement

    describe_subject_of pending_entitlement

    @identifier = pending_entitlement.first_name.presence || pending_entitlement.email

    mail to: pending_entitlement.email, subject: default_i18n_subject(installation: @installation_name)
  end

  private

  # @param [Entitlement, PendingEntitlement] entitlement
  def describe_subject_of(entitlement)
    @subject_title = ManifoldApi::Container["entitlements.get_subject_title"].(entitlement).value!

    @subject_description = ManifoldApi::Container["entitlements.describe_subject"].(entitlement).value!
  end
end
