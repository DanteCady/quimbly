import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

type BrandLogoProps = {
  className?: string;
  iconClassName?: string;
  showWordmark?: boolean;
  href?: string;
  size?: "sm" | "md" | "lg" | "xl";
  stacked?: boolean;
};

const sizes = {
  sm: { icon: 40, word: "text-lg" },
  md: { icon: 48, word: "text-xl" },
  lg: { icon: 64, word: "text-2xl" },
  xl: { icon: 80, word: "text-3xl" },
};

export function BrandLogo({
  className,
  iconClassName,
  showWordmark = true,
  href = "/",
  size = "md",
  stacked = false,
}: BrandLogoProps) {
  const s = sizes[size];
  const content = (
    <>
      <Image
        src="/quimbly-icon.png"
        alt=""
        width={s.icon}
        height={s.icon}
        className={cn("shrink-0 drop-shadow-sm drop-shadow-q-purple/20", iconClassName)}
        priority
      />
      {showWordmark && (
        <span
          className={cn(
            "font-display font-semibold tracking-tight gradient-text",
            s.word
          )}
        >
          Quimbly
        </span>
      )}
    </>
  );

  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center gap-3",
        stacked && "flex-col gap-4 text-center",
        className
      )}
      aria-label="Quimbly home"
    >
      {content}
    </Link>
  );
}
