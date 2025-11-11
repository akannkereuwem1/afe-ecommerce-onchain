// Polyfills for Node.js modules - must run before any other imports
import { Buffer } from 'buffer';
import process from 'process';

// Make Buffer available globally
if (typeof window !== 'undefined') {
  (window as any).Buffer = Buffer;
}
if (typeof globalThis !== 'undefined') {
  (globalThis as any).Buffer = Buffer;
}
if (typeof global !== 'undefined') {
  (global as any).Buffer = Buffer;
}

// Make process available globally
if (typeof window !== 'undefined') {
  (window as any).process = process;
}
if (typeof globalThis !== 'undefined') {
  (globalThis as any).process = process;
}

export { Buffer, process };

