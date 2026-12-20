import { readFileSync, writeFileSync } from "node:fs";
import { PNG } from "pngjs";

// Simulator captures include an alpha channel. Drop it only for fully opaque pixels.
for (const file of process.argv.slice(2)) {
  const png = PNG.sync.read(readFileSync(file));
  for (let i = 3; i < png.data.length; i += 4) {
    if (png.data[i] !== 255) throw new Error(`Unexpected transparency in ${file}`);
  }
  writeFileSync(file, PNG.sync.write(png, { colorType: 2 }));
}
