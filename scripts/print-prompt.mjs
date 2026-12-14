// Prints the assembled system prompt, to check what the model will see.
import { SYSTEM_PROMPT } from "../lib/prompt.js";
console.log(SYSTEM_PROMPT);
console.error(`\n[${SYSTEM_PROMPT.length} chars, ~${Math.round(SYSTEM_PROMPT.length / 4)} tokens]`);
