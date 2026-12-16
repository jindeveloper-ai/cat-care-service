import { Badge } from "../ui/Badge";

interface ReportHeroSectionProps {
  eyebrow: string;
  title: string;
  description: string;
}

export function ReportHeroSection({
  eyebrow,
  title,
  description,
}: ReportHeroSectionProps) {
  return (
    <section className="page-hero" aria-labelledby="report-page-heading">
      <Badge tone="green">{eyebrow}</Badge>
      <h1 id="report-page-heading">{title}</h1>
      <p>{description}</p>
    </section>
  );
}
