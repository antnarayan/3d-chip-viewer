// Loading text for the model download.
// No percentage: when a server gzips the file (GitHub Pages does), the browser's
// `total` is the compressed size while `loaded` counts decompressed bytes, so
// loaded/total runs far past 100%. Bytes received is always true.
export function progressText(loaded) {
  return `Loading model… ${(loaded / 1e6).toFixed(1)} MB`;
}
