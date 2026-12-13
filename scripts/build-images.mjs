// Resizes the generated product photos into public/products/<product-slug>.jpg.
// The source files were saved with names that don't match their content, so the
// mapping below is "source file -> product it actually shows" (checked on a contact sheet).
import sharp from "sharp";
import { mkdirSync } from "node:fs";

const SRC = process.argv[2];
if (!SRC) throw new Error("Usage: node scripts/build-images.mjs <folder with the PNG photos>");

const map = {
  "aircrisp-digital-4-2l": "aircrisp-digital-4-2l",
  "crispmax-xl-5-5l": "crispmax-xl-5-5l",
  "inalsa-nutri-fry-6l": "prestige-fry-pro-3-5l",
  "bajaj-hot-air-4l": "bajaj-hot-air-4l",
  "prestige-fry-pro-3-5l": "inalsa-nutri-fry-6l",
  "wonderchef-mini-crisp-2l": "wonderchef-mini-crisp-2l",
  "usha-mix-smart-500w": "preethi-zodiac-mg-218",
  "preethi-zodiac-mg-218": "bajaj-rex-500w",
  "bajaj-rex-500w": "usha-mix-smart-500w",
  "bajaj-majesty-ktx-1-2l": "philips-hl7756",
  "havells-stilus-1000w": "prestige-iris-750w",
  "philips-hd9350": "havells-stilus-1000w",
  "prestige-iris-750w": "bajaj-majesty-ktx-1-2l",
  "prestige-pkgss-1-5l": "prestige-pkgss-1-5l",
  "philips-hl7756": "philips-hd9350",
  "philips-hd2582": "usha-ek-3010",
  "havells-aqua-plus-1-2l": "havells-aqua-plus-1-2l",
  "borosil-glass-kettle-1-8l": "borosil-glass-kettle-1-8l",
  "usha-ek-3010": "bajaj-pop-up-750w",
  "prestige-pptpka": "philips-hd2582",
  "bajaj-pop-up-750w": "havells-crisp-toast-4s",
  "samsung-ms23-23l": "morphy-richards-at-201",
  "havells-crisp-toast-4s": "prestige-pptpka",
  "ifb-20sc2-solo-20l": "ifb-20sc2-solo-20l",
  "lg-mh2044db-20l": "samsung-ms23-23l",
  "morphy-richards-at-201": "lg-mh2044db-20l",
  "philips-daily-collection-drip": "panasonic-nn-ct353-27l",
  "panasonic-nn-ct353-27l": "morphy-richards-25cg",
  "morphy-richards-europa": "philips-daily-collection-drip",
  "bajaj-espresso-pro": "morphy-richards-europa",
  "morphy-richards-25cg": "bajaj-espresso-pro",
};

mkdirSync("public/products", { recursive: true });
for (const [from, to] of Object.entries(map)) {
  await sharp(`${SRC}/${from}.png`)
    .resize(1000, 750, { fit: "cover" })
    .jpeg({ quality: 80, mozjpeg: true })
    .toFile(`public/products/${to}.jpg`);
}
console.log(Object.keys(map).length, "images written, targets unique:", new Set(Object.values(map)).size);
