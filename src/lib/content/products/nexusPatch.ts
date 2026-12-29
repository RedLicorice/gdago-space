import { bi, same } from '../bi.ts';
import { closing } from './shared.ts';
import type { CaseStudy } from '../types.ts';

export const nexusPatch: CaseStudy = {
	slug: 'nexus-patch',
	name: 'Nexus Patch System',
	tags: ['Distributed', 'Resilience', 'Performance', 'Zero-downtime publishing', 'OAuth2'],
	scene: 'packets',
	form: 'blocks',
	rings: bi(
		'NEXUS PATCH  FIND THE ROUTE  VERIFY EVERY BYTE  ',
		'NEXUS PATCH  TROVA LA ROTTA  VERIFICA OGNI BYTE  '
	),
	desc: bi(
		'Software delivery for a live game client: it finds the fast route, verifies every byte, and never publishes half a build.',
		'Distribuzione software per il client di un gioco online: trova la rotta veloce, verifica ogni byte e non pubblica mai una build a metà.'
	),
	status: bi('In production', 'In produzione'),
	product: {
		headline: bi(
			'Two gigabytes, even on a bad route.',
			'Due gigabyte, anche su una rotta pessima.'
		),
		subtitle: bi(
			'A patch server, a desktop patcher and a publishing tool that keep a live game client up to date, wherever the player connects from.',
			'Un server di patch, un patcher desktop e uno strumento di pubblicazione che tengono aggiornato il client di un gioco online, da qualunque rete arrivi il giocatore.'
		),
		ctas: [],
		sections: [
			{
				kind: 'metrics',
				items: [
					{
						value: same('2 GB+'),
						label: bi(
							'client update delivered in about two and a half minutes',
							'di aggiornamento consegnati in circa due minuti e mezzo'
						)
					},
					{
						value: same('68 kB/s'),
						label: bi(
							'on one network address, for some providers…',
							'su un indirizzo di rete, con alcuni provider…'
						)
					},
					{
						value: same('23 MB/s'),
						label: bi(
							'…on another, at the same moment. So the patcher chooses',
							'…su un altro, nello stesso momento. Così il patcher sceglie'
						)
					}
				]
			},
			{
				kind: 'flow',
				title: bi('One update, start to finish', 'Un aggiornamento, dall’inizio alla fine'),
				steps: [
					{
						name: bi('Compare', 'Confronto'),
						text: bi(
							'The client reads the server’s index and finds what changed. Unchanged files aren’t hashed again.',
							'Il client legge l’indice del server e trova cosa è cambiato. I file invariati non vengono ricalcolati.'
						)
					},
					{
						name: bi('Download', 'Download'),
						text: bi(
							'Several files at once, on the route that is actually fast.',
							'Più file insieme, sulla rotta che è davvero veloce.'
						)
					},
					{
						name: bi('Verify', 'Verifica'),
						text: bi(
							'Each file must match its SHA-256 fingerprint, or it is thrown away.',
							'Ogni file deve corrispondere alla sua impronta SHA-256, altrimenti viene scartato.'
						)
					},
					{
						name: bi('Swap', 'Sostituzione'),
						text: bi(
							'Only then does it take the place of the old one, with a rename on the same disk.',
							'Solo allora prende il posto del vecchio, con una rinomina sullo stesso disco.'
						)
					}
				]
			},
			{
				kind: 'features',
				title: bi('Built for bad days', 'Pensato per le giornate storte'),
				items: [
					{
						name: bi('Adaptive routing', 'Instradamento adattivo'),
						text: bi(
							'A slow download probes the other addresses while it keeps going, and moves only to one at least twice as fast. The good route is remembered for next time.',
							'Un download lento sonda gli altri indirizzi mentre continua, e si sposta solo su uno almeno due volte più veloce. La rotta buona viene ricordata.'
						)
					},
					{
						name: bi('Atomic publishing', 'Pubblicazione atomica'),
						text: bi(
							'While a new build uploads, players keep receiving the previous one. The switch happens when everything is there.',
							'Mentre si carica una nuova build, i giocatori ricevono ancora la precedente. Il cambio avviene quando c’è tutto.'
						)
					},
					{
						name: bi('Remote kill switch', 'Interruttore remoto'),
						text: bi(
							'A routing decision can be reversed from the server, without shipping a new client.',
							'Una scelta di instradamento si annulla dal server, senza distribuire un nuovo client.'
						)
					}
				]
			},
			{
				kind: 'features',
				title: bi('Four parts, one contract', 'Quattro parti, un contratto'),
				items: [
					{
						name: bi('Server', 'Server'),
						text: bi(
							'Python and FastAPI, with release channels, an OpenAPI description and OAuth2 tokens renewed before they expire.',
							'Python e FastAPI, con canali di rilascio, descrizione OpenAPI e token OAuth2 rinnovati prima della scadenza.'
						)
					},
					{
						name: bi('Patcher and launcher', 'Patcher e launcher'),
						text: bi(
							'C# and .NET. Speed and time left are always on screen, and it waits for open games before touching files.',
							'C# e .NET. Velocità e tempo rimasto sempre visibili, e aspetta la chiusura del gioco prima di toccare i file.'
						)
					},
					{
						name: bi('Publishing tool', 'Strumento di pubblicazione'),
						text: bi(
							'Separate development and production, retries failed uploads, and also runs without a window for automation.',
							'Sviluppo e produzione separati, riprova gli invii falliti, e gira anche senza finestra per l’automazione.'
						)
					}
				]
			},
			{
				kind: 'story',
				title: bi('Small changes, felt by everyone', 'Piccole modifiche, sentite da tutti'),
				body: [
					bi(
						'Most of the speed came from measuring: a cache of fingerprints, larger sequential reads, fewer progress updates flooding the interface. None of it is visible. The wait is.',
						'Gran parte della velocità è arrivata misurando: una cache delle impronte, letture sequenziali più grandi, meno aggiornamenti a intasare l’interfaccia. Niente di tutto questo si vede. L’attesa sì.'
					)
				]
			}
		],
		closing
	}
};
