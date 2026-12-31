import { cn } from "@/lib/utils";

type PageCanvasProps = {
  children: React.ReactNode;
  tone?: "default" | "dashboard";
  width?: "constrained" | "full";
};

export function PageCanvas({
  children,
  tone = "default",
  width = "constrained",
}: PageCanvasProps) {
  return (
    <div
      className={cn(
        "flex flex-1 flex-col overflow-auto",
        tone === "dashboard"
          ? "bg-[var(--dashboard-bg)]"
          : "bg-background"
      )}
    >
      <div
        className={cn(
          "mx-auto flex w-full flex-col",
          width === "full"
            ? "min-h-full flex-1 p-6"
            : tone === "dashboard"
              ? "max-w-[1109px] px-8 py-6"
              : "max-w-[1080px] px-10 py-12"
        )}
      >
        {children}
      </div>
    </div>
  );
}
