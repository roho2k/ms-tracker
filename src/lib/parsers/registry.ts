import type { DecodedMessage } from "@/lib/gmail/message-decoder";
import type { Json } from "@/types/database";

export interface ParsedFields {
  order_id: string | null;
  order_date: string | null;
  amount: number | null;
  currency: string | null;
  status: string | null;
  vendor: string | null;
  tracking_number: string | null;
  description: string | null;
  custom_fields: Json;
  confidence_score: number;
}

export interface EmailParser {
  name: string;
  /** Return true if this parser can handle this email */
  canParse(message: DecodedMessage): boolean;
  /** Extract structured fields from the email */
  parse(message: DecodedMessage): ParsedFields;
}

const parsers: EmailParser[] = [];

export function registerParser(parser: EmailParser) {
  parsers.push(parser);
}

/**
 * Find the best parser for a message and parse it.
 * Falls back to the first registered parser (generic) if no specific match.
 */
export function parseMessage(message: DecodedMessage): ParsedFields {
  // Try specific parsers first (skip the generic fallback)
  for (const parser of parsers) {
    if (parser.name !== "generic" && parser.canParse(message)) {
      return parser.parse(message);
    }
  }

  // Fall back to generic parser
  const generic = parsers.find((p) => p.name === "generic");
  if (generic) {
    return generic.parse(message);
  }

  // Absolute fallback
  return {
    order_id: null,
    order_date: null,
    amount: null,
    currency: null,
    status: null,
    vendor: null,
    tracking_number: null,
    description: message.subject,
    custom_fields: {},
    confidence_score: 0,
  };
}
