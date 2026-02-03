import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function Logo({ className, size = "md" }: LogoProps) {
  const sizes = {
    sm: "h-6",
    md: "h-8",
    lg: "h-10",
  };

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className={cn(
        "relative flex items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary-glow",
        sizes[size],
        size === "sm" ? "w-6" : size === "md" ? "w-8" : "w-10"
      )}>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className={cn(
            "text-primary-foreground",
            size === "sm" ? "w-3.5 h-3.5" : size === "md" ? "w-5 h-5" : "w-6 h-6"
          )}
        >
          <path
            d="M12 3C7.5 3 4 6.5 4 11c0 2.5 1.2 4.8 3 6.2V21l3-2 2 1 2-1 3 2v-3.8c1.8-1.4 3-3.7 3-6.2 0-4.5-3.5-8-8-8z"
            fill="currentColor"
            opacity="0.9"
          />
          <circle cx="9" cy="10" r="1.5" fill="hsl(var(--primary))" />
          <circle cx="15" cy="10" r="1.5" fill="hsl(var(--primary))" />
          <path
            d="M9 14c0 0 1.5 2 3 2s3-2 3-2"
            stroke="hsl(var(--primary))"
            strokeWidth="1.5"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
      </div>
      <span className={cn(
        "font-display font-semibold tracking-tight",
        size === "sm" ? "text-lg" : size === "md" ? "text-xl" : "text-2xl"
      )}>
        VoxLibre
      </span>
    </div>
  );
}
