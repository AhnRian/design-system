import type { ComponentPropsWithRef } from "react";
import { cx } from "../internal/cx";

export type GlassCardProps = ComponentPropsWithRef<"div"> & {
  as?: "div" | "section" | "article" | "aside" | "li";
  padding?: "none" | "sm" | "md" | "lg";
};

export function GlassCard({ as: Comp = "div", padding = "md", className, ...rest }: GlassCardProps) {
  // 모든 허용 태그가 같은 속성을 받으므로 JSX 타입만 "div"로 좁힌다 (ref 타입 불일치 회피, 런타임 영향 없음).
  const Tag = Comp as "div";
  return <Tag {...(rest as ComponentPropsWithRef<"div">)} className={cx("ds-glass", `ds-glass--pad-${padding}`, className)} />;
}
