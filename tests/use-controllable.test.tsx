import { act, renderHook } from "@testing-library/react";
import { useControllableState } from "../src/internal/use-controllable";

test("uncontrolled: updates internal value and calls onChange", () => {
  const onChange = vi.fn();
  const { result } = renderHook(() => useControllableState({ defaultValue: 1, onChange }));
  act(() => result.current[1](2));
  expect(result.current[0]).toBe(2);
  expect(onChange).toHaveBeenCalledWith(2);
});

test("controlled: value comes from props, onChange still called", () => {
  const onChange = vi.fn();
  const { result, rerender } = renderHook(({ v }) => useControllableState({ value: v, defaultValue: 0, onChange }), {
    initialProps: { v: 5 },
  });
  act(() => result.current[1](6));
  expect(result.current[0]).toBe(5);
  expect(onChange).toHaveBeenCalledWith(6);
  rerender({ v: 6 });
  expect(result.current[0]).toBe(6);
});
