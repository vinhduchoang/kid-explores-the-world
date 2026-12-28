import zlib from "node:zlib";

const CRC_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n += 1) {
  let c = n;
  for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  CRC_TABLE[n] = c >>> 0;
}

function crc32(buffer) {
  let c = 0xffffffff;
  for (const byte of buffer) c = CRC_TABLE[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const name = Buffer.from(type, "ascii");
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const checksum = Buffer.alloc(4);
  checksum.writeUInt32BE(crc32(Buffer.concat([name, data])));
  return Buffer.concat([length, name, data, checksum]);
}

export function encodePng(width, height, rgb) {
  const stride = width * 3;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y += 1) {
    raw[y * (stride + 1)] = 0;
    rgb.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", zlib.deflateSync(raw, { level: 6 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

export function makeTexture(width, height, seed, base) {
  const pixels = Buffer.alloc(width * height * 3);
  let state = seed >>> 0;
  const rand = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 0x100000000;
  };
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const dx = x - width / 2;
      const dy = y - height / 2;
      const radius = Math.sqrt(dx * dx + dy * dy);
      const edge = Math.min(1, Math.max(0, (width * 0.46 - radius) / (width * 0.08)));
      const ring = 0.5 + 0.5 * Math.sin(radius / 7);
      const grain = (rand() - 0.5) * 34;
      const i = (y * width + x) * 3;
      pixels[i] = Math.max(0, Math.min(255, base[0] * (0.65 + ring * 0.35) + grain));
      pixels[i + 1] = Math.max(0, Math.min(255, base[1] * (0.65 + ring * 0.35) + grain));
      pixels[i + 2] = Math.max(0, Math.min(255, base[2] * (0.65 + ring * 0.35) + grain));
      if (edge < 1) {
        pixels[i] = pixels[i] * edge;
        pixels[i + 1] = pixels[i + 1] * edge;
        pixels[i + 2] = pixels[i + 2] * edge;
      }
    }
  }
  return encodePng(width, height, pixels);
}

export function makeIcon(size, base) {
  const pixels = Buffer.alloc(size * size * 3);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const nx = (x + 0.5) / size - 0.5;
      const ny = (y + 0.5) / size - 0.5;
      const inside = Math.max(Math.abs(nx), Math.abs(ny)) < 0.44;
      const glow = Math.max(0, 1 - Math.hypot(nx, ny) * 1.7);
      const i = (y * size + x) * 3;
      if (inside) {
        pixels[i] = base[0];
        pixels[i + 1] = Math.round(base[1] + glow * 35);
        pixels[i + 2] = Math.round(base[2] + glow * 20);
      } else {
        pixels[i] = 32;
        pixels[i + 1] = 24;
        pixels[i + 2] = 18;
      }
    }
  }
  return encodePng(size, size, pixels);
}
