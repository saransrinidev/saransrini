import { cookies } from "next/headers";
import { createDashboardSession, dashboardCookie, dashboardIsConfigured, hasDashboardSession, verifyDashboardPassword } from "@/lib/dashboard-auth";

export async function GET() {
  return Response.json({ authenticated: await hasDashboardSession(), configured: dashboardIsConfigured() }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  if (!dashboardIsConfigured()) {
    return Response.json({ error: "The dashboard password is not configured on the server. Set DASHBOARD_PASSWORD in .env.local and restart the server." }, { status: 503 });
  }

  let body: { password?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Enter your dashboard password." }, { status: 400 });
  }

  if (typeof body.password !== "string" || !verifyDashboardPassword(body.password)) {
    return Response.json({ error: "That password did not match." }, { status: 401 });
  }

  (await cookies()).set(dashboardCookie.name, createDashboardSession(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: dashboardCookie.maxAge,
  });

  return Response.json({ authenticated: true });
}
