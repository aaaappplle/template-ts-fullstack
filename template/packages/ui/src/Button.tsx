import type { ButtonHTMLAttributes } from "react";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary";
}

export function Button({ variant = "primary", type = "button", ...props }: ButtonProps) {
  return <button {...props} type={type} className="ui-button" data-variant={variant} />;
}
