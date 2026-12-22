import { randomInt } from 'node:crypto';

// Unambiguous alphabet (no 0/O, 1/I/L) — codes like SE-7K2P9Q.
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

export function generateBookingCode() {
  let body = '';
  for (let i = 0; i < 6; i++) body += ALPHABET[randomInt(ALPHABET.length)];
  return `SE-${body}`;
}
