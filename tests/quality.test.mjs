import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const context = { window: {} };
vm.runInNewContext(fs.readFileSync("data/watches.js", "utf8"), context);
const products = context.window.TIME_LUX_PRODUCTS;
const studio = context.window.TIME_LUX_STUDIO;

test("catalogue contains 60 uniquely identified watches across 16 maisons", () => {
  assert.equal(products.length, 60);
  assert.equal(new Set(products.map(p => p.id)).size, 60);
  assert.equal(new Set(products.map(p => p.brand)).size, 16);
});

test("every catalogue entry has identity, price classification and an image", () => {
  const priceTypes = ["verified", "estimate", "request", "complication"];
  for (const p of products) {
    assert.ok(Number.isSafeInteger(p.id), \`invalid id: \${p.id}\`);
    assert.ok(p.brand && p.name && p.reference, \`missing identity on \${p.id}\`);
    assert.ok(typeof p.image === "string" && p.image.length > 0, \`missing image on \${p.id}\`);
    assert.ok(priceTypes.includes(p.priceType), \`invalid price type on \${p.id}\`);
  }
});

test("only the three explicitly approved references are orderable", () => {
  assert.deepEqual(Array.from(products.filter(p => p.orderable === true), p => p.id), [3, 4, 5]);
});

test("all ten local studio images exist", () => {
  assert.equal(studio.frames.length, 10);
  for (const frame of studio.frames) assert.ok(fs.existsSync(frame.src), \`missing \${frame.src}\`);
});

test("loaded application scripts contain no dynamic HTML parsing sinks", () => {
  for (const file of ["app.js", "ai-advisor.js", "data/watches.js", "i18n.js"]) {
    const source = fs.readFileSync(file, "utf8");
    assert.doesNotMatch(source, /\.innerHTML\s*=|insertAdjacentHTML\s*\(/, file);
  }
});

test("index loads the data modules before the application", () => {
  const html = fs.readFileSync("index.html", "utf8");
  const order = ["supabase-config.js", "i18n.js", "data/watches.js", "ai-advisor.js", "app.js"];
  let previous = -1;
  for (const file of order) {
    const position = html.indexOf(file);
    assert.ok(position > previous, \`\${file} is missing or loaded out of order\`);
    previous = position;
  }
});
