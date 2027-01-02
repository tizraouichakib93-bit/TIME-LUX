import fs from "node:fs";

const source = fs.readFileSync("src/domain/catalog/products.js", "utf8");
const match = source.match(/export const products = \[([\s\S]*?)\n\];/);
if (!match) throw new Error("Catalogue block not found.");

const records = match[1].split("\n").filter(line => /^\{id:\d+,brand:/.test(line));
const products = records.map(line => {
  const id = Number(line.match(/^\{id:(\d+)/)?.[1]);
  const brand = line.match(/brand:"([^"]+)"/)?.[1] ?? "UNKNOWN";
  const primary = line.match(/(?:^|,)image:"([^"]+)"/)?.[1] ?? "";
  const galleryMatch = line.match(/gallery:\[([^\]]*)\]/);
  const gallery = galleryMatch ? [...galleryMatch[1].matchAll(/"([^"]+)"/g)].map(x => x[1]) : [];
  return { id, brand, primary, gallery };
});

const ids = products.map(p => p.id);
if (new Set(ids).size !== ids.length) throw new Error("Duplicate product IDs detected.");

const brands = new Set(products.map(p => p.brand));
const allImages = products.flatMap(p => [p.primary, ...p.gallery].filter(Boolean));
const localImages = allImages.filter(url => !/^https?:\/\//i.test(url));
const uniqueGalleryUrls = new Set(products.flatMap(p => p.gallery));
const perProduct = products.map(p => ({ id: p.id, brand: p.brand, name: p.primary ? "primary image present" : "missing primary image", gallery: p.gallery.length, uniqueGallery: new Set(p.gallery).size }));

console.log("TIME LUX catalogue audit");
console.log("Products:", products.length, "/ target: 100");
console.log("Brands:", brands.size, "/ target: 10");
console.log("Primary image URLs:", products.filter(p => p.primary).length);
console.log("Gallery image URLs:", products.reduce((n, p) => n + p.gallery.length, 0), "/ target: 1,000");
console.log("Unique gallery URLs:", uniqueGalleryUrls.size);
console.log("Local image paths:", localImages.length, "/ target: 1,000");
console.log("Remote image URLs:", allImages.length - localImages.length);
for (const p of perProduct) {
  if (p.gallery < 10 || p.uniqueGallery < 10) {
    console.log(`INCOMPLETE product ${p.id} (${p.brand}): ${p.gallery} gallery entries, ${p.uniqueGallery} unique`);
  }
}
console.log("Status:", products.length >= 100 && brands.size >= 10 && localImages.length >= 1000 ? "TARGET COUNTS MET (manual authenticity/licence review still required)" : "INCOMPLETE — no claim of 100 products / 1,000 local images");
