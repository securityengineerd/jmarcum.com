import type { CSSProperties, HTMLAttributes } from "react";
import { iconLibrary, type IconName } from "@/resources/icons";

export type IconSize = "xs" | "s" | "m" | "l" | "xl";

type IconProps = {
  name: IconName | (string & {});
  size?: IconSize;
  className?: string;
  style?: CSSProperties;
} & Omit<HTMLAttributes<HTMLSpanElement>, "children">;

/** Renders a named icon from the site's react-icons library. */
export function Icon({
  name,
  size = "m",
  className,
  style,
  "aria-hidden": ariaHidden,
  "aria-label": ariaLabel,
  ...rest
}: IconProps) {
  const IconComponent = iconLibrary[name as IconName];
  if (!IconComponent) {
    if (process.env.NODE_ENV !== "production") {
      console.warn(`Icon "${name}" does not exist in the library.`);
    }
    return null;
  }

  const hidden =
    ariaHidden === true || ariaHidden === "true" || (ariaHidden !== false && !ariaLabel);

  return (
    <span
      className={["cy-icon", `cy-icon-${size}`, className].filter(Boolean).join(" ")}
      aria-hidden={hidden ? true : undefined}
      aria-label={hidden ? undefined : ariaLabel}
      style={style}
      {...rest}
    >
      <IconComponent aria-hidden focusable="false" />
    </span>
  );
}
