import React from 'react';

// A small QR code writer for class links: version 4, error correction L, up to 78 bytes, mask 0.
const SIZE = 33;
const DATA = 80;
const CHECK = 20;

/** Reed-Solomon check bytes over GF(256). */
function checkBytes(data: number[]): number[] {
  const multiply = (a: number, b: number) => {
    let product = 0;
    for (let i = 7; i >= 0; i--) {
      product = (product << 1) ^ ((product >>> 7) * 0x11d);
      product ^= ((b >>> i) & 1) * a;
    }
    return product;
  };
  const divisor: number[] = [...Array(CHECK - 1).fill(0), 1];
  let root = 1;
  for (let i = 0; i < CHECK; i++) {
    for (let j = 0; j < CHECK; j++) divisor[j] = multiply(divisor[j], root) ^ (divisor[j + 1] ?? 0);
    root = multiply(root, 2);
  }
  const rest: number[] = Array(CHECK).fill(0);
  for (const byte of data) {
    const factor = byte ^ rest.shift()!;
    rest.push(0);
    divisor.forEach((d, i) => (rest[i] ^= multiply(d, factor)));
  }
  return rest;
}

/** Rows of dark (true) and light modules, or null when the text is too long. */
export function qrModules(text: string): boolean[][] | null {
  const bytes = Array.from(new TextEncoder().encode(text));
  if (bytes.length > DATA - 2) return null;
  const bits = [0b0100, ...[bytes.length >> 4, bytes.length & 15], ...bytes.flatMap((b) => [b >> 4, b & 15]), 0];
  const data: number[] = [];
  for (let i = 0; i < bits.length; i += 2) data.push((bits[i] << 4) | bits[i + 1]);
  for (let pad = 0xec; data.length < DATA; pad ^= 0xec ^ 0x11) data.push(pad);
  const stream = [...data, ...checkBytes(data)].flatMap((b) => Array.from({ length: 8 }, (_, i) => (b >> (7 - i)) & 1));

  const grid: (boolean | null)[][] = Array.from({ length: SIZE }, () => Array(SIZE).fill(null));
  const square = (row: number, col: number, radius: number, dark: (ring: number) => boolean) => {
    for (let y = -radius; y <= radius; y++) {
      for (let x = -radius; x <= radius; x++) {
        if (grid[row + y]?.[col + x] !== undefined) grid[row + y][col + x] = dark(Math.max(Math.abs(x), Math.abs(y)));
      }
    }
  };
  for (const [row, col] of [[3, 3], [3, SIZE - 4], [SIZE - 4, 3]]) square(row, col, 4, (ring) => ring !== 2 && ring !== 4);
  square(26, 26, 2, (ring) => ring !== 1);
  for (let i = 8; i < SIZE - 8; i++) grid[6][i] = grid[i][6] = i % 2 === 0;

  // Format: level L with mask 0, already encoded, written twice.
  const format = 0b111011111000100;
  const bit = (i: number) => ((format >> i) & 1) === 1;
  for (let i = 0; i < 15; i++) {
    if (i < 8) grid[8][SIZE - 1 - i] = bit(i);
    else grid[SIZE - 15 + i][8] = bit(i);
    if (i < 6) grid[i][8] = bit(i);
    else if (i < 8) grid[i + 1][8] = bit(i);
    else if (i === 8) grid[8][7] = bit(i);
    else grid[8][14 - i] = bit(i);
  }
  grid[SIZE - 8][8] = true;

  let next = 0;
  let up = true;
  for (let right = SIZE - 1; right > 0; right -= 2) {
    if (right === 6) right = 5;
    for (let i = 0; i < SIZE; i++) {
      const row = up ? SIZE - 1 - i : i;
      for (const col of [right, right - 1]) {
        if (grid[row][col] === null) grid[row][col] = ((stream[next++] ?? 0) === 1) !== ((row + col) % 2 === 0);
      }
    }
    up = !up;
  }
  return grid as boolean[][];
}

const QrCode = ({ text, label }: { text: string; label: string }) => {
  const modules = qrModules(text);
  if (!modules) return null;
  const path = modules.flatMap((row, y) => row.map((dark, x) => (dark ? `M${x + 4} ${y + 4}h1v1h-1z` : ''))).join('');
  return (
    <svg role="img" aria-label={label} viewBox={`0 0 ${SIZE + 8} ${SIZE + 8}`} shapeRendering="crispEdges" className="h-44 w-44 rounded-md border">
      <rect width="100%" height="100%" fill="#fff" />
      <path d={path} fill="#000" />
    </svg>
  );
};

export default QrCode;
