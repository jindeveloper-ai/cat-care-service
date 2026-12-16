import type { HTMLAttributes } from "react";

export type IconName =
  | "search"
  | "menu"
  | "x"
  | "chevronDown"
  | "cat"
  | "alert"
  | "lock"
  | "refresh"
  | "arrowRight"
  | "flame"
  | "trendingDown"
  | "logout"
  | "edit"
  | "delete"
  | "add"
  | "check"
  | "photoCamera"
  | "notifications"
  | "restaurant"
  | "scale"
  | "medication"
  | "barChart"
  | "home"
  | "editNote";

interface IconProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  name: IconName;
  size?: 16 | 20 | 24;
  filled?: boolean;
}

const GLYPHS: Record<IconName, string> = {
  search: "search",
  menu: "menu",
  x: "close",
  chevronDown: "keyboard_arrow_down",
  cat: "pets",
  alert: "warning",
  lock: "lock",
  refresh: "refresh",
  arrowRight: "arrow_forward",
  flame: "local_fire_department",
  trendingDown: "trending_down",
  logout: "logout",
  edit: "edit",
  delete: "delete",
  add: "add",
  check: "check_circle",
  photoCamera: "photo_camera",
  notifications: "notifications",
  restaurant: "restaurant",
  scale: "monitor_weight",
  medication: "medication",
  barChart: "monitoring",
  home: "home",
  editNote: "edit_note",
};

export function Icon({
  name,
  size = 20,
  filled = false,
  className,
  style,
  ...rest
}: IconProps) {
  return (
    <span
      aria-hidden="true"
      className={[
        "material-symbols-rounded",
        "material-icon",
        filled ? "material-icon--filled" : "",
        className ?? "",
      ]
        .filter(Boolean)
        .join(" ")}
      style={{ fontSize: size, width: size, height: size, ...style }}
      {...rest}
    >
      {GLYPHS[name]}
    </span>
  );
}
