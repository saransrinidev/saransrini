import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "saransriniv_dashboard";
const SESSION_SECONDS = 60 * 60 * 24 * 7;

function getPassword() {
  return process.env.DASHBOARD_PASSWORD;
}

function getSigningKey() {
  return process.env.DASHBOARD_SECRET || getPassword();
}

function sign(value: string, key: string) {
  return createHmac("sha256", key).update(value).digest("hex");
}

function safeEqual(left: string, right: string) {
  const leftHash = createHmac("sha256", "dashboard-comparison").update(left).digest();
  const rightHash = createHmac("sha256", "dashboard-comparison").update(right).digest();
  return timingSafeEqual(leftHash, rightHash);
}

export function dashboardIsConfigured() {
  return Boolean(getPassword() && getPassword()!.length >= 12 && getSigningKey());
}

export function verifyDashboardPassword(candidate: string) {
  const password = getPassword();
  return Boolean(password && dashboardIsConfigured() && safeEqual(candidate, password));
}

export function createDashboardSession() {
  const key = getSigningKey();
  if (!key) throw new Error("Dashboard signing key is not configured");
  const expiresAt = String(Date.now() + SESSION_SECONDS * 1000);
  return `${expiresAt}.${sign(expiresAt, key)}`;
}

export async function hasDashboardSession() {
  const key = getSigningKey();
  if (!key || !dashboardIsConfigured()) return false;

  const value = (await cookies()).get(COOKIE_NAME)?.value;
  if (!value) return false;

  const [expiresAt, signature, ...rest] = value.split(".");
  if (!expiresAt || !signature || rest.length || !/^\d+$/.test(expiresAt)) return false;
  if (Number(expiresAt) <= Date.now()) return false;
  return safeEqual(signature, sign(expiresAt, key));
}

export const dashboardCookie = {
  name: COOKIE_NAME,
  maxAge: SESSION_SECONDS,
};
