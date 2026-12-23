#!/bin/sh
# Downloads the H5P player and editor client files, pinned by commit.
# Keep these in step with scripts/install.sh in the matching release of
# https://github.com/Lumieducation/H5P-Nodejs-library.
set -e
cd "$(dirname "$0")/.."
mkdir -p assets

fetch() {
  [ -d "assets/$1" ] && return 0
  mkdir -p "assets/$1.tmp"
  curl -fsSL -o "assets/$1.tgz" "https://github.com/h5p/$2/archive/$3.tar.gz"
  tar xzf "assets/$1.tgz" --strip-components=1 -C "assets/$1.tmp"
  mv "assets/$1.tmp" "assets/$1"
  rm "assets/$1.tgz"
}

fetch core h5p-php-library 2aeb0b83fa603e331381b3a6b8bf42c3773ba140
fetch editor h5p-editor-php-library ab2daa18bd61b19e7f8729e22eec88f3b637a868
