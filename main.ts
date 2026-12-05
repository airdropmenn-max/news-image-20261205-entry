// Entry for make.fun news-image-20261205: "Sum up 5 December's world news in one image".
// The picture (entry.png, drawn for 5 December 2026) is shipped in this repo;
// this program copies its bytes to the output directory, unchanged, every run.
// Node 22, standard library only, no network, no clock, no randomness:
// two runs therefore write byte-identical output.
//
// Run locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const MAX_BYTES = 1_048_576;
const MAX_SIDE = 1024;

const here = new URL(".", import.meta.url);
const source = new URL("./entry.png", here);
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const target = join(outDir, "entry.png");

const bytes = readFileSync(source);

// A PNG starts with its 8-byte signature and an IHDR chunk holding width/height.
const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
if (!signature.every((v, i) => bytes[i] === v)) {
  throw new Error("entry.png is not a PNG file");
}
if (bytes.length < 24 || bytes.toString("ascii", 12, 16) !== "IHDR") {
  throw new Error("entry.png has no IHDR chunk");
}
const width = bytes.readUInt32BE(16);
const height = bytes.readUInt32BE(20);
// The file must be a whole PNG: its last 12 bytes are the IEND chunk
// (4-byte length 0, the letters IEND, and its CRC).
const tail = bytes.subarray(bytes.length - 12);
if (tail.readUInt32BE(0) !== 0 || tail.toString("ascii", 4, 8) !== "IEND") {
  throw new Error("entry.png is truncated: no IEND chunk at the end");
}
if (bytes.length > MAX_BYTES) {
  throw new Error(`entry.png is ${bytes.length} bytes, over the ${MAX_BYTES} byte cap`);
}
if (width > MAX_SIDE || height > MAX_SIDE || width < 1 || height < 1) {
  throw new Error(`entry.png is ${width}x${height}, outside the 1x1..1024x1024 cap`);
}

mkdirSync(outDir, { recursive: true });
writeFileSync(target, bytes);
console.log(`wrote ${target}: ${bytes.length} bytes, ${width}x${height}`);
