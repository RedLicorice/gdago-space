import { bi } from '../bi.ts';
import type { Product } from '../types.ts';

/** How every case study ends. The address is only assembled on click, in the footer. */
export const closing: Product['closing'] = {
	title: bi('Want the details?', 'Vuoi i dettagli?'),
	ctas: [{ label: bi('Write to me', 'Scrivimi'), href: '#hello' }]
};
