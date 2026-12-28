import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ensureDir, writeJsonFile } from "../../../scripts/lib/godot-cli.mjs";
import { makeTexture } from "./png.mjs";
import { sha256File } from "./evidence.mjs";

const TOOLS = path.dirname(fileURLToPath(import.meta.url));
const PROJECT = path.resolve(TOOLS, "..", "s2-web");

function writeTone(filePath, seconds = 0.25, sampleRate = 44100, frequency = 220) {
  const frames = Math.floor(seconds * sampleRate);
  const data = Buffer.alloc(frames * 2);
  for (let i = 0; i < frames; i += 1) {
    const envelope = Math.min(1, i / 400) * Math.min(1, (frames - i) / 400);
    const sample = Math.round(Math.sin((2 * Math.PI * frequency * i) / sampleRate) * 1000 * envelope);
    data.writeInt16LE(sample, i * 2);
  }
  const header = Buffer.alloc(44);
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + data.length, 4);
  header.write("WAVEfmt ", 8);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(sampleRate * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write("data", 36);
  header.writeUInt32LE(data.length, 40);
  fs.writeFileSync(filePath, Buffer.concat([header, data]));
}

export function generateS2Assets() {
  const assets = path.join(PROJECT, "assets");
  ensureDir(assets);
  const colors = [
    [228, 126, 86],
    [244, 193, 92],
    [105, 164, 150],
    [84, 128, 173],
    [185, 114, 148],
    [137, 155, 86],
  ];
  const files = [];
  colors.forEach((color, index) => {
    const target = path.join(assets, `spark_${index}.png`);
    fs.writeFileSync(target, makeTexture(512, 512, 101 + index * 17, color));
    files.push({ file: `spark_${index}.png`, bytes: fs.statSync(target).size, sha256: sha256File(target) });
  });
  const tonePath = path.join(assets, "tone.wav");
  writeTone(tonePath);
  files.push({ file: "tone.wav", bytes: fs.statSync(tonePath).size, sha256: sha256File(tonePath) });
  const manifest = {
    generated: "spikes/1d/tools/generate-s2-assets.mjs",
    license: "repository-original synthetic placeholder; no external asset",
    totalBytes: files.reduce((sum, entry) => sum + entry.bytes, 0),
    files,
  };
  writeJsonFile(path.join(assets, "asset-manifest.json"), manifest);
  return manifest;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const manifest = generateS2Assets();
  console.log(`Generated ${manifest.files.length} S2 placeholder assets (${manifest.totalBytes} bytes).`);
}
