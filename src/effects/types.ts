import type { ComponentPropsWithRef } from "react";

/** 효과의 바깥 div에 HTML 속성·ref를 그대로 전달한다. aria-hidden은 항상 "true"로 고정된다. */
export type EffectProps = Omit<ComponentPropsWithRef<"div">, "children"> & { count?: number; seed?: number };
