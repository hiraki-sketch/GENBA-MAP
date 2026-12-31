import Image from "next/image";
import Link from "next/link";

import { cn } from "@/lib/utils";

type AccidentDetailBackLinkProps = {
  tone?: "on-navy" | "on-card";
  className?: string;
};

export function AccidentDetailBackLink({
  tone = "on-navy",
  className,
}: AccidentDetailBackLinkProps) {
  const isOnNavy = tone === "on-navy";

  return (
    <Link
      href="/accidents"
      className={cn(
        "inline-flex items-center gap-2 rounded-[var(--detail-radius)] border px-3 py-2 text-[13px] font-medium leading-5",
        isOnNavy
          ? "border-[var(--detail-nav-border)] bg-[var(--dashboard-header)] text-[var(--dashboard-ink-soft)]"
          : "border-[var(--dashboard-surface-border)] bg-[var(--dashboard-surface)] text-[var(--dashboard-accent-cool)]",
        className
      )}
    >
      <Image
        src={
          isOnNavy
            ? "/icons/accidents/detail-back.svg"
            : "/icons/accidents/detail-back-on-card.svg"
        }
        alt=""
        width={16}
        height={16}
        className="size-4"
        unoptimized
      />
      一覧に戻る
    </Link>
  );
}
