# frozen_string_literal: true

class TestMailer < ApplicationMailer
  def test(user)
    in_language_of(user) do
      @user = user
      message = mail(to: @user.email)
      message.raise_delivery_errors = true
      message
    end
  end
end
