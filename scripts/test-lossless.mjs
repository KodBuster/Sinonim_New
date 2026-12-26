import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import sharp from "sharp";
import { smallerWebp } from "../src/lib/advantshop/lossless.ts";

const sample = sharp({
  create: { width: 512, height: 512, channels: 4, background: "#d4a09080" },
});
const png = await sample.clone().png().toBuffer();
const jpeg = await sample.clone().jpeg().toBuffer();
const decode = bytes => sharp(bytes).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const verify = async input => {
  const output = await smallerWebp(input);
  if (!output) return input.length;
  assert(output.length < input.length);
  const a = await decode(input);
  const b = await decode(output);
  assert.equal(a.info.width, b.info.width);
  assert.equal(a.info.height, b.info.height);
  assert(a.data.equals(b.data));
  return output.length;
};
assert.equal(await smallerWebp(jpeg), undefined);
assert.equal(await smallerWebp(Buffer.from("invalid")), undefined);
const results = await Promise.all(Array.from({ length: 6 }, () => verify(png)));
assert(results.every(size => size < png.length));
let before = 0, after = 0;
for (const path of process.argv.slice(2)) {
  const input = await readFile(path);
  before += input.length;
  after += await verify(input);
}
console.log("Lossless tests passed", { files: process.argv.length - 2, before, after });
