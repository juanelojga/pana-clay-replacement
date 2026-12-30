import type { Invoke } from './src/dev/mock-sdk';
export function mockHost(): {
  invoke: Invoke;
  asGuest: (email: string, permission?: 'read' | 'write') => Invoke;
  close: () => void;
};
export function mockPlugin(): import('vite').Plugin;
