import { ButtonHTMLAttributes } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { active?: boolean };

export function MapControlButton({ active = false, className = "", ...props }: Props) {
  return <button {...props} className={`map-control-button${active ? " active" : ""}${className ? ` ${className}` : ""}`} />;
}
