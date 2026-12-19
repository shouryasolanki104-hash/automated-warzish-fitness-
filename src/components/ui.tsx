import { cn } from "@/lib/utils";

/** Brand mark + wordmark. The real gym logo can be dropped in at /public/logo.png later. */
export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-black shadow-glow-sm">
        <span className="font-display text-base font-bold tracking-tight">W</span>
        <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-black bg-white" />
      </span>
      {!compact && (
        <span className="leading-tight">
          <span className="block font-display text-base font-bold tracking-tight text-white">WARZISH</span>
          <span className="block text-[10px] font-medium uppercase tracking-[0.22em] text-white/50">
            Fitness Club
          </span>
        </span>
      )}
    </span>
  );
}

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "outline" | "ghost" | "danger";
  loading?: boolean;
};

export function Button({
  variant = "primary",
  loading = false,
  className,
  children,
  disabled,
  ...props
}: ButtonProps) {
  const base =
    variant === "primary"
      ? "btn-primary"
      : variant === "outline"
        ? "btn-outline"
        : variant === "danger"
          ? "btn-danger"
          : "btn-ghost";
  return (
    <button className={cn(base, className)} disabled={disabled || loading} {...props}>
      {loading && (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      )}
      {children}
    </button>
  );
}

export function Card({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("glass p-5", className)} {...props}>
      {children}
    </div>
  );
}

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: "success" | "danger" | "warning" | "neutral" | "accent";
  className?: string;
}) {
  const tones: Record<string, string> = {
    success: "border-emerald-400/25 bg-emerald-400/10 text-emerald-300",
    danger: "border-red-400/25 bg-red-400/10 text-red-300",
    warning: "border-amber-400/25 bg-amber-400/10 text-amber-300",
    accent: "border-accent/30 bg-accent/10 text-accent",
    neutral: "border-white/10 bg-white/[0.05] text-white/70",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide",
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("skeleton rounded-xl", className)} />;
}

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-block h-5 w-5 animate-spin rounded-full border-2 border-accent border-t-transparent",
        className
      )}
    />
  );
}
