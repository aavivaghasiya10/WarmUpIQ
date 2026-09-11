/**
 * Minimal PNG alpha-channel reader.
 *
 * The illustration check only needs each pixel's opacity, and pulling in an
 * image library for that would be the heaviest dependency in the project.
 * Supports the 8-bit non-interlaced PNGs the illustration pipeline produces:
 * RGBA, greyscale+alpha, and palette images whose transparency lives in a
 * tRNS chunk (which is what the current assets are).
 */
import { readFileSync } from "node:fs";
import zlib from "node:zlib";

function paeth(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  return pb <= pc ? b : c;
}

export const PNG = {
  read(file) {
    const buf = readFileSync(file);
    if (buf.readUInt32BE(0) !== 0x89504e47)
      throw new Error(`${file}: not a PNG`);

    let offset = 8;
    let width = 0;
    let height = 0;
    let bitDepth = 0;
    let colorType = 0;
    let trns = null;
    const idat = [];

    while (offset < buf.length) {
      const length = buf.readUInt32BE(offset);
      const type = buf.toString("ascii", offset + 4, offset + 8);
      const data = buf.subarray(offset + 8, offset + 8 + length);
      if (type === "IHDR") {
        width = data.readUInt32BE(0);
        height = data.readUInt32BE(4);
        bitDepth = data[8];
        colorType = data[9];
        if (data[12] !== 0)
          throw new Error(`${file}: interlaced PNGs unsupported`);
      } else if (type === "tRNS") {
        trns = Buffer.from(data);
      } else if (type === "IDAT") {
        idat.push(data);
      } else if (type === "IEND") {
        break;
      }
      offset += 12 + length;
    }

    if (bitDepth !== 8) throw new Error(`${file}: only 8-bit PNGs supported`);
    // 6 = RGBA, 4 = grey+alpha, 3 = palette (alpha via tRNS), 2 = RGB, 0 = grey.
    const channels =
      colorType === 6 ? 4 : colorType === 2 ? 3 : colorType === 4 ? 2 : 1;
    const hasAlphaChannel = colorType === 6 || colorType === 4;
    if (!hasAlphaChannel && colorType !== 3) {
      throw new Error(`${file}: no transparency (color type ${colorType})`);
    }
    if (colorType === 3 && !trns) {
      throw new Error(`${file}: palette PNG without a tRNS chunk`);
    }

    const raw = zlib.inflateSync(Buffer.concat(idat));
    const stride = width * channels;
    const out = Buffer.alloc(height * stride);

    for (let y = 0; y < height; y++) {
      const filter = raw[y * (stride + 1)];
      const line = raw.subarray(
        y * (stride + 1) + 1,
        y * (stride + 1) + 1 + stride,
      );
      const prev = y > 0 ? out.subarray((y - 1) * stride, y * stride) : null;
      const cur = out.subarray(y * stride, (y + 1) * stride);
      for (let x = 0; x < stride; x++) {
        const a = x >= channels ? cur[x - channels] : 0;
        const b = prev ? prev[x] : 0;
        const c = prev && x >= channels ? prev[x - channels] : 0;
        const v = line[x];
        cur[x] =
          filter === 0
            ? v
            : filter === 1
              ? (v + a) & 0xff
              : filter === 2
                ? (v + b) & 0xff
                : filter === 3
                  ? (v + ((a + b) >> 1)) & 0xff
                  : (v + paeth(a, b, c)) & 0xff;
      }
    }

    const alpha = new Uint8Array(width * height);
    for (let i = 0; i < width * height; i++) {
      if (hasAlphaChannel) {
        alpha[i] = out[i * channels + (channels - 1)];
      } else {
        // Palette image: the byte is an index into tRNS; indices past the end
        // of that chunk are fully opaque.
        const index = out[i];
        alpha[i] = index < trns.length ? trns[index] : 255;
      }
    }
    return { width, height, alpha };
  },
};
