import { cookies } from "next/headers";
import { dashboardCookie } from "@/lib/dashboard-auth";

export async function POST() {
  (await cookies()).set(dashboardCookie.name, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 0,
  });

  return Response.json({ authenticated: false });
}
