import { S3, DeleteObjectsCommand } from "@aws-sdk/client-s3";

const mapKey = (object, field, fn) =>
  object?.[field] === undefined
    ? object
    : { ...object, [field]: fn(object[field]) };

/**
 * An S3 client confined to one prefix of the bucket. Lumi's storage classes
 * have no prefix option, so this lets content, libraries and temporary files
 * share a bucket.
 */
export function prefixedS3(config, prefix) {
  const s3 = new S3(config);
  const add = key => prefix + key;
  const strip = key => (key.startsWith(prefix) ? key.slice(prefix.length) : key);

  s3.middlewareStack.add(
    next => async args => {
      let input = mapKey(args.input, "Key", add);
      if ("Bucket" in input && !("Key" in input) && !input.Delete)
        input = { ...input, Prefix: add(input.Prefix ?? "") };
      if (input.Delete)
        input = {
          ...input,
          Delete: {
            ...input.Delete,
            Objects: input.Delete.Objects.map(o => mapKey(o, "Key", add))
          }
        };
      // Buckets with ACLs disabled can reject requests that carry one.
      if ("ACL" in input) {
        const { ACL, ...rest } = input;
        input = rest;
      }

      const result = await next({ ...args, input });
      if (result.output?.Contents)
        result.output.Contents = result.output.Contents.map(o =>
          mapKey(o, "Key", strip)
        );
      return result;
    },
    { step: "initialize", name: "h5pPrefix" }
  );
  return s3;
}

/** Deletes every object under a prefix. Throws unless all of them are gone. */
export async function deletePrefix(s3, bucket, prefix) {
  let token;
  do {
    const page = await s3.listObjectsV2({
      Bucket: bucket,
      Prefix: prefix,
      ContinuationToken: token
    });
    const objects = (page.Contents ?? []).map(({ Key }) => ({ Key }));
    if (objects.length > 0) {
      const { Errors } = await s3.send(
        new DeleteObjectsCommand({
          Bucket: bucket,
          Delete: { Objects: objects, Quiet: true }
        })
      );
      if (Errors?.length)
        throw new Error(`S3 refused to delete ${Errors.length} object(s).`);
    }
    token = page.IsTruncated ? page.NextContinuationToken : undefined;
  } while (token);
}
