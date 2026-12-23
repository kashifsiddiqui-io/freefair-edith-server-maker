import { randomInt } from 'node:crypto';

export const PREVIEW_ID_LENGTH = 12;
const alphabet = 'abcdefghijklmnopqrstuvwxyz0123456789';

// IDs name local exports. They do not create or authorize access to a hosted URL.
export function createPreviewId() {
  return Array.from({ length: PREVIEW_ID_LENGTH }, () => alphabet[randomInt(alphabet.length)]).join('');
}
