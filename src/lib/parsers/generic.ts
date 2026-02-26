import type { DecodedMessage } from "@/lib/gmail/message-decoder";
import type { EmailParser, ParsedFields } from "./registry";

// Regex patterns for common fields
const ORDER_ID_PATTERNS = [
  /order\s*#?\s*[:.]?\s*([A-Z0-9-]{3,20})/i,
  /confirmation\s*#?\s*[:.]?\s*([A-Z0-9-]{3,20})/i,
  /invoice\s*#?\s*[:.]?\s*([A-Z0-9-]{3,20})/i,
  /reference\s*#?\s*[:.]?\s*([A-Z0-9-]{3,20})/i,
];

const AMOUNT_PATTERNS = [
  /\$\s?([\d,]+\.?\d{0,2})/,
  /USD\s?([\d,]+\.?\d{0,2})/i,
  /total\s*[:.]?\s*\$?\s?([\d,]+\.\d{2})/i,
  /amount\s*[:.]?\s*\$?\s?([\d,]+\.\d{2})/i,
];

const TRACKING_PATTERNS = [
  /tracking\s*#?\s*[:.]?\s*([A-Z0-9]{10,30})/i,
  /track(?:ing)?\s*(?:number|no\.?|#)\s*[:.]?\s*([A-Z0-9]{10,30})/i,
  /\b(1Z[A-Z0-9]{16})\b/,           // UPS
  /\b(\d{12,22})\b/,                 // FedEx / USPS
  /\b([A-Z]{2}\d{9}[A-Z]{2})\b/,    // International
];

const DATE_PATTERNS = [
  /(\d{1,2}\/\d{1,2}\/\d{2,4})/,
  /(\d{4}-\d{2}-\d{2})/,
  /((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\w*\s+\d{1,2},?\s+\d{4})/i,
];

export const genericParser: EmailParser = {
  name: "generic",

  canParse() {
    return true;
  },

  parse(message: DecodedMessage): ParsedFields {
    const text = message.body_text ?? message.subject ?? "";
    let fieldsFound = 0;

    // Extract order ID
    const orderId = extractFirst(text, ORDER_ID_PATTERNS);
    if (orderId) fieldsFound++;

    // Extract amount
    let amount: number | null = null;
    const amountStr = extractFirst(text, AMOUNT_PATTERNS);
    if (amountStr) {
      amount = parseFloat(amountStr.replace(/,/g, ""));
      if (!isNaN(amount)) fieldsFound++;
      else amount = null;
    }

    // Extract tracking number
    const trackingNumber = extractFirst(text, TRACKING_PATTERNS);
    if (trackingNumber) fieldsFound++;

    // Extract date
    let orderDate: string | null = null;
    const dateStr = extractFirst(text, DATE_PATTERNS);
    if (dateStr) {
      try {
        const parsed = new Date(dateStr);
        if (!isNaN(parsed.getTime())) {
          orderDate = parsed.toISOString().split("T")[0];
          fieldsFound++;
        }
      } catch {
        // skip invalid dates
      }
    }

    // Extract vendor from sender
    const vendor = extractVendor(message.sender);
    if (vendor) fieldsFound++;

    // Confidence based on how many fields we extracted
    const confidence = Math.min(fieldsFound / 5, 1);

    return {
      order_id: orderId,
      order_date: orderDate,
      amount,
      currency: amount ? "USD" : null,
      status: null,
      vendor,
      tracking_number: trackingNumber,
      description: message.subject,
      custom_fields: {},
      confidence_score: Math.round(confidence * 100) / 100,
    };
  },
};

function extractFirst(
  text: string,
  patterns: RegExp[]
): string | null {
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match?.[1]) return match[1];
  }
  return null;
}

function extractVendor(sender: string | null): string | null {
  if (!sender) return null;

  // Try to get name from "Name <email>" format
  const nameMatch = sender.match(/^"?([^"<]+)"?\s*</);
  if (nameMatch) return nameMatch[1].trim();

  // Fall back to domain
  const domainMatch = sender.match(/@([^>]+)/);
  if (domainMatch) {
    const domain = domainMatch[1].split(".")[0];
    return domain.charAt(0).toUpperCase() + domain.slice(1);
  }

  return sender;
}
