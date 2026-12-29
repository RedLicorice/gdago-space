import { bi, same } from '../bi.ts';
import { minervaRepos } from '../repos.ts';
import { closing } from './shared.ts';
import type { CaseStudy, Picture } from '../types.ts';

const photo: Picture = {
	src: '/img/minerva-mi10.webp',
	alt: bi(
		'The red glass back of a Xiaomi Mi 10, with its 108 MP camera',
		'Il retro in vetro rosso di uno Xiaomi Mi 10, con la fotocamera da 108 MP'
	),
	width: 1600,
	height: 1000
};

export const minerva: CaseStudy = {
	slug: 'minerva',
	name: 'Minerva',
	tags: ['Edge AI', 'Agentic', 'MCP', 'Linux kernel', 'Federation', 'Circular hardware'],
	scene: 'federation',
	form: 'owl',
	rings: bi('MINERVA  LISTENS  SEES  ACTS  ', 'MINERVA  ASCOLTA  VEDE  AGISCE  '),
	cover: photo,
	desc: bi(
		'Two phones headed for the bin, given a second life as AI agents. They listen, see, act with permission, and work as a federation.',
		'Due telefoni destinati alla spazzatura, con una seconda vita da agenti AI. Ascoltano, vedono, agiscono con il permesso, e lavorano in federazione.'
	),
	status: bi('Running on two phones', 'Attivo su due telefoni'),
	product: {
		headline: bi(
			'Two phones bound for the bin. Now they’re agents.',
			'Due telefoni da buttare. Adesso sono agenti.'
		),
		subtitle: bi(
			'Minerva is a Linux layer and a voice assistant that turn a discarded phone into a body for AI: senses, actuators and an event bus.',
			'Minerva è uno strato Linux e un assistente vocale che trasformano un telefono scartato in un corpo per l’AI: sensi, attuatori e un bus di eventi.'
		),
		ctas: [],
		sections: [
			{
				kind: 'metrics',
				items: [
					{
						value: same('60'),
						label: bi(
							'phone tools an agent can use',
							'strumenti del telefono a disposizione di un agente'
						)
					},
					{
						value: same('22 tok/s'),
						label: bi(
							'1B-parameter language model on the Mi 10’s own GPU',
							'modello linguistico da 1 miliardo di parametri sulla GPU del Mi 10'
						)
					},
					{
						value: same('67 ms'),
						label: bi(
							'from camera frame to recognised object, on the older phone’s CPU',
							'dall’immagine all’oggetto riconosciuto, sulla CPU del telefono più vecchio'
						)
					},
					{ value: bi('1,990', '1.990'), label: bi('Go test functions', 'funzioni di test in Go') }
				]
			},
			{
				kind: 'gallery',
				title: bi('On the devices', 'Sui dispositivi'),
				shots: [
					{
						shape: 'wide',
						caption: bi('Mi 10, 108 MP camera', 'Mi 10, fotocamera da 108 MP'),
						picture: photo
					},
					{
						shape: 'tall',
						caption: bi('Home screen, marble', 'Schermata home, marmo'),
						picture: {
							src: '/img/minerva-marble.webp',
							alt: bi(
								'Minerva home screen on a marble background',
								'Schermata home di Minerva su sfondo marmo'
							),
							width: 720,
							height: 1600
						}
					},
					{
						shape: 'tall',
						caption: bi('Home screen, forest', 'Schermata home, foresta'),
						picture: {
							src: '/img/minerva-forest.webp',
							alt: bi(
								'Minerva home screen on a dark green background',
								'Schermata home di Minerva su sfondo verde scuro'
							),
							width: 720,
							height: 1600
						}
					}
				]
			},
			{
				kind: 'story',
				title: bi('Hardware nobody wanted', 'Hardware che nessuno voleva'),
				body: [
					bi(
						'A POCO X3 NFC and a Xiaomi Mi 10. Each has a processor, five cameras, microphones, radios, a battery and a screen: most of what an edge device needs, already paid for and already manufactured.',
						'Un POCO X3 NFC e uno Xiaomi Mi 10. Ognuno ha un processore, cinque fotocamere, microfoni, radio, batteria e schermo: quasi tutto ciò che serve a un dispositivo edge, già pagato e già prodotto.'
					),
					bi(
						'We put Linux on them, brought up cameras, GPU, audio DSP and fingerprint reader, then gave them something to do.',
						'Ci abbiamo messo Linux, abbiamo fatto funzionare fotocamere, GPU, DSP audio e lettore d’impronte, e poi abbiamo dato loro qualcosa da fare.'
					)
				]
			},
			{
				kind: 'flow',
				title: bi('A voice harness of our own', 'Un harness vocale scritto da noi'),
				steps: [
					{
						name: bi('Wake', 'Risveglio'),
						text: bi(
							'On the POCO the wake word runs on the audio DSP, with the main processor’s microphone closed.',
							'Sul POCO la parola di attivazione gira sul DSP audio, con il microfono del processore principale chiuso.'
						)
					},
					{
						name: bi('Listen', 'Ascolto'),
						text: bi(
							'Voice detection, then a chain of interchangeable recognisers, on the device or in the cloud. Italian and English.',
							'Rilevamento della voce, poi una catena di riconoscitori intercambiabili, sul dispositivo o in cloud. Italiano e inglese.'
						)
					},
					{
						name: bi('Decide', 'Decisione'),
						text: bi(
							'The agent plans the turn, picks its tools and passes through the permission layer.',
							'L’agente pianifica il turno, sceglie gli strumenti e passa dallo strato dei permessi.'
						)
					},
					{
						name: bi('Answer', 'Risposta'),
						text: bi(
							'It speaks, and you can interrupt it: echo cancellation and a voiceprint tell you apart from itself.',
							'Parla, e puoi interromperlo: cancellazione dell’eco e impronta vocale distinguono la tua voce dalla sua.'
						)
					}
				]
			},
			{
				kind: 'features',
				title: bi('Governance first', 'Prima di tutto, governance'),
				items: [
					{
						name: bi('Human in the loop', 'Human in the loop'),
						text: bi(
							'An action that needs approval waits for a fingerprint or PIN on the phone. Typing “yes” in a chat never counts.',
							'Un’azione da approvare aspetta impronta o PIN sul telefono. Scrivere “sì” in chat non vale mai.'
						)
					},
					{
						name: bi('One gate for every tool', 'Un solo varco per gli strumenti'),
						text: bi(
							'Phone tools, scripts and MCP servers go through the same permission engine before they run, and every decision is logged.',
							'Strumenti del telefono, script e server MCP passano dallo stesso motore dei permessi prima di partire, e ogni decisione resta nel registro.'
						)
					},
					{
						name: bi('Fail-safe rules', 'Regole fail-safe'),
						text: bi(
							'Hard limits, then the owner’s rules, then a classifier. If the classifier fails, the agent asks.',
							'Limiti fissi, poi le regole del proprietario, poi un classificatore. Se il classificatore non risponde, l’agente chiede.'
						)
					},
					{
						name: bi('Federated by design', 'Federazione by design'),
						text: bi(
							'Nodes join an encrypted overlay with certificates we issue. Memory replicates, and work moves to the device best placed to do it.',
							'I nodi entrano in una rete cifrata con certificati emessi da noi. La memoria si replica e il lavoro va al dispositivo più adatto.'
						)
					}
				]
			},
			{
				kind: 'repos',
				title: bi('Down to the kernel', 'Fino al kernel'),
				repos: minervaRepos
			},
			{
				kind: 'story',
				title: bi('Where it stands', 'A che punto è'),
				body: [
					bi(
						'A working lab system, built in six weeks. There is no SIM in either phone, so cellular calls are untested. Local models this small aren’t good enough to drive the tools, so the decisions use larger ones.',
						'Un sistema di laboratorio funzionante, costruito in sei settimane. Nessuno dei due telefoni ha una SIM, quindi le chiamate cellulari non sono provate. Modelli locali così piccoli non bastano per usare gli strumenti: per decidere ne servono di più grandi.'
					),
					bi(
						'It stands on Debian, Mobian, Phosh and the kernel work of their communities.',
						'Si appoggia a Debian, Mobian, Phosh e al lavoro sul kernel delle loro comunità.'
					)
				]
			}
		],
		closing
	}
};
