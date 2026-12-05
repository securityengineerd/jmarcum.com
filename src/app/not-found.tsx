import { PillButton } from "@/components/cyber";

export default function NotFound() {
  return (
    <section
      className="cy-page"
      style={{ alignItems: "center", textAlign: "center", padding: "6rem 0 10rem", gap: "1.5rem" }}
    >
      <p className="section-kicker">Error 404</p>
      <h1 className="font-display metal-text cy-h cy-h-xl">Page not found</h1>
      <p style={{ color: "var(--cy-muted)" }}>The page you are looking for does not exist.</p>
      <div className="cy-actions" style={{ justifyContent: "center" }}>
        <PillButton href="/">Back home</PillButton>
        <PillButton href="/work" variant="ghost">
          View projects
        </PillButton>
      </div>
    </section>
  );
}
