// Each UART block contains 256 mono frames. Older firmware uses unsigned
// bytes. PCM16 frames are signed little-endian words at the same rate.
export function decodePCM(chunks, samples) {
  let index = 0;
  for (const chunk of chunks) {
    const wide = chunk.length === 1024;
    for (let i = 0; i < chunk.length; i += wide ? 4 : 2) {
      const lo = Number.parseInt(chunk.slice(i, i + 2), 16);
      const hi = wide ? Number.parseInt(chunk.slice(i + 2, i + 4), 16) : 0;
      const word = lo | (hi << 8);
      samples[index++] = wide ? (word >= 32768 ? word - 65536 : word) / 32768 : (lo - 128) / 128;
    }
  }
}
