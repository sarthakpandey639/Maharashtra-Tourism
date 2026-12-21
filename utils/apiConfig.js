const API_ROOT = (
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "http://localhost/vizitorz-api/api"
).replace(/\/+$/, "");

export { API_ROOT };

export const API_ORIGIN = API_ROOT.replace(/\/api$/, "");


export function resolveBackendAsset(path) {
  if (path?.startsWith("/vizitorz-api/")) {
    return `${API_ORIGIN}${path}`;
  }
  return path;
}
