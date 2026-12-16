import { Badge } from "../ui/Badge";

interface LogHeroSectionProps {
  eyebrow: string;
  title: string;
  description: string;
}

export function LogHeroSection({ eyebrow, title, description }: LogHeroSectionProps) {
  return (
    <section className="page-hero" aria-labelledby="log-page-heading">
      <Badge tone="green">{eyebrow}</Badge>
      <h1 id="log-page-heading">{title}</h1>
      <p>{description}</p>
    </section>
  );
}
