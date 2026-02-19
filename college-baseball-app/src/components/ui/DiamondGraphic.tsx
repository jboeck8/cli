import { cn } from "@/lib/utils/cn";

interface DiamondGraphicProps {
  onFirst?: boolean;
  onSecond?: boolean;
  onThird?: boolean;
  className?: string;
}

/**
 * Baseball diamond showing base runners
 */
export function DiamondGraphic({
  onFirst = false,
  onSecond = false,
  onThird = false,
  className,
}: DiamondGraphicProps) {
  return (
    <svg
      viewBox="0 0 60 60"
      className={cn("w-10 h-10", className)}
      aria-label={`Runners: ${[
        onFirst && "1st",
        onSecond && "2nd",
        onThird && "3rd",
      ]
        .filter(Boolean)
        .join(", ") || "none"}`}
    >
      {/* Second Base */}
      <rect
        x="23"
        y="5"
        width="14"
        height="14"
        rx="1"
        transform="rotate(45 30 12)"
        className={onSecond ? "base-occupied" : "base-empty"}
      />
      {/* Third Base */}
      <rect
        x="5"
        y="23"
        width="14"
        height="14"
        rx="1"
        transform="rotate(45 12 30)"
        className={onThird ? "base-occupied" : "base-empty"}
      />
      {/* First Base */}
      <rect
        x="41"
        y="23"
        width="14"
        height="14"
        rx="1"
        transform="rotate(45 48 30)"
        className={onFirst ? "base-occupied" : "base-empty"}
      />
    </svg>
  );
}
