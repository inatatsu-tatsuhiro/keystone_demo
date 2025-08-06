// Global type declarations for polyfills

declare global {
  var Buffer: typeof import('buffer').Buffer;
  var process: typeof import('process');
  var global: typeof globalThis;
}

export {};