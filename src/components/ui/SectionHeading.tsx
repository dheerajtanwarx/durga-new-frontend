import { cn } from "@/lib/utils";
import { Reveal } from "./Reveal";

interface SectionHeadingProps {
  eyebrow?: string;
  title: React.ReactNode;
  align?: "left" | "center";
  tone?: "charcoal" | "ivory";
  className?: string;
}

/** Compact editorial section header: gold eyebrow + expressive serif title. */
export function SectionHeading({
  eyebrow,
  title,
  align = "left",
  tone = "charcoal",
  className,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3",
        align === "center" && "items-center text-center",
        className,
      )}
    >
      {eyebrow && (
        <Reveal>
          <span className={cn("eyebrow", align === "center" && "eyebrow-center")}>{eyebrow}</span>
        </Reveal>
      )}
      <Reveal delay={0.05}>
        <h2
          className={cn(
            "display text-[2rem] sm:text-[2.5rem] lg:text-[2.9rem]",
            tone === "ivory" ? "text-ivory" : "text-charcoal",
          )}
        >
          {title}
        </h2>
      </Reveal>
    </div>
  );
}
