import { cn } from "@/lib/utils";
import {
  EXCHANGE_RETURN_POLICY_SECTIONS,
} from "@/lib/exchange-return-policy";

interface ExchangeReturnPolicyContentProps {
  variant?: "page" | "dialog";
  className?: string;
}

export function ExchangeReturnPolicyContent({
  variant = "page",
  className,
}: ExchangeReturnPolicyContentProps) {
  const headingClass =
    variant === "page"
      ? "font-headline-sm text-headline-sm text-primary"
      : "text-sm font-semibold tracking-wide text-foreground uppercase";

  const bodyClass =
    variant === "page"
      ? "font-body-md text-body-md text-on-surface-variant"
      : "text-sm leading-relaxed text-muted";

  const listClass =
    variant === "page"
      ? "mt-space-sm list-disc space-y-space-xs pl-5 font-body-md text-body-md leading-relaxed text-on-surface"
      : "mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-on-surface";

  return (
    <div className={cn("space-y-space-lg", variant === "dialog" && "space-y-5", className)}>
      {EXCHANGE_RETURN_POLICY_SECTIONS.map((section) => {
        const Heading = variant === "page" ? "h2" : "h3";
        return (
        <section key={section.heading}>
          <Heading className={headingClass}>{section.heading}</Heading>
          {"intro" in section && section.intro ? (
            <p className={cn(bodyClass, "mt-space-sm")}>{section.intro}</p>
          ) : null}
          <ul className={listClass}>
            {section.bullets.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          {"note" in section && section.note ? (
            <p className={cn(bodyClass, "mt-space-sm")}>{section.note}</p>
          ) : null}
        </section>
        );
      })}
    </div>
  );
}