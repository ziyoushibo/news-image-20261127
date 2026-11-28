// news-image-20261127 entrypoint.
// Writes the front-page image (entry.png, a 1024x1024 JPEG held next to this
// file) to $MAKEFUN_OUTPUT_DIR/entry.png (or /output/entry.png when the
// variable is unset), copying it byte-for-byte so both runs agree.
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const SOURCE = join(HERE, 'entry.png');
const JPEG_START = [0xff, 0xd8, 0xff];
const ENTRY_CAP_BYTES = 1024 * 1024; // the competition caps the image at 1 MiB

function die(reason) {
  console.error(`news-image-20261127: ${reason}`);
  process.exit(1);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const destination = join(outDir, 'entry.png');

if (!existsSync(SOURCE)) {
  die(`entry.png is missing from ${HERE}`);
}

const bytes = readFileSync(SOURCE);
const head = [...bytes.subarray(0, 3)];
if (head.length < 3 || head.some((b, i) => b !== JPEG_START[i])) {
  die('entry.png does not start with the JPEG magic bytes FF D8 FF');
}

if (bytes.length > ENTRY_CAP_BYTES) {
  die(`entry.png is ${bytes.length} bytes, over the 1 MiB entry cap`);
}

mkdirSync(outDir, { recursive: true });
copyFileSync(SOURCE, destination);

const copied = statSync(destination).size;
if (copied !== bytes.length) {
  die(`copy came out short: ${copied} of ${bytes.length} bytes`);
}
console.log(`news-image-20261127: wrote ${destination} (${copied} bytes)`);
