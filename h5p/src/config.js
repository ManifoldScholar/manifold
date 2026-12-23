const required = (env, name) => {
  if (!env[name]) throw new Error(`${name} must be set.`);
  return env[name];
};

export function loadConfig(env = process.env) {
  const secret = required(env, "H5P_TOKEN_SECRET");
  if (secret.length < 32)
    throw new Error("H5P_TOKEN_SECRET must be at least 32 characters.");

  return {
    port: Number(env.PORT ?? 13130),
    databaseUrl: required(env, "DATABASE_URL"),
    secret,
    // The only origin allowed to frame the editor and to talk to it.
    manifoldOrigin: new URL(required(env, "H5P_MANIFOLD_ORIGIN")).origin,
    // Answers 200 when the public may see an activity. `:id` is replaced.
    // Without it, activities are only visible to people holding a token.
    viewCheckUrl: env.H5P_VIEW_CHECK_URL || null,
    hubEnabled: env.H5P_HUB_ENABLED === "true",
    bucket: required(env, "H5P_BUCKET"),
    s3: {
      region: env.S3_REGION || "us-east-1",
      endpoint: env.S3_ENDPOINT || undefined,
      forcePathStyle: Boolean(env.S3_ENDPOINT),
      credentials: env.S3_ACCESS_KEY_ID
        ? {
            accessKeyId: env.S3_ACCESS_KEY_ID,
            secretAccessKey: env.S3_SECRET_ACCESS_KEY
          }
        : undefined
    }
  };
}
