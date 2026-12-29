import { bi, same } from '../bi.ts';
import { closing } from './shared.ts';
import type { CaseStudy, Picture } from '../types.ts';

const street: Picture = {
	src: '/img/homeflow-street.webp',
	alt: bi(
		'A city street rebuilt in 3D around the project',
		'Una strada di città ricostruita in 3D attorno al progetto'
	),
	width: 1280,
	height: 800,
	credit: bi('Map data © OpenStreetMap contributors', 'Dati © OpenStreetMap contributors')
};

export const homeflow: CaseStudy = {
	slug: 'homeflow',
	name: 'HomeFlow',
	tags: ['PropTech', 'BIM / IFC', 'Computer vision', 'MCP agents', 'Design collaboration'],
	scene: 'house',
	form: 'house',
	rings: bi('HOMEFLOW  FROM THE PLAN TO THE HOUSE  ', 'HOMEFLOW  DALLA PIANTA ALLA CASA  '),
	cover: street,
	desc: bi(
		'From a floor plan to a furnished house you can walk through, made with a designer for the people who design homes.',
		'Da una planimetria a una casa arredata in cui camminare, fatta con un designer per chi le case le progetta.'
	),
	status: bi('Online, in development', 'Online, in sviluppo'),
	product: {
		headline: bi(
			'Upload the plan. Walk through the house.',
			'Carichi la planimetria. Entri in casa.'
		),
		subtitle: bi(
			'HomeFlow reads a floor plan, builds it in 3D, furnishes it from supplier catalogues and hands it to the client as a place to visit.',
			'HomeFlow legge una planimetria, la costruisce in 3D, la arreda con i cataloghi dei fornitori e la consegna al cliente come un luogo da visitare.'
		),
		ctas: [],
		sections: [
			{
				kind: 'flow',
				title: bi('One flow, from paper to handover', 'Un flusso solo, dalla carta alla consegna'),
				steps: [
					{
						name: bi('Read', 'Lettura'),
						text: bi(
							'Computer vision finds the walls, a vision model can correct the result, two known points set the scale.',
							'La computer vision trova i muri, un modello visivo può correggere il risultato, due punti noti fissano la scala.'
						)
					},
					{
						name: bi('Correct', 'Correzione'),
						text: bi(
							'In 2D or in 3D, on the desktop or on a phone.',
							'In 2D o in 3D, al computer o dal telefono.'
						)
					},
					{
						name: bi('Furnish', 'Arredo'),
						text: bi(
							'Supplier catalogues, moodboards and parametric furniture that adapts to the wall.',
							'Cataloghi dei fornitori, moodboard e mobili parametrici che si adattano alla parete.'
						)
					},
					{
						name: bi('Present', 'Presentazione'),
						text: bi(
							'The client walks in and opens the card of each item.',
							'Il cliente entra e apre la scheda di ogni oggetto.'
						)
					},
					{
						name: bi('Hand over', 'Consegna'),
						text: bi(
							'An image of the plan, or IFC: the open format of the building industry.',
							'Un’immagine della pianta, o IFC: il formato aperto dell’edilizia.'
						)
					}
				]
			},
			{
				kind: 'gallery',
				title: bi('In the browser', 'Nel browser'),
				shots: [
					{
						shape: 'tall',
						caption: bi('The editor on a phone', 'L’editor sul telefono'),
						picture: {
							src: '/img/homeflow-phone.webp',
							alt: bi(
								'A 3D apartment in the HomeFlow editor on a phone',
								'Un appartamento in 3D nell’editor di HomeFlow sul telefono'
							),
							width: 780,
							height: 1560
						}
					},
					{
						shape: 'wide',
						caption: bi(
							'The street outside. Map data © OpenStreetMap contributors',
							'La strada fuori. Dati © OpenStreetMap contributors'
						),
						picture: street
					},
					{
						shape: 'wide',
						caption: bi(
							'The neighbourhood. Map data © OpenStreetMap contributors',
							'Il quartiere. Dati © OpenStreetMap contributors'
						),
						picture: {
							src: '/img/homeflow-map.webp',
							alt: bi(
								'A residential area by the water seen from above in 3D',
								'Un quartiere residenziale sull’acqua visto dall’alto in 3D'
							),
							width: 1280,
							height: 800
						}
					}
				]
			},
			{
				kind: 'metrics',
				items: [
					{
						value: same('37'),
						label: bi('parametric furniture generators', 'generatori di mobili parametrici')
					},
					{
						value: same('20'),
						label: bi(
							'tools an AI agent can use, with permission',
							'strumenti a disposizione di un agente AI, con il permesso'
						)
					},
					{
						value: same('195'),
						label: bi('automated tests, all passing', 'test automatici, tutti superati')
					}
				]
			},
			{
				kind: 'story',
				title: bi('A designer at the table', 'Un designer al tavolo'),
				body: [
					bi(
						'The flow follows the way a designer works, so a designer is part of the conversation. What we hear goes into a shared record, and from there into the product: the way the interface moves is the first example.',
						'Il flusso segue il modo di lavorare di un designer, quindi un designer fa parte della conversazione. Quello che ascoltiamo finisce in un registro comune e da lì nel prodotto: il modo in cui l’interfaccia si muove è il primo esempio.'
					),
					bi(
						'Development runs with Claude Code under written rules: which checks must pass, where the brand lives, what gets updated with every change.',
						'Lo sviluppo procede con Claude Code e regole scritte: quali controlli devono passare, dove sta il marchio, cosa si aggiorna a ogni modifica.'
					)
				]
			},
			{
				kind: 'features',
				title: bi('Who it connects', 'Chi mette in contatto'),
				items: [
					{
						name: bi('Interior design', 'Interior design'),
						text: bi(
							'Studios present a project their client can walk through, and change it in front of them.',
							'Gli studi presentano un progetto in cui il cliente può camminare, e lo cambiano davanti a lui.'
						)
					},
					{
						name: bi('Architecture and BIM', 'Architettura e BIM'),
						text: bi(
							'Real measurements and IFC export keep the work useful after the presentation.',
							'Misure reali ed esportazione IFC tengono utile il lavoro anche dopo la presentazione.'
						)
					},
					{
						name: bi('Furniture and finishes', 'Arredo e finiture'),
						text: bi(
							'Suppliers bring floors, doors and fixtures into the project while decisions are being made.',
							'I fornitori portano pavimenti, porte e arredi nel progetto mentre si decide.'
						)
					},
					{
						name: bi('Next door', 'I vicini di casa'),
						text: bi(
							'Real estate, renovation and facility management look at the same house, from other angles.',
							'Immobiliare, ristrutturazioni e facility management guardano la stessa casa da altri punti di vista.'
						)
					}
				]
			},
			{
				kind: 'story',
				title: bi('Where it stands', 'A che punto è'),
				body: [
					bi(
						'Online and still in development. Payments and email are missing, and automatic plan reading gives mixed results on real listings: that is why correcting by hand is a step of the flow, not an exception.',
						'Online e ancora in sviluppo. Mancano pagamenti ed email, e la lettura automatica dà risultati alterni sulle planimetrie vere: per questo la correzione a mano è un passo del flusso, non un’eccezione.'
					)
				]
			}
		],
		closing
	}
};
