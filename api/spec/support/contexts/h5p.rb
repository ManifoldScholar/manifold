# frozen_string_literal: true

RSpec.shared_context "with the H5P service" do
  let(:h5p_secret) { "an-h5p-secret-that-is-only-for-tests" }

  before do
    allow(Rails.application.config.manifold).to receive(:h5p).and_return(
      Hashie::Mash.new(url: "https://h5p.example.test/", server_url: "http://h5p:13130", token_secret: h5p_secret)
    )
  end

  def h5p_claims(url)
    token = Rack::Utils.parse_query(URI(url).query).fetch("t")

    JWT.decode(token, h5p_secret, true, algorithms: ["HS256"], aud: "manifold-h5p", verify_aud: true).first
  end
end
