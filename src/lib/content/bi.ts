import type { Bi } from './types.ts';

export const bi = (en: string, it: string): Bi => ({ en, it });

/** Same text in both languages: names, code, numbers. */
export const same = (text: string): Bi => ({ en: text, it: text });
