# frozen_string_literal: true

RSpec.describe "H5P Activities API", type: :request do
  include_context "with the H5P service"

  let(:project) { FactoryBot.create(:project) }
  let(:resource) { FactoryBot.create(:resource, :h5p, project: project) }
  let(:id) { resource.id }

  def status_for(headers = anonymous_headers)
    get api_v1_h5p_activity_path(id), headers: headers
    response.status
  end

  it "says that an activity in a public project may be seen" do
    expect(status_for).to eq 200
    expect(response.body).to be_blank
  end

  it "hides an activity in a draft project, even from an admin" do
    project.update!(draft: true)

    expect(status_for).to eq 404
    expect(status_for(admin_headers)).to eq 404
  end

  it "hides an activity in a project with restricted access" do
    project.update!(restricted_access: true)

    expect(status_for).to eq 404
  end

  it "hides an activity when the whole site has restricted access" do
    resource
    settings = Settings.instance
    settings.general.restricted_access = true
    settings.save!

    expect(status_for).to eq 404
  end

  it "hides an activity in a deleted project" do
    resource
    project.soft_delete!

    expect(status_for).to eq 404
  end

  it "hides resources that aren't activities" do
    resource.update!(sub_kind: nil, external_url: "https://example.test")

    expect(status_for).to eq 404
  end

  context "when nothing has the id" do
    let(:id) { SecureRandom.uuid }

    it("is missing") { expect(status_for).to eq 404 }
  end

  context "when the id is a slug" do
    let(:id) { resource.slug }

    it("is missing") { expect(status_for).to eq 404 }
  end
end
