const ALLOWED = /^(?:https?:|blob:|data:image\/(?:png|jpeg|gif|webp|avif)[;,])/i;
const RELATIVE = /^(?:\/|\.\/|\.\.\/)/;

/** 허용 목록에 있는 URL만 돌려준다. javascript:, data:image/svg+xml 등은 undefined. */
export function safeUrl(url: string | undefined): string | undefined {
  if (url == null) return undefined;
  const trimmed = url.trim();
  if (trimmed === "") return undefined;
  if (RELATIVE.test(trimmed) || ALLOWED.test(trimmed)) return trimmed;
  return undefined;
}
