# frozen_string_literal: true

class NotificationMailer < ApplicationMailer
  before_action :hide_valediction

  def digest(user, frequency, digest_events)
    notify user do
      @frequency = frequency
      @projects, @annotations_and_comments =
        digest_events.values_at :projects, :annotations_and_comments
      mail(to: @user.email, subject: t(".#{frequency}.subject"))
    end
  end

  def flag_notification(user, resource, message)
    notify user do
      @resource = resource.decorate
      @kind = resource.model_name.i18n_key
      @message = message
      mail(to: @user.email, subject: t(".#{@kind}.subject"))
    end
  end

  def comment_notification(user, comment)
    notify user do
      @comment = comment.decorate
      mail(to: @user.email, subject: default_i18n_subject(title: @comment.title))
    end
  end

  def annotation_notification(user, annotation)
    notify user do
      @annotation = annotation.decorate
      mail(to: @user.email, subject: default_i18n_subject(title: @annotation.text_title))
    end
  end

  def reply_notification(user, comment)
    notify user do
      @comment = comment.decorate
      @replier = @comment.creator&.full_name || t("notification_mailer.deleted_user")
      mail(to: @user.email, subject: default_i18n_subject(title: @comment.title))
    end
  end

  def reading_group_join_notification(user, reading_group_membership)
    notify user do
      @reading_group_membership = reading_group_membership.decorate
      mail(to: @user.email, subject: default_i18n_subject(group: @reading_group_membership.reading_group_name))
    end
  end

  private

  def notify(user, &)
    @user = user
    @unsubscribe_token = UnsubscribeToken.generate user

    in_language_of(user, &)
  end
end
