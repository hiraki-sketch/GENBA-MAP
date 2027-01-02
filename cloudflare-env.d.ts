interface Hyperdrive {
  connectionString: string;
}

interface PhotosBucket {
  put(
    key: string,
    value: ArrayBuffer | ArrayBufferView | string | Blob | ReadableStream,
    options?: {
      httpMetadata?: {
        contentType?: string;
      };
    }
  ): Promise<unknown>;
  get(key: string): Promise<{
    body: ReadableStream | null;
  } | null>;
  delete(keys: string | string[]): Promise<void>;
}

interface CloudflareEnv {
  HYPERDRIVE: Hyperdrive;
  PHOTOS: PhotosBucket;
}
