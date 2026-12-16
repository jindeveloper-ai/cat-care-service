import { Badge } from "../ui/Badge";

interface RemindersHeroSectionProps {
  eyebrow: string;
  title: string;
  description: string;
}

export function RemindersHeroSection({
  eyebrow,
  title,
  description,
}: RemindersHeroSectionProps) {
  return (
    <section className="page-hero" aria-labelledby="reminders-page-heading">
      <Badge tone="green">{eyebrow}</Badge>
      <h1 id="reminders-page-heading">{title}</h1>
      <p>{description}</p>
    </section>
  );
}
