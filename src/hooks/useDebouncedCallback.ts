import { useEffect, useRef } from "react";

export function useDebouncedCallback<Args extends unknown[]>(
  callback: (...args: Args) => void,
  delay = 300,
) {
  const timer = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (...args: Args) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => callback(...args), delay);
  };
}
