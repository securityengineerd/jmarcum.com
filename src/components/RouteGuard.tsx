"use client";

import { usePathname } from "next/navigation";
import { routes } from "@/resources";
import NotFound from "@/app/not-found";

interface RouteGuardProps {
  children: React.ReactNode;
}

// Static-export version: the upstream password protection (API routes + signed
// cookie + proxy) needs a server, so it was removed for Cloudflare Pages. This
// guard only hides pages whose route is disabled in once-ui.config.ts.
function normalize(pathname: string): string {
  return pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
}

function isRouteEnabled(pathname: string | null): boolean {
  if (!pathname) return false;
  const path = normalize(pathname);

  if (path in routes) {
    return routes[path as keyof typeof routes];
  }

  const dynamicRoutes = ["/work", "/blog"] as const;
  for (const route of dynamicRoutes) {
    if (path.startsWith(route) && routes[route]) {
      return true;
    }
  }

  return false;
}

const RouteGuard: React.FC<RouteGuardProps> = ({ children }) => {
  const pathname = usePathname();
  if (!isRouteEnabled(pathname)) {
    return <NotFound />;
  }
  return <>{children}</>;
};

export { RouteGuard };
