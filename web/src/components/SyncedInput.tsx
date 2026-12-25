"use client";
import { useEffect, useRef } from "react";

type Props = Omit<React.ComponentProps<"input">, "value" | "onChange"> & {
  value: string; onValue: (value: string) => void;
};

/** Mengikuti nilai dari URL tanpa mengganggu saat pengguna sedang mengetik. */
export function SyncedInput({ value, onValue, ...rest }: Props) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const input = ref.current;
    if (input && document.activeElement !== input) input.value = value;
  }, [value]);
  return <input {...rest} ref={ref} defaultValue={value} onChange={(e) => onValue(e.target.value)} />;
}
