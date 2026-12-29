import { bi, same } from '../bi.ts';
import { closing } from './shared.ts';
import type { CaseStudy, Picture } from '../types.ts';

const view = (name: string, en: string, it: string): Picture => ({
	src: `/img/aigod-${name}.webp`,
	alt: bi(en, it),
	width: 1600,
	height: 900
});
const aeterna = view(
	'aeterna',
	'A gothic cathedral over the market square of Aeterna',
	'Una cattedrale gotica sulla piazza del mercato di Aeterna'
);

export const aiGod: CaseStudy = {
	slug: 'ai-god',
	name: 'AI-God',
	tags: ['RAG', 'LLM guardrails', 'Intent routing', 'FinOps', 'Real-time 3D'],
	scene: 'world',
	form: 'planet',
	rings: bi('AI-GOD  A LIVING WORLD  ', 'AI-GOD  UN MONDO VIVO  '),
	cover: aeterna,
	desc: bi(
		'An online 3D world in the browser, with a resident AI that answers from the game’s own knowledge and spends a model call only when it has to.',
		'Un mondo 3D online nel browser, con un’AI residente che risponde dalla conoscenza del gioco e chiama un modello solo quando serve.'
	),
	status: bi('Live, in development', 'Online, in sviluppo'),
	product: {
		headline: bi(
			'A living world, and an AI that follows the rules.',
			'Un mondo vivo, e un’AI che rispetta le regole.'
		),
		subtitle: bi(
			'A 3D online RPG that runs in the browser on an authoritative server. The Maker, its resident AI, talks to players without being able to change the world on a whim.',
			'Un RPG 3D online che gira nel browser su un server autoritativo. Il Maker, la sua AI residente, parla con i giocatori senza poter cambiare il mondo a piacere.'
		),
		ctas: [],
		sections: [
			{
				kind: 'metrics',
				items: [
					{
						value: same('628'),
						label: bi(
							'knowledge entries the AI answers from',
							'voci di conoscenza da cui l’AI risponde'
						)
					},
					{
						value: same('200k'),
						label: bi(
							'tokens a day: the default spending cap',
							'token al giorno: il tetto di spesa predefinito'
						)
					},
					{ value: bi('~2,200', '~2.200'), label: bi('automated tests', 'test automatici') },
					{
						value: same('763 MB'),
						label: bi(
							'peak browser memory, under a 1,000 MB release limit',
							'picco di memoria nel browser, sotto un limite di rilascio di 1.000 MB'
						)
					}
				]
			},
			{
				kind: 'gallery',
				title: bi('Places', 'Luoghi'),
				shots: [
					{ shape: 'wide', caption: same('Aeterna'), picture: aeterna },
					{
						shape: 'wide',
						caption: same('Zion'),
						picture: view(
							'zion',
							'A dark tower lit in cyan at the centre of Zion',
							'Una torre scura illuminata di ciano al centro di Zion'
						)
					},
					{
						shape: 'wide',
						caption: same('Stonestep'),
						picture: view(
							'stonestep',
							'The village square of Stonestep, with a well',
							'La piazza del villaggio di Stonestep, con un pozzo'
						)
					},
					{
						shape: 'wide',
						caption: same('Sunscorch'),
						picture: view(
							'sunscorch',
							'Golden domes and market stalls in the desert town of Sunscorch',
							'Cupole dorate e bancarelle nella città desertica di Sunscorch'
						)
					}
				]
			},
			{
				kind: 'flow',
				title: bi('From question to grounded answer', 'Dalla domanda alla risposta fondata'),
				steps: [
					{
						name: same('Intent'),
						text: bi(
							'A small classifier understands what the player wants. No language model, no cost.',
							'Un piccolo classificatore capisce cosa vuole il giocatore. Nessun modello linguistico, nessun costo.'
						)
					},
					{
						name: same('Retrieval'),
						text: bi(
							'Lexical ranking finds the four best entries in the game’s knowledge base. Some answers end here.',
							'Un ranking lessicale trova le quattro voci migliori nella base di conoscenza. Alcune risposte si chiudono qui.'
						)
					},
					{
						name: same('Generation'),
						text: bi(
							'If words are still needed, a model writes them. Providers are interchangeable, with a fallback chain.',
							'Se servono ancora parole, le scrive un modello. I provider sono intercambiabili, con una catena di riserva.'
						)
					},
					{
						name: same('Guardrails'),
						text: bi(
							'Sources only, a hard length limit, and no authority over accounts or the world.',
							'Solo dalle fonti, lunghezza limitata, e nessuna autorità su account o mondo di gioco.'
						)
					}
				]
			},
			{
				kind: 'features',
				title: bi('Style as a retrieval problem', 'Lo stile come problema di retrieval'),
				items: [
					{
						name: bi('RAG for art direction', 'RAG per la direzione artistica'),
						text: bi(
							'Developed on Nekomon, a sister game: every new asset starts from the closest accepted artwork, retrieved by tag and handed to the generator as reference, with prompts built from the design docs.',
							'Sviluppato su Nekomon, un gioco fratello: ogni nuovo asset parte dalle opere approvate più vicine, recuperate per tag e passate al generatore come riferimento, con prompt costruiti dai documenti di design.'
						)
					},
					{
						name: bi('People approve', 'Approvano le persone'),
						text: bi(
							'Nothing becomes a 3D model without a human yes. Of 228 plates, 41 made it.',
							'Niente diventa un modello 3D senza il sì di una persona. Su 228 tavole, ne sono passate 41.'
						)
					},
					{
						name: bi('Rules as code', 'Regole come codice'),
						text: bi(
							'The art handbook became automatic checks: fifteen numbered rules in the 2D era, and the same idea now guards the 3D releases.',
							'Il manuale artistico è diventato controlli automatici: quindici regole numerate nell’era 2D, e la stessa idea oggi protegge i rilasci 3D.'
						)
					}
				]
			},
			{
				kind: 'features',
				title: bi('Optimised where it costs', 'Ottimizzato dove costa'),
				items: [
					{
						name: bi('Spend', 'Spesa'),
						text: bi(
							'Daily token budget, answer cache, cooldown on failing providers, a deadline on every chain of calls.',
							'Budget giornaliero di token, cache delle risposte, pausa per i provider in errore, una scadenza su ogni catena di chiamate.'
						)
					},
					{
						name: bi('Performance', 'Prestazioni'),
						text: bi(
							'Imported models are about ten times lighter than their source.',
							'I modelli importati pesano circa dieci volte meno dell’originale.'
						)
					},
					{
						name: bi('Release gate', 'Controllo di rilascio'),
						text: bi(
							'Types, pages and memory are checked before every release. Over the limit, it doesn’t ship.',
							'Tipi, pagine e memoria sono controllati prima di ogni rilascio. Se sfora, non esce.'
						)
					}
				]
			},
			{
				kind: 'story',
				title: bi('What comes next', 'Cosa viene dopo'),
				body: [
					bi(
						'The AI architecture is the next thing under review. Retrieval works on words, so it is strongest in English and weak elsewhere: that is the first limit to remove.',
						'L’architettura AI è la prossima cosa da rivedere. Il retrieval lavora sulle parole, quindi è forte in inglese e debole nelle altre lingue: è il primo limite da togliere.'
					)
				]
			}
		],
		closing
	}
};
