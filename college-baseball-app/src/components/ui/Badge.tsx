import { cn } from "@/lib/utils/cn";

type BadgeVariant = "default" | "live" | "final" | "scheduled" | "postponed" | "up" | "down" | "same" | "new";

const variants: Record<BadgeVariant, string> = {
  default: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
  live: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  final: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400",
  scheduled: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  postponed: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
  up: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  down: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  same: "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-500",
  new: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
};

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
  className?: string;
  pulse?: boolean;
}

export function Badge({
  variant = "default",
  children,
  className,
  pulse = false,
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold",
        variants[variant],
        pulse && "live-pulse",
        className
      )}
    >
      {pulse && (
        <span className="w-1.5 h-1.5 rounded-full bg-current" />
      )}
      {children}
    </span>
  );
}
