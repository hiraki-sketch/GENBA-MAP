interface Hyperdrive {
  connectionString: string;
}

interface CloudflareEnv {
  HYPERDRIVE: Hyperdrive;
}
