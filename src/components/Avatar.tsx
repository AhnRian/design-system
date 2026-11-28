import { useEffect, useRef, useState, type ComponentPropsWithRef } from "react";
import { cx } from "../internal/cx";
import { safeUrl } from "../internal/safe-url";

export type AvatarProps = Omit<ComponentPropsWithRef<"span">, "children"> & {
  name: string;
  src?: string;
  size?: "sm" | "md" | "lg";
};

export function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => Array.from(word)[0] ?? "")
    .join("")
    .toUpperCase();
}

function colorSlot(name: string): number {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.codePointAt(0)!) >>> 0;
  return (h % 4) + 1;
}

export function Avatar({ name, src, size = "md", className, ...rest }: AvatarProps) {
  const url = safeUrl(src);
  const [failedUrl, setFailedUrl] = useState<string | undefined>();
  const imgRef = useRef<HTMLImageElement>(null);
  // SSR 후 하이드레이션 전에 이미 실패한 이미지는 onError가 다시 오지 않으므로 직접 확인한다.
  useEffect(() => {
    const img = imgRef.current;
    if (url !== undefined && img && img.complete && img.naturalWidth === 0) setFailedUrl(url);
  }, [url]);
  const showImage = url !== undefined && failedUrl !== url;
  const classes = cx("ds-avatar", `ds-avatar--${size}`, `ds-avatar--c${colorSlot(name)}`, className);

  if (showImage) {
    return (
      <span {...rest} className={classes}>
        <img ref={imgRef} src={url} alt={name} onError={() => setFailedUrl(url)} />
      </span>
    );
  }
  const initials = getInitials(name);
  if (initials === "") {
    return (
      <span {...rest} className={classes}>
        <span aria-hidden="true" />
      </span>
    );
  }
  return (
    <span {...rest} className={classes} role="img" aria-label={name}>
      <span aria-hidden="true">{initials}</span>
    </span>
  );
}
