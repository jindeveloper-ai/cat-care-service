import { Icon } from "./Icon";

interface ChipProps {
  label: string;
  active?: boolean;
  tone?: "neutral" | "brand";
  onClick: () => void;
  onRemove?: () => void;
  removeLabel?: string;
}

export function Chip({
  label,
  active = false,
  tone = "neutral",
  onClick,
  onRemove,
  removeLabel,
}: ChipProps) {
  const classes = [
    "chip",
    active ? "chip--active" : "",
    tone === "brand" && !active ? "chip--brand" : "",
    onRemove ? "chip--removable" : "",
  ]
    .filter(Boolean)
    .join(" ");

  if (onRemove) {
    return (
      <span className={classes}>
        <button type="button" className="chip__label" onClick={onClick}>
          {label}
        </button>
        <button
          type="button"
          className="chip__remove"
          aria-label={removeLabel ?? `${label} 삭제`}
          onClick={onRemove}
        >
          <Icon name="x" size={16} />
        </button>
      </span>
    );
  }

  return (
    <button
      type="button"
      className={classes}
      aria-pressed={active || undefined}
      onClick={onClick}
    >
      {label}
    </button>
  );
}
