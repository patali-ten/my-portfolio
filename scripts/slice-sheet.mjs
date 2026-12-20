// Cut a 3×3 character sheet into 9 pose images for the hero.
//
//   npm run slice -- path/to/character_sheet.png
//   npm run slice -- sheet.png --inset 12 --size 900 --white-to-alpha 245
//
// Grid order (must match your sheet):
//   ul  u  ur
//   l   c  r
//   dl  d  dr
//
// --inset N          crop N px off every side of each cell (removes grid lines/borders)
// --size N           output size in px (square), default 900
// --white-to-alpha T turn near-white pixels (all channels >= T) transparent.
//                    Only use this if the sheet has a plain white background; otherwise
//                    remove backgrounds with remove.bg / Photoshop and skip this flag.
import sharp from "sharp";
import { mkdir } from "node:fs/promises";

const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith("--") && !/^\d+$/.test(a));
const opt = (name, def) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? Number(args[i + 1]) : def;
};
if (!file) {
  console.error("Usage: npm run slice -- <character_sheet.png> [--inset 0] [--size 900] [--white-to-alpha 245]");
  process.exit(1);
}
const inset = opt("inset", 0);
const size = opt("size", 900);
const whiteT = opt("white-to-alpha", 0);

const names = ["ul", "u", "ur", "l", "c", "r", "dl", "d", "dr"];
const outDir = "public/character";
await mkdir(outDir, { recursive: true });

const meta = await sharp(file).metadata();
const cw = Math.floor(meta.width / 3);
const ch = Math.floor(meta.height / 3);
console.log(`Sheet ${meta.width}×${meta.height} → cells ${cw}×${ch}`);

for (let i = 0; i < 9; i++) {
  const col = i % 3, row = Math.floor(i / 3);
  let img = sharp(file)
    .extract({ left: col * cw + inset, top: row * ch + inset, width: cw - inset * 2, height: ch - inset * 2 })
    .ensureAlpha();

  if (whiteT > 0) {
    const { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
    for (let p = 0; p < data.length; p += 4) {
      if (data[p] >= whiteT && data[p + 1] >= whiteT && data[p + 2] >= whiteT) data[p + 3] = 0;
    }
    img = sharp(data, { raw: info });
  }

  await img
    .resize(size, size, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toFile(`${outDir}/${names[i]}.png`);
  console.log(`  ✓ ${outDir}/${names[i]}.png`);
}
console.log("Done. Run `npm run dev` and move your cursor around the portrait.");
