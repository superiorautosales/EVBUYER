import "server-only";
import { and, eq, gte, isNotNull, isNull, lt } from "drizzle-orm";
import { Resend } from "resend";
import { site } from "@/config/site";
import { getDb } from "@/db";
import { mails } from "@/db/schema";

export type Mail = { to: string; subject: string; lines: string[]; link?: { label: string; path: string }; replyTo?: string };
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function html(m: Mail) {
  const p = m.lines.map((l) => `<p style="margin:0 0 14px;font-size:16px;line-height:1.5">${esc(l)}</p>`).join("");
  const a = m.link ? `<p style="margin:22px 0 0"><a href="${site.url}${m.link.path}" style="background:#ffc52e;color:#14201c;padding:14px 22px;border-radius:6px;font-weight:700;text-decoration:none;display:inline-block">${esc(m.link.label)}</a></p>` : "";
  return `<div style="background:#eef1ee;padding:24px;font-family:Arial,sans-serif;color:#14201c"><div style="max-width:540px;margin:auto;background:#fff;border-radius:10px;overflow:hidden"><div style="background:#00573f;color:#fff;padding:18px 24px;font-weight:700;font-size:18px">${esc(site.name)}</div><div style="padding:24px">${p}${a}</div></div></div>`;
}

/** Sends right away. Without a Resend key it prints to the terminal, which is how local sign-in codes show up. */
export async function deliver(m: Mail) {
  if (!process.env.RESEND_API_KEY) {
    if (process.env.VERCEL) throw new Error("RESEND_API_KEY is missing. Add it in Vercel: Project > Settings > Environment Variables, then redeploy.");
    console.log(`\n[mail] to ${m.to}\n[mail] ${m.subject}\n${m.lines.map((l) => `[mail] ${l}`).join("\n")}\n`);
    return;
  }
  const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
    from: process.env.MAIL_FROM!, to: m.to, subject: m.subject, html: html(m), replyTo: m.replyTo,
    text: [...m.lines, m.link ? `${m.link.label}: ${site.url}${m.link.path}` : ""].join("\n\n"),
  });
  if (error) throw new Error(error.message);
}

/** Sends a message once per key. If it fails, the message is kept and the daily job tries again. */
export async function notify(key: string, m: Mail) {
  const [row] = await (await getDb()).insert(mails).values({ key, to: m.to, subject: m.subject, body: m }).onConflictDoNothing().returning();
  if (row) await attempt(key, m);
}
async function attempt(key: string, m: Mail) {
  const db = await getDb();
  try {
    await deliver(m);
    await db.update(mails).set({ sentAt: new Date(), error: null, body: null }).where(eq(mails.key, key));
    return true;
  } catch (e) {
    console.error("[mail] failed", key, e);
    await db.update(mails).set({ error: String(e).slice(0, 500) }).where(eq(mails.key, key));
    return false;
  }
}
/** Tries unsent messages from the last three days again. */
export async function retryMail(now = new Date()) {
  const rows = await (await getDb()).select().from(mails).where(and(isNull(mails.sentAt), isNotNull(mails.body), gte(mails.createdAt, new Date(now.getTime() - 3 * 864e5)), lt(mails.createdAt, new Date(now.getTime() - 5 * 60000))));
  let sent = 0;
  for (const r of rows) if (await attempt(r.key, r.body!)) sent++;
  return sent;
}
export const staffMails = () => (process.env.STAFF_EMAILS ?? "").split(",").map((s) => s.trim()).filter(Boolean);
export const notifyStaff = (key: string, m: Omit<Mail, "to">) => Promise.all(staffMails().map((to) => notify(`${key}:${to}`, { ...m, to })));
