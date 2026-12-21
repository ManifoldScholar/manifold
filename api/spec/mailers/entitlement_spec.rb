# frozen_string_literal: true

RSpec.describe EntitlementMailer, type: :mailer do
  describe "created" do
    let!(:user) { FactoryBot.create :user }
    let!(:entitlement) { FactoryBot.create :entitlement, :global_subscriber, target: user }

    let(:mail) { described_class.created user, entitlement }

    it "renders the headers" do
      expect(mail.subject).to match(/access granted/i)
      expect(mail.to).to eq([user.email])
    end

    it "renders the body" do
      expect(mail.body.encoded).to match(/granted access/i)
    end

    context "when the entitlement expires" do
      before { entitlement.expires_on = Date.new(2030, 1, 5) }

      it "includes the expiration date" do
        expect(mail.body.encoded).to include "This will expire on January 5, 2030"
      end
    end
  end

  describe "pending" do
    let!(:pending_entitlement) { FactoryBot.create :pending_entitlement }
    let(:mail) { described_class.pending pending_entitlement }

    it "renders the headers" do
      expect(mail.subject).to match(/pending/)
      expect(mail.to).to eq([pending_entitlement.email])
    end

    it "renders the body" do
      expect(mail.body.encoded).to match(/granted pending access/i)
    end
  end
end
