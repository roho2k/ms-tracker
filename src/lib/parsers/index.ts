import { registerParser, parseMessage } from "./registry";
import { genericParser } from "./generic";

// Register parsers in order of priority (generic last)
registerParser(genericParser);

export { parseMessage };
export type { ParsedFields, EmailParser } from "./registry";
