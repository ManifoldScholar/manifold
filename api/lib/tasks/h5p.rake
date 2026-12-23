# frozen_string_literal: true

namespace :manifold do
  namespace :h5p do
    desc "Print a token that can manage content types in the H5P service for 5 minutes"
    task admin_token: :environment do
      abort "Set H5P_URL and H5P_TOKEN_SECRET first." unless H5pService.enabled?

      puts H5pService.admin_token
    end
  end
end
