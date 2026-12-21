# frozen_string_literal: true

class AccountMailer < ApplicationMailer
  def email_confirmation(user)
    in_language_of(user) do
      @email_confirmation_url = @api_routes.email_confirmation_url_for(user)
      @user = user
      mail(to: @user.email)
    end
  end

  def reset_password(user, account_link_token: nil)
    in_language_of(user) do
      @user = user
      @account_link_token = account_link_token
      mail(to: @user.email)
    end
  end

  def password_change_notification(user)
    in_language_of(user) do
      @user = user
      mail(to: @user.email)
    end
  end

  def welcome(user, created_by_admin: false)
    in_language_of(user) do
      @email_confirmation_url = @api_routes.email_confirmation_url_for(user)
      @user = user
      @created_by_admin = created_by_admin
      mail(to: @user.email)
    end
  end
end
