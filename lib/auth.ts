import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import type { RowDataPacket } from "mysql2";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "./db";

// Accesso al pannello con un solo codice: il suo hash scrypt sta nella tabella settings,
// la sessione è un cookie firmato con SESSION_SECRET che scade dopo 30 giorni.

const COOKIE = "rv_admin";
const MAX_AGE = 60 * 60 * 24 * 30;

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("SESSION_SECRET mancante o troppo corto (minimo 32 caratteri) nel file .env");
  return s;
}

const sign = (value: string) => createHmac("sha256", secret()).update(value).digest("hex");

function safeEqual(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function hashCode(code: string) {
  const salt = randomBytes(16).toString("hex");
  return `scrypt$${salt}$${scryptSync(code, salt, 64).toString("hex")}`;
}

function verifyCode(code: string, stored: string) {
  const [algo, salt, hash] = stored.split("$");
  if (algo !== "scrypt" || !salt || !hash) return false;
  return safeEqual(scryptSync(code, salt, 64).toString("hex"), hash);
}

export async function checkAdminCode(code: string) {
  const [rows] = await db.query<RowDataPacket[]>("SELECT value FROM settings WHERE name = 'admin_code_hash'");
  if (rows.length > 0) return verifyCode(code, rows[0].value);

  // Primo accesso: nel database non c'è ancora un codice, vale ADMIN_CODE del file .env.
  // Al primo login riuscito viene salvato (cifrato) nel database e da lì si cambia dal pannello.
  const initial = process.env.ADMIN_CODE ?? "";
  if (initial.length < 6 || !safeEqual(code, initial)) return false;
  await setAdminCode(code);
  return true;
}

export async function setAdminCode(code: string) {
  await db.query(
    "INSERT INTO settings (name, value) VALUES ('admin_code_hash', ?) ON DUPLICATE KEY UPDATE value = VALUES(value)",
    [hashCode(code)],
  );
}

export async function startSession() {
  const exp = String(Math.floor(Date.now() / 1000) + MAX_AGE);
  (await cookies()).set(COOKIE, `${exp}.${sign(exp)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production" && process.env.COOKIE_SECURE !== "false",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

export async function isAdmin() {
  const value = (await cookies()).get(COOKIE)?.value;
  if (!value) return false;
  const [exp, sig] = value.split(".");
  if (!exp || !sig || !safeEqual(sig, sign(exp))) return false;
  return Number(exp) > Date.now() / 1000;
}

export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}
