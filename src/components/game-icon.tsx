interface GameIconProps {
  icon: string;
  label?: string;
  className?: string;
}

export const GameIcon = ({
  icon,
  label = "",
  className = "size-5",
}: GameIconProps) => (
  <img
    src={`/icons/${icon}.webp`}
    alt={label}
    title={label}
    draggable={false}
    className={`shrink-0 object-contain ${className}`}
  />
);
