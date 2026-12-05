import { PageTransition } from "@/components/cyber/motion";

// Re-mounted by Next.js on every navigation, so each route change gets a
// short fade/slide-in. See PageTransition for the first-load behaviour.
export default function Template({ children }: { children: React.ReactNode }) {
  return <PageTransition>{children}</PageTransition>;
}
