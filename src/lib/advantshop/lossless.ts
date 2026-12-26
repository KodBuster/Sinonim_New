import sharp from "sharp";

// Bound native memory use under concurrent gallery requests.
let running = 0;
const waiting: Array<() => void> = [];
export async function smallerWebp(input: Buffer): Promise<Buffer | undefined> {
  if (running >= 2) await new Promise<void>(resume => waiting.push(resume));
  else running++;
  try {
    const source = sharp(input, { limitInputPixels: 6_000_000 });
    const meta = await source.metadata();
    if (meta.format !== "png" || meta.depth !== "uchar" || meta.pages || meta.orientation) return;
    const encoded = await source.clone().keepIccProfile().webp({ lossless: true, effort: 2 }).toBuffer();
    if (encoded.length >= input.length) return;
    const original = await source.ensureAlpha().raw().toBuffer();
    const decoded = await sharp(encoded).ensureAlpha().raw().toBuffer();
    if (original.equals(decoded)) return encoded;
  } catch {
    // A failed optimization must never prevent displaying the original.
  } finally {
    const resume = waiting.shift();
    if (resume) resume();
    else running--;
  }
}
