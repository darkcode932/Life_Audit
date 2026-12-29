import { describe, expect, it } from "vitest";
import nextConfig from "../next.config";

describe("next.config security headers", () => {
  it("exports strict privacy and security headers for all routes", async () => {
    const rules = await nextConfig.headers?.();
    expect(rules).toBeDefined();
    const rootRule = rules?.find((r) => r.source === "/:path*");
    expect(rootRule).toBeDefined();
    const map = Object.fromEntries(rootRule!.headers.map((h) => [h.key, h.value]));

    expect(map["Content-Security-Policy"]).toContain("default-src 'self'");
    expect(map["Content-Security-Policy"]).toContain("connect-src 'self'");
    expect(map["Content-Security-Policy"]).toContain("frame-ancestors 'none'");
    expect(map["Content-Security-Policy"]).toContain("object-src 'none'");
    expect(map["X-Content-Type-Options"]).toBe("nosniff");
    expect(map["X-Frame-Options"]).toBe("DENY");
    expect(map["Referrer-Policy"]).toBe("no-referrer");
    expect(map["Permissions-Policy"]).toContain("camera=()");
    expect(map["Strict-Transport-Security"]).toContain("max-age=63072000");
  });
});
