import { Icon } from "./Icon";

export type AvatarSize = "sm" | "md" | "lg";

interface CatAvatarProps {
  src?: string | null;
  alt: string;
  size?: AvatarSize;
  className?: string;
}

const ICON_SIZE: Record<AvatarSize, 16 | 20 | 24> = {
  sm: 20,
  md: 24,
  lg: 24,
};

export function CatAvatar({ src, alt, size = "md", className = "" }: CatAvatarProps) {
  return (
    <span className={`avatar avatar--${size}${className ? ` ${className}` : ""}`}>
      {src ? (
        <img src={src} alt={alt} className="avatar__img" />
      ) : (
        <Icon name="cat" size={ICON_SIZE[size]} />
      )}
    </span>
  );
}
