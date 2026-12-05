const fs = require("node:fs");
const path = require("node:path");

const target = path.resolve(__dirname, "../node_modules/typescript/lib/version.cjs");
if (fs.existsSync(target)) {
  const content = fs.readFileSync(target, "utf-8");
  if (!content.includes("@typescript/typescript6")) {
    const patched = `const { version } = require("../package.json");
let compat = {};
try { compat = require("@typescript/typescript6"); } catch {}
module.exports = new Proxy(compat, {
  get(target, prop, receiver) {
    if (prop === "version") return version;
    if (prop === "versionMajorMinor") return "7.0";
    return Reflect.get(target, prop, receiver);
  }
});
`;
    fs.writeFileSync(target, patched, "utf-8");
  }
}
