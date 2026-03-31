// lib/secure-urls.ts
import "server-only";  
import crypto from "node:crypto";

const KEY = Buffer.from(process.env.URL_SECRET!, "hex"); // 64 hex chars
const IV  = Buffer.from(process.env.URL_IV!,     "hex"); // 32 hex chars

export function encryptId(id: number): string {
  const c = crypto.createCipheriv("aes-256-cbc", KEY, IV);
  return Buffer.concat([c.update(String(id)), c.final()]).toString("base64url");
}

export function decryptId(token: string): number | null {
  try {
    const d = crypto.createDecipheriv("aes-256-cbc", KEY, IV);
    const n = parseInt(Buffer.concat([d.update(Buffer.from(token, "base64url")), d.final()]).toString(), 10);
    return n > 0 ? n : null;
  } catch { return null; }
}

export const ROUTES: Record<string, string> = {
  "/documents":      "/d8f3a1",
  "/documents/[id]": "/d8f3a1/c4e9b2",
//   "/folders":        "/a7c2d5",
//   "/folders/[id]":   "/a7c2d5/f1b8e3",
//   "/settings":       "/b3e7f9",
};

export function buildUrl(route: string, id?: number): string {
  const slug = ROUTES[route];
  if (!slug) throw new Error(`Unknown route: ${route}`);
  return id !== undefined ? `${slug}?d=${encryptId(id)}` : slug;
}