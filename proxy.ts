// proxy.ts
import { NextRequest, NextResponse } from "next/server";
import { SLUGS } from "@/lib/slugs";

const REVERSE = Object.fromEntries(
  Object.entries(SLUGS).map(([real, slug]) => [slug, real])
);

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  for (const [slug, real] of Object.entries(REVERSE)) {
    if (pathname === slug || pathname.startsWith(slug + "/")) {
      const rewritten = req.nextUrl.clone();

      // if real path has [id], replace slug with real path using fake id "1"
      // actual id comes from ?d= query param
      if (real.includes("[id]")) {
        rewritten.pathname = real.replace("[id]", "1");
      } else {
        rewritten.pathname = pathname.replace(slug, real);
      }

      return NextResponse.rewrite(rewritten);
    }
  }

  return NextResponse.next();
}

export const config = { matcher: ["/((?!_next|favicon.ico|api).*)"] };