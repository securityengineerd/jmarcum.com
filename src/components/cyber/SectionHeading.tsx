import { Reveal } from "./motion";

export function SectionHeading({
  kicker,
  title,
  intro,
  id,
  as = "h2",
  size = "l",
  aside,
}: {
  kicker?: string;
  title: string;
  intro?: React.ReactNode;
  id?: string;
  as?: "h1" | "h2";
  size?: "xl" | "l" | "m";
  aside?: React.ReactNode;
}) {
  const H = as;
  return (
    <Reveal className="cy-section-heading">
      <div>
        {kicker && <p className="section-kicker">{kicker}</p>}
        <H id={id} className={`font-display metal-text cy-h cy-h-${size}`}>
          {title}
        </H>
      </div>
      {intro && <p className="cy-section-intro">{intro}</p>}
      {aside}
    </Reveal>
  );
}
