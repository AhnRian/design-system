const ALLOWED = /^(?:https?:|blob:|data:image\/(?:png|jpeg|gif|webp|avif)[;,])/i;
// "//host", "/\host"는 프로토콜 상대 URL(다른 호스트)이므로 막는다.
const RELATIVE = /^(?:\/(?![/\\])|\.\/|\.\.\/)/;

/** 허용 목록에 있는 URL만 돌려준다. javascript:, data:image/svg+xml 등은 undefined. */
export function safeUrl(url: string | undefined): string | undefined {
  if (url == null) return undefined;
  const trimmed = url.trim();
  if (trimmed === "") return undefined;
  if (RELATIVE.test(trimmed) || ALLOWED.test(trimmed)) return trimmed;
  return undefined;
}
