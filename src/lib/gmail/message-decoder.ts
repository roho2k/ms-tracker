import { convert } from "html-to-text";
import type { gmail_v1 } from "googleapis";

export interface DecodedMessage {
  gmail_message_id: string;
  thread_id: string | null;
  subject: string | null;
  sender: string | null;
  recipient: string | null;
  date: string | null;
  body_text: string | null;
  body_html: string | null;
  labels: string[];
  raw_headers: Record<string, string>;
}

/**
 * Decode a Gmail API message into a flat structure.
 */
export function decodeMessage(msg: gmail_v1.Schema$Message): DecodedMessage {
  const headers = msg.payload?.headers ?? [];
  const rawHeaders: Record<string, string> = {};
  for (const h of headers) {
    if (h.name && h.value) rawHeaders[h.name] = h.value;
  }

  const bodyHtml = extractBody(msg.payload, "text/html");
  const bodyTextRaw = extractBody(msg.payload, "text/plain");

  // If we have HTML but no plain text, convert HTML to text
  const bodyText =
    bodyTextRaw ??
    (bodyHtml
      ? convert(bodyHtml, { wordwrap: false, preserveNewlines: true })
      : null);

  const dateHeader = rawHeaders["Date"];
  let date: string | null = null;
  if (dateHeader) {
    try {
      date = new Date(dateHeader).toISOString();
    } catch {
      date = null;
    }
  }

  return {
    gmail_message_id: msg.id ?? "",
    thread_id: msg.threadId ?? null,
    subject: rawHeaders["Subject"] ?? null,
    sender: rawHeaders["From"] ?? null,
    recipient: rawHeaders["To"] ?? null,
    date,
    body_text: bodyText,
    body_html: bodyHtml,
    labels: msg.labelIds ?? [],
    raw_headers: rawHeaders,
  };
}

/**
 * Recursively extract body content of a given MIME type from message parts.
 */
function extractBody(
  payload: gmail_v1.Schema$MessagePart | undefined,
  mimeType: string
): string | null {
  if (!payload) return null;

  // Direct body on this part
  if (payload.mimeType === mimeType && payload.body?.data) {
    return decodeBase64Url(payload.body.data);
  }

  // Check nested parts
  if (payload.parts) {
    for (const part of payload.parts) {
      const result = extractBody(part, mimeType);
      if (result) return result;
    }
  }

  return null;
}

/**
 * Decode base64url-encoded string (Gmail format).
 */
function decodeBase64Url(data: string): string {
  const base64 = data.replace(/-/g, "+").replace(/_/g, "/");
  return Buffer.from(base64, "base64").toString("utf-8");
}
