"use client";

import type { ComponentProps } from "react";
import { Input } from "@/components/ui/input";
import { onlyDecimal, onlyDigits, onlyPhone } from "@/lib/numeric-input";

type Kind = "integer" | "decimal" | "phone";

type Props = Omit<ComponentProps<typeof Input>, "type" | "value" | "onChange" | "inputMode" | "pattern"> & {
  /** integer: digits; decimal: digits and a point (money); phone: digits, spaces, ( ) - and a leading + */
  kind: Kind;
  value: string;
  onValueChange: (value: string) => void;
  /** Decimals allowed for `kind="decimal"` (default 2). */
  decimals?: number;
};

/**
 * A text field for numbers. A letter typed or pasted never appears (the browser's own number input
 * lets "e", "+" and "-" through and ignores pasted letters silently). The server checks again.
 */
export function NumericInput({ kind, value, onValueChange, decimals = 2, maxLength, ...props }: Props) {
  const clean = (raw: string) =>
    kind === "integer" ? onlyDigits(raw, maxLength) : kind === "decimal" ? onlyDecimal(raw, decimals) : onlyPhone(raw, maxLength ?? 20);

  return (
    <Input
      {...props}
      type={kind === "phone" ? "tel" : "text"}
      inputMode={kind === "integer" ? "numeric" : kind === "decimal" ? "decimal" : "tel"}
      pattern={kind === "integer" ? "[0-9]*" : kind === "decimal" ? "[0-9]*[.]?[0-9]*" : "[0-9+()\\-\\s]*"}
      autoComplete={kind === "phone" ? "tel" : props.autoComplete}
      maxLength={maxLength}
      value={value}
      onChange={(event) => onValueChange(clean(event.target.value))}
    />
  );
}
