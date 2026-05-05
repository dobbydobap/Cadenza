import { google } from "googleapis";

export interface GmailThreadLite {
  id: string;
  subject: string;
  fromEmail: string;
  fromName: string | null;
  lastMessageTimestamp: number; // ms epoch
  snippet: string;
  messageCount: number;
  isProspectThread: boolean;
}

export interface GmailMessageDetail {
  id: string;
  fromEmail: string;
  fromName: string | null;
  toEmails: string[];
  date: string;
  bodyText: string;
}

function gmailClient(accessToken: string) {
  const auth = new google.auth.OAuth2();
  auth.setCredentials({ access_token: accessToken });
  return google.gmail({ version: "v1", auth });
}

export async function listRecentThreads(
  accessToken: string,
  userEmail: string,
  daysBack = 30,
  max = 25,
): Promise<GmailThreadLite[]> {
  const gmail = gmailClient(accessToken);
  const userDomain = userEmail.split("@")[1]?.toLowerCase() ?? "";

  const after = Math.floor(
    (Date.now() - daysBack * 24 * 60 * 60 * 1000) / 1000,
  );
  const res = await gmail.users.threads.list({
    userId: "me",
    q: `in:inbox after:${after} -from:me`,
    maxResults: max,
  });

  const threads = res.data.threads ?? [];
  const results: GmailThreadLite[] = [];

  for (const t of threads) {
    if (!t.id) continue;
    const detail = await gmail.users.threads.get({
      userId: "me",
      id: t.id,
      format: "metadata",
      metadataHeaders: ["From", "Subject", "Date"],
    });
    const msgs = detail.data.messages ?? [];
    if (msgs.length === 0) continue;
    const last = msgs[msgs.length - 1];
    const headers = last?.payload?.headers ?? [];
    const subject = headers.find((h) => h.name === "Subject")?.value ?? "(no subject)";
    const fromHeader = headers.find((h) => h.name === "From")?.value ?? "";
    const { email: fromEmail, name: fromName } = parseFromHeader(fromHeader);
    const ts = Number(last?.internalDate ?? "0");
    const fromDomain = fromEmail.split("@")[1]?.toLowerCase() ?? "";
    const isProspect =
      fromDomain.length > 0 &&
      fromDomain !== userDomain &&
      !COMMON_NOISE_DOMAINS.has(fromDomain);

    results.push({
      id: t.id,
      subject,
      fromEmail,
      fromName,
      lastMessageTimestamp: ts,
      snippet: detail.data.snippet ?? "",
      messageCount: msgs.length,
      isProspectThread: isProspect,
    });
  }

  return results
    .filter((t) => t.isProspectThread)
    .sort((a, b) => b.lastMessageTimestamp - a.lastMessageTimestamp);
}

export async function getThreadMessages(
  accessToken: string,
  threadId: string,
): Promise<GmailMessageDetail[]> {
  const gmail = gmailClient(accessToken);
  const res = await gmail.users.threads.get({
    userId: "me",
    id: threadId,
    format: "full",
  });
  const messages = res.data.messages ?? [];
  return messages.map((m) => {
    const headers = m.payload?.headers ?? [];
    const fromHeader = headers.find((h) => h.name === "From")?.value ?? "";
    const toHeader = headers.find((h) => h.name === "To")?.value ?? "";
    const dateHeader = headers.find((h) => h.name === "Date")?.value ?? "";
    const { email: fromEmail, name: fromName } = parseFromHeader(fromHeader);
    return {
      id: m.id ?? "",
      fromEmail,
      fromName,
      toEmails: toHeader.split(",").map((e) => parseFromHeader(e).email),
      date: dateHeader,
      bodyText: extractPlainText(m.payload),
    };
  });
}

export async function sendReply(
  accessToken: string,
  threadId: string,
  body: string,
  subjectOverride?: string,
): Promise<string> {
  const gmail = gmailClient(accessToken);

  // Pull the original thread to discover Subject, To, Message-ID for proper threading
  const detail = await gmail.users.threads.get({
    userId: "me",
    id: threadId,
    format: "metadata",
    metadataHeaders: ["From", "To", "Subject", "Message-ID", "References"],
  });
  const last = detail.data.messages?.[detail.data.messages.length - 1];
  const headers = last?.payload?.headers ?? [];
  const origFrom = headers.find((h) => h.name === "From")?.value ?? "";
  const origSubject = headers.find((h) => h.name === "Subject")?.value ?? "";
  const origMsgId = headers.find((h) => h.name === "Message-ID")?.value;
  const origRefs = headers.find((h) => h.name === "References")?.value;

  const to = parseFromHeader(origFrom).email;
  const subject =
    subjectOverride ??
    (origSubject.toLowerCase().startsWith("re:")
      ? origSubject
      : `Re: ${origSubject}`);

  const lines = [
    `To: ${to}`,
    `Subject: ${subject}`,
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=utf-8",
  ];
  if (origMsgId) lines.push(`In-Reply-To: ${origMsgId}`);
  if (origMsgId || origRefs) {
    lines.push(`References: ${[origRefs, origMsgId].filter(Boolean).join(" ")}`);
  }
  lines.push("");
  lines.push(body);

  const raw = Buffer.from(lines.join("\r\n"))
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

  const sent = await gmail.users.messages.send({
    userId: "me",
    requestBody: { raw, threadId },
  });
  return sent.data.id ?? "";
}

export async function sendBriefEmail(
  accessToken: string,
  toEmail: string,
  subject: string,
  bodyMarkdown: string,
): Promise<void> {
  const gmail = gmailClient(accessToken);
  const lines = [
    `To: ${toEmail}`,
    `Subject: ${subject}`,
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=utf-8",
    "",
    bodyMarkdown,
  ];
  const raw = Buffer.from(lines.join("\r\n"))
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
  await gmail.users.messages.send({
    userId: "me",
    requestBody: { raw },
  });
}

// ──────────────────────────────────────────────────────────────────────────
// Helpers
// ──────────────────────────────────────────────────────────────────────────
const COMMON_NOISE_DOMAINS = new Set([
  "gmail.com",
  "googlemail.com",
  "yahoo.com",
  "outlook.com",
  "hotmail.com",
  "icloud.com",
  "noreply.google.com",
  "calendar-notification.google.com",
  "bounces.google.com",
  "linkedin.com",
  "github.com",
  "stripe.com",
]);

function parseFromHeader(value: string): { email: string; name: string | null } {
  const match = value.match(/^\s*"?([^"<]*?)"?\s*<([^>]+)>\s*$/);
  if (match && match[2]) {
    return { name: match[1]?.trim() || null, email: match[2].trim().toLowerCase() };
  }
  return { name: null, email: value.trim().toLowerCase() };
}

interface MessagePart {
  mimeType?: string | null;
  body?: { data?: string | null; size?: number | null } | null;
  parts?: MessagePart[] | null;
}

function extractPlainText(payload: MessagePart | null | undefined): string {
  if (!payload) return "";
  if (payload.mimeType === "text/plain" && payload.body?.data) {
    return decodeBase64Url(payload.body.data);
  }
  if (payload.parts) {
    for (const p of payload.parts) {
      const text = extractPlainText(p);
      if (text) return text;
    }
  }
  // Fallback: HTML stripped
  if (payload.mimeType === "text/html" && payload.body?.data) {
    return decodeBase64Url(payload.body.data).replace(/<[^>]+>/g, " ");
  }
  return "";
}

function decodeBase64Url(s: string): string {
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/");
  return Buffer.from(b64, "base64").toString("utf-8");
}
