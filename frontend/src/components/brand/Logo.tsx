import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

type LogoProps = {
  className?: string;
  width?: number;
  height?: number;
  priority?: boolean;
  /** null = sem link (só imagem) */
  href?: string | null;
};

/** Logo oficial (PNG com fundo transparente) — /public/brand/plannify-logo.png */
export function Logo({
  className,
  width = 180,
  height = 54,
  priority = false,
  href = "/",
}: LogoProps) {
  const img = (
    <Image
      src="/brand/plannify-logo.png"
      alt="Plannify"
      width={width}
      height={height}
      className={cn("h-auto max-h-10 w-auto max-w-[200px] object-contain object-left md:max-h-12", className)}
      priority={priority}
    />
  );
  if (href === null) {
    return <span className="inline-flex">{img}</span>;
  }
  return (
    <Link href={href} className="inline-flex shrink-0 items-center">
      {img}
    </Link>
  );
}

/** Barra lateral — use dentro de um `<Link>` para evitar `<a>` aninhado. */
export function LogoCompact({ className }: { className?: string }) {
  return <Logo width={148} height={44} className={className} priority href={null} />;
}
