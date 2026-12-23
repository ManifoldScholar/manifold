#!/bin/sh
set -e

BUCKET="${UPLOAD_BUCKET:-manifold-storage}"

# Each bucket takes several volumes, and the default limit of 8 is too low for two.
weed server -s3 -dir=/data -volume.max=100 -s3.config=/etc/seaweedfs/s3.json -s3.allowedOrigins=* &
server_pid=$!

# weed shell exits 0 once it connects, so this retries until the master is up and
# runs once; an existing bucket on restart is a no-op rather than a failure.
until echo "s3.bucket.create -name ${BUCKET}" | weed shell >/dev/null 2>&1; do
  sleep 1
done

# Private: only the manifold-storage bucket allows anonymous reads. See s3.json.
echo "s3.bucket.create -name ${H5P_BUCKET:-manifold-h5p}" | weed shell >/dev/null 2>&1 || true

wait "$server_pid"
