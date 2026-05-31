import Image from "next/image";
import Link from "next/link";
import {
  brand,
  brandLogoSizes,
  type BrandLogoSize,
} from "@/lib/brand";
import { cn } from "@/lib/utils";

type BrandLogoProps = {
  size?: BrandLogoSize;
  showWordmark?: boolean;
  stacked?: boolean;
  linked?: boolean;
  href?: string;
  className?: string;
  iconClassName?: string;
};

export function BrandLogo({
  size = "header",
  showWordmark = false,
  stacked = false,
  linked = true,
  href = brand.homeHref,
  className,
  iconClassName,
}: BrandLogoProps) {
  const config = brandLogoSizes[size];
  const px = config.px;

  const image = (
    <Image
      src={brand.markSrc}
      alt=""
      width={px}
      height={px}
      className={cn(config.imageClass, iconClassName)}
      priority={size === "header" || size === "auth"}
      loading={size === "header" || size === "auth" ? undefined : "lazy"}
    />
  );

  const body = (
    <>
      {image}
      {showWordmark && (
        <span className={cn("gradient-text font-display", config.wordClass)}>
          {brand.name}
        </span>
      )}
    </>
  );

  const layoutClass = cn(
    "inline-flex shrink-0 items-center gap-2.5 leading-none",
    stacked && "flex-col gap-3 text-center",
    className
  );

  if (!linked) {
    return <span className={layoutClass}>{body}</span>;
  }

  return (
    <Link
      href={href}
      className={cn(layoutClass, "transition-opacity hover:opacity-95")}
      aria-label={`${brand.name} home`}
    >
      {body}
    </Link>
  );
}
