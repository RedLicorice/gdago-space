import type { FormName } from '#lib/gfx/heroShader.ts';

export type Lang = 'en' | 'it';

/** A string in every supported language. May contain trusted inline HTML. */
export type Bi = Record<Lang, string>;

/** The animated character drawings in `gfx/ascii.ts`. */
export type SceneName = 'federation' | 'world' | 'dial' | 'packets' | 'house';

export interface Cta {
	label: Bi;
	href: string;
	/** opens in a new tab */
	external?: boolean;
}

export interface Feature {
	name: Bi;
	text: Bi;
}

export interface Metric {
	value: Bi;
	label: Bi;
}

export interface Picture {
	src: string;
	alt: Bi;
	width: number;
	height: number;
	/** source or licence line, shown wherever the picture stands without a caption */
	credit?: Bi;
}

/** A screenshot slot. Without `picture` the gallery draws a placeholder frame. */
export interface Shot {
	caption: Bi;
	shape: 'wide' | 'tall';
	picture?: Picture;
}

/** A public repository. */
export interface Repo {
	name: string;
	href: string;
	/** SPDX identifier */
	licence: string;
	text: Bi;
}

/** The blocks a product page is composed of, rendered in order. */
export type ProductSection =
	| { kind: 'story'; title: Bi; body: Bi[] }
	| { kind: 'features'; title: Bi; items: Feature[] }
	/** steps that happen in this order */
	| { kind: 'flow'; title: Bi; steps: Feature[] }
	| { kind: 'metrics'; items: Metric[] }
	| { kind: 'gallery'; title: Bi; shots: Shot[] }
	| { kind: 'repos'; title: Bi; repos: Repo[] };

export interface Product {
	headline: Bi;
	subtitle: Bi;
	/** first is the primary button */
	ctas: Cta[];
	sections: ProductSection[];
	closing: { title: Bi; ctas: Cta[] };
}

export interface Project {
	/** stable id, also the product-page route segment */
	slug: string;
	name: string;
	/** public link; absent = running but not public */
	href?: string;
	tags: string[];
	desc: Bi;
	status: Bi;
	/** when present the card links to the product page /<slug>/ instead of `href` */
	product?: Product;
	scene?: SceneName;
	cover?: Picture;
}

/** A project with its own full-width block on the home page. */
export interface CaseStudy extends Project {
	product: Product;
	scene: SceneName;
	/** what the liquid metal in the hero turns into for this project */
	form: FormName;
	/** the words around that form, uppercase; keep the trailing spaces */
	rings: Bi;
}
