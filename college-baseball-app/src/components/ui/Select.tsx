import { cn } from "@/lib/utils/cn";

interface SelectProps {
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  className?: string;
  placeholder?: string;
}

export function Select({
  value,
  onChange,
  options,
  className,
  placeholder,
}: SelectProps) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={cn(
        "px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700",
        "rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500",
        "dark:text-white appearance-none cursor-pointer",
        className
      )}
    >
      {placeholder && (
        <option value="" disabled>
          {placeholder}
        </option>
      )}
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}
