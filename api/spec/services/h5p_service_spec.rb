# frozen_string_literal: true

RSpec.describe H5pService do
  include_context "with the H5P service"

  let(:project) { FactoryBot.create(:project) }
  let(:resource) { FactoryBot.create(:resource, :h5p, project: project) }
  let(:public_url) { "https://h5p.example.test/embed/#{resource.id}" }

  describe ".embed_url" do
    it "is a plain address for a public activity, whoever asks" do
      expect(described_class.embed_url(resource)).to eq public_url
      expect(described_class.embed_url(resource, FactoryBot.create(:user, :admin))).to eq public_url
    end

    it "is nothing for other resources" do
      expect(described_class.embed_url(FactoryBot.create(:resource))).to be_nil
    end

    context "with a draft project" do
      let(:project) { FactoryBot.create(:project, draft: true) }

      it "is nothing for the public and for readers" do
        expect(described_class.embed_url(resource)).to be_nil
        expect(described_class.embed_url(resource, AnonymousUser.new)).to be_nil
        expect(described_class.embed_url(resource, FactoryBot.create(:user))).to be_nil
      end

      it "carries a token that can only view, for people who can see drafts" do
        url = described_class.embed_url(resource, FactoryBot.create(:user, :editor))

        expect(url).to start_with "#{public_url}?t="
        expect(h5p_claims(url)).to include("scope" => "view", "cid" => resource.id)
        expect(h5p_claims(url)).not_to have_key "libraries"
      end
    end
  end

  describe ".delete_activity" do
    let(:address) { "http://h5p:13130/activities/#{resource.id}" }

    it "sends an admin token to the service's internal address" do
      request = stub_request(:delete, address).with do |r|
        h5p_claims("?t=#{r.headers['Authorization'].delete_prefix('Bearer ')}")["scope"] == "admin"
      end.to_return(status: 204)
      described_class.delete_activity(resource.id)

      expect(request).to have_been_requested
    end

    it "accepts that there may be no activity" do
      stub_request(:delete, address).to_return(status: 404)

      expect { described_class.delete_activity(resource.id) }.not_to raise_error
    end

    it "raises when the service fails, so that the job tries again" do
      stub_request(:delete, address).to_return(status: 500)

      expect { described_class.delete_activity(resource.id) }.to raise_error(H5pService::DeletionFailed)
    end
  end

  describe Resource do
    it "stays an H5P resource when it's updated" do
      resource.update!(title: "Changed", external_id: "someone-elses", external_url: "https://example.test")

      expect(resource.reload).to have_attributes(sub_kind: "h5p", external_id: nil, external_url: nil)
      expect(resource).to be_h5p
    end

    it "queues the deletion of its activity" do
      id = resource.id

      expect { resource.destroy! }.to have_enqueued_job(DeleteH5pActivityJob).with(id)
    end

    it "queues it for each resource of a deleted project" do
      id = resource.id

      expect { project.reload.destroy! }.to have_enqueued_job(DeleteH5pActivityJob).with(id)
    end

    context "when the service isn't set up" do
      before { allow(H5pService).to receive(:enabled?).and_return(false) }

      it "can't be an H5P resource" do
        new_resource = FactoryBot.build(:resource, :h5p, project: project)

        expect(new_resource).not_to be_valid
        expect(new_resource.errors[:sub_kind]).to be_present
      end

      it "doesn't queue anything" do
        other = FactoryBot.create(:resource, project: project)

        expect { other.destroy! }.not_to have_enqueued_job(DeleteH5pActivityJob)
      end
    end
  end
end
