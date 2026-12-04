"use client";

import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
} from "react";
import { forwardRef, useState } from "react";
import { ArrowLeft, Eye, EyeOff, Lock, type LucideIcon } from "lucide-react";

export function cn(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

/* ── Brand mark ───────────────────────────────────────────── */

export function BrandMark({
  size = 24,
  onDark = false,
}: {
  size?: number;
  onDark?: boolean;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      {/* Same mark as the public site header */}
      <path
        d="M12 1.7 21.4 18.9H2.6L12 1.7Z"
        className={onDark ? "stroke-white" : "stroke-brand"}
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path d="M12 8.6 16.3 16.3H7.7L12 8.6Z" className="fill-brand" />
    </svg>
  );
}

/* ── Step chrome ──────────────────────────────────────────── */

export function BackLink({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="-ml-2 mb-6 inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-[13.5px] text-faint transition hover:bg-surface hover:text-ink"
    >
      <ArrowLeft className="h-3.75 w-3.75" strokeWidth={2} />
      Back
    </button>
  );
}

/**
 * Page heading for every auth screen, shown above the card.
 * `accent` is the last word, drawn in the orange gradient.
 */
export function StepHeading({
  title,
  accent,
  description,
}: {
  title: string;
  accent?: string;
  description: ReactNode;
}) {
  return (
    <header className="mb-6">
      <h1 className="text-[2.2rem] font-extrabold leading-[1.05] tracking-[-0.04em] text-ink sm:text-[2.5rem]">
        {title}
        {accent && (
          <>
            {" "}
            <span className="bg-linear-to-r from-accent-dark via-ember to-flame bg-clip-text text-transparent">
              {accent}
            </span>
          </>
        )}
      </h1>

      <p className="mt-2 text-base leading-relaxed text-muted">{description}</p>
    </header>
  );
}

/* ── Field parts ──────────────────────────────────────────── */

export function Label({
  htmlFor,
  children,
  optional = false,
}: {
  htmlFor?: string;
  children: ReactNode;
  optional?: boolean;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className="mb-1.5 block text-sm font-bold text-ink"
    >
      {children}
      {optional && <span className="font-normal text-faint"> — optional</span>}
    </label>
  );
}

export function Hint({ children }: { children: ReactNode }) {
  return <p className="mt-1.5 text-[13px] leading-5 text-faint">{children}</p>;
}

export function FieldError({
  id,
  children,
}: {
  id?: string;
  children?: ReactNode;
}) {
  if (!children) return null;

  return (
    <p
      id={id}
      role="alert"
      className="mt-1.5 text-[13px] leading-5 text-danger"
    >
      {children}
    </p>
  );
}

// One field style for every auth form. 16px text stops iPhones
// zooming into the field on focus.
export const inputBase =
  "w-full rounded-2xl border bg-white px-4 text-base text-ink outline-none transition placeholder:text-faint";

export const inputRest =
  "border-line hover:border-line-strong focus:border-brand focus:ring-4 focus:ring-brand/15";

export const inputInvalid =
  "border-danger bg-danger-tint focus:border-danger focus:ring-4 focus:ring-danger/15";

/** Same look as an input, for wrappers such as the +61 phone field. */
export const fieldShell =
  "flex h-12 items-stretch overflow-hidden rounded-2xl border bg-white transition";

export const fieldShellRest =
  "border-line hover:border-line-strong focus-within:border-brand focus-within:ring-4 focus-within:ring-brand/15";

export const fieldShellInvalid =
  "border-danger bg-danger-tint focus-within:ring-4 focus-within:ring-danger/15";

function FieldIcon({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <Icon
      className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-faint"
      aria-hidden="true"
    />
  );
}

interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
  /** Optional icon inside the field, on the left. */
  icon?: LucideIcon;
}

export const TextInput = forwardRef<HTMLInputElement, TextInputProps>(
  function TextInput({ invalid = false, icon, className, ...props }, ref) {
    const input = (
      <input
        ref={ref}
        aria-invalid={invalid || undefined}
        className={cn(
          inputBase,
          "h-12",
          icon && "pl-11",
          invalid ? inputInvalid : inputRest,
          className,
        )}
        {...props}
      />
    );

    if (!icon) return input;

    return (
      <div className="relative">
        <FieldIcon icon={icon} />
        {input}
      </div>
    );
  },
);

/** Password field with a lock icon and a show/hide button. */
export function PasswordInput({
  invalid = false,
  className,
  ...props
}: Omit<TextInputProps, "type" | "icon">) {
  const [show, setShow] = useState(false);

  return (
    <div className="relative">
      <FieldIcon icon={Lock} />
      <input
        type={show ? "text" : "password"}
        aria-invalid={invalid || undefined}
        className={cn(
          inputBase,
          "h-12 pl-11 pr-13",
          invalid ? inputInvalid : inputRest,
          className,
        )}
        {...props}
      />
      <button
        type="button"
        onClick={() => setShow((current) => !current)}
        className="absolute right-1 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-xl text-muted transition hover:bg-mist hover:text-ink"
        aria-label={show ? "Hide password" : "Show password"}
      >
        {show ? (
          <EyeOff className="h-5 w-5" strokeWidth={1.8} />
        ) : (
          <Eye className="h-5 w-5" strokeWidth={1.8} />
        )}
      </button>
    </div>
  );
}

/* ── Buttons ──────────────────────────────────────────────── */

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "quiet";
  loading?: boolean;
  fullWidth?: boolean;
};

export function Button({
  variant = "primary",
  loading = false,
  fullWidth = false,
  className,
  children,
  disabled,
  ...props
}: ButtonProps) {
  const styles = {
    primary:
      "bg-brand text-white shadow-[0_8px_20px_-10px_rgba(47,111,237,0.7)] hover:bg-brand-dark active:scale-[0.995]",
    secondary: "border border-line bg-white text-ink hover:border-brand",
    quiet: "text-faint hover:text-ink",
  }[variant];

  return (
    <button
      data-primary={variant === "primary" || undefined}
      disabled={disabled || loading}
      className={cn(
        "inline-flex h-12 items-center justify-center gap-2 rounded-2xl px-6 text-base font-bold transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-55 motion-reduce:transform-none",
        fullWidth && "w-full",
        styles,
        className,
      )}
      {...props}
    >
      {loading && (
        <span
          aria-hidden="true"
          className="h-3.75 w-3.75 shrink-0 animate-spin rounded-full border-[1.8px] border-current/35 border-t-current"
        />
      )}

      {children}
    </button>
  );
}

/* ── Avatar ───────────────────────────────────────────────── */

export function initialsOf(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export function Avatar({
  name,
  tone = "brand",
  size = 34,
}: {
  name: string;
  tone?: "brand" | "jade" | "ink";
  size?: number;
}) {
  const tones = {
    brand: "bg-brand-tint text-brand",
    jade: "bg-jade-tint text-jade",
    ink: "bg-ink/[0.07] text-muted",
  }[tone];

  return (
    <span
      style={{ width: size, height: size, fontSize: size * 0.36 }}
      className={cn(
        "grid shrink-0 place-items-center rounded-full font-semibold",
        tones,
      )}
    >
      {initialsOf(name) || "?"}
    </span>
  );
}
