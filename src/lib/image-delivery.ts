const VERCEL_BLOB_HOST_SUFFIX = ".public.blob.vercel-storage.com";

/** Blob assets are already served by Vercel's CDN, so bypass Next Image transforms. */
export function shouldBypassImageOptimization(src: string): boolean {
  if (src.startsWith("data:") || src.startsWith("blob:")) return true;

  try {
    const hostname = new URL(src).hostname;
    return (
      hostname === "public.blob.vercel-storage.com" ||
      hostname.endsWith(VERCEL_BLOB_HOST_SUFFIX)
    );
  } catch {
    return false;
  }
}
