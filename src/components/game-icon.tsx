interface GameIconProps {
  icon: string;
  className?: string;
}

export const GameIcon = ({ icon, className = "size-5" }: GameIconProps) => (
  <img
    src={`/icons/${icon}.webp`}
    alt=""
    draggable={false}
    className={`shrink-0 object-contain ${className}`}
  />
);
