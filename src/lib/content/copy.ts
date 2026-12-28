import { bi, same } from './bi.ts';

/** Page copy outside the projects. */
export const copy = {
	nav: {
		work: bi('Work', 'Lavori'),
		path: bi('Path', 'Percorso'),
		play: bi('Play', 'Gioca'),
		hi: bi('Say hello', 'Scrivimi')
	},
	burgerAria: bi('Open menu', 'Apri il menu'),
	carouselPrevAria: bi('Scroll left', 'Scorri a sinistra'),
	carouselNextAria: bi('Scroll right', 'Scorri a destra'),
	themeToggleAria: bi('Switch between light and dark', 'Passa da chiaro a scuro e viceversa'),
	/** shows the language you would switch TO */
	langToggle: bi('IT', 'EN'),
	langToggleAria: bi("Passa all'italiano", 'Switch to English'),
	hero: {
		title: bi(
			'I lead projects. I never stopped building.',
			'Guido progetti. Non ho mai smesso di costruire.'
		),
		lede: bi(
			'I’m Giuseppe D’Agostino. I bring systems from idea to production: AI agents, embedded devices, distributed software. With my hands still on them.',
			'Sono Giuseppe D’Agostino. Porto sistemi dall’idea alla produzione: agenti AI, dispositivi embedded, software distribuito. Con le mani ancora in pasta.'
		),
		location: bi('Rome, full remote', 'Roma, full remote'),
		work: bi('See the work', 'Guarda i lavori'),
		nextForm: bi('Change the shape', 'Cambia forma'),
		/** wraps around the rings: keep the trailing spaces */
		rings: bi('TAKE IT APART  CHANGE IT  BUILD IT  ', 'SMONTALO  MODIFICALO  COSTRUISCILO  '),
		console: [
			bi('$ take it apart', '$ smontalo'),
			bi('  how does it work?', '  come funziona?'),
			bi('$ change it', '$ modificalo'),
			bi('  what if it did this?', '  e se facesse così?'),
			bi('$ build it', '$ costruiscilo'),
			bi('  now it exists.', '  adesso esiste.')
		]
	},
	path: {
		title: bi('How I got here', 'Come ci sono arrivato'),
		steps: [
			{
				word: bi('Take apart', 'Smontare'),
				text: bi(
					'It started with taking things apart, because I wanted to know how they worked.',
					'Ho iniziato smontando le cose, perché volevo capire come funzionavano.'
				)
			},
			{
				word: bi('Modify', 'Modificare'),
				text: bi(
					'Then I changed them: game mods, software bent into doing something it wasn’t made for.',
					'Poi le ho modificate: mod per giochi, software piegato a fare cose per cui non era nato.'
				)
			},
			{
				word: bi('Create', 'Creare'),
				text: bi(
					'Studying turned a passion into tools. I started making things of my own.',
					'Gli studi hanno trasformato la passione in strumenti. E ho iniziato a creare cose mie.'
				)
			},
			{
				word: bi('Multiply', 'Moltiplicare'),
				text: bi(
					'Then AI agents arrived, and I learned to run them like a team: a clear brief, written rules, evidence before anything ships.',
					'Poi sono arrivati gli agenti AI, e ho imparato a guidarli come un team: obiettivi chiari, regole scritte, prove prima di ogni rilascio.'
				)
			}
		],
		chartTitle: bi('My commits per month, 2026', 'I miei commit al mese, 2026'),
		chartNote: bi(
			'14,603 commits across my repositories up to 28 December; 70% co-signed by an AI agent. Volume isn’t quality: tests, reviews and release gates are there for that.',
			'14.603 commit nei miei repository fino al 28 dicembre; il 70% co-firmato da un agente AI. Il volume non è qualità: per quella ci sono test, revisioni e controlli di rilascio.'
		)
	},
	work: {
		title: bi('Selected work', 'Lavori scelti'),
		desc: bi(
			'Five systems, each with its architecture, its numbers and what it can’t do yet.',
			'Cinque sistemi, ognuno con la sua architettura, i suoi numeri e quello che ancora non sa fare.'
		),
		read: bi('Read the case', 'Leggi il caso')
	},
	builds: {
		title: bi('Also running', 'Anche in funzione'),
		desc: bi(
			'Tools I built because the ready-made one was too slow, too rigid, or missing.',
			'Strumenti nati perché quello già pronto era troppo lento, troppo rigido, o non c’era.'
		)
	},
	open: {
		title: same('Open source'),
		desc: bi(
			'Code you can read. Some of it is ours, some builds on other people’s work, and says so.',
			'Codice che puoi leggere. In parte nostro, in parte costruito sul lavoro di altri, e lo diciamo.'
		)
	},
	playgrounds: {
		title: bi('Playgrounds', 'Campi da gioco'),
		desc: bi(
			'Live in your browser. Go in and break something.',
			'Live nel browser. Entra e rompi qualcosa.'
		)
	},
	vision: {
		quote: bi(
			'Nobody wakes up wanting to learn a new interface.',
			'Nessuno si sveglia con la voglia di imparare una nuova interfaccia.'
		),
		body: bi(
			'Technology should adapt to people. Model the system on the human who lives with it: their habits, their rhythm, what they care about. Apps, devices, homes and business processes are all part of the interface. Quiet when they’re busy, there when they’re not. Think houseplant: it grows toward you.',
			'La tecnologia dovrebbe adattarsi alle persone. Modella il sistema su chi ci vive insieme: le sue abitudini, il suo ritmo, ciò che gli sta a cuore. App, dispositivi, case e processi aziendali fanno tutti parte dell’interfaccia. In silenzio quando è occupato, presente quando non lo è. Pensa a una pianta d’appartamento: cresce verso di te.'
		)
	},
	product: {
		back: bi('All work', 'Tutti i lavori'),
		soon: bi('Screenshot coming', 'Screenshot in arrivo'),
		next: bi('Next', 'Prossimo')
	},
	footer: {
		title: bi('Got something to take apart?', 'Hai qualcosa da smontare?'),
		/** wraps around the rings: keep the trailing spaces */
		rings: bi('LET’S TAKE IT APART TOGETHER  ', 'SMONTIAMOLO INSIEME  '),
		play: bi('Just curious', 'Solo curiosità'),
		business: bi('Let’s talk work', 'Parliamo di lavoro'),
		reveal: bi('Show the address', 'Mostra l’indirizzo'),
		signature: same('Giuseppe D’Agostino')
	}
};

/** Commits per month in 2026, counted from the local repositories on 28 December. */
export const commits: { month: string; count: number }[] = [
	{ month: '02', count: 7 },
	{ month: '03', count: 50 },
	{ month: '04', count: 170 },
	{ month: '05', count: 341 },
	{ month: '06', count: 591 },
	{ month: '07', count: 1185 },
	{ month: '08', count: 676 },
	{ month: '09', count: 3463 },
	{ month: '10', count: 3005 },
	{ month: '11', count: 3602 },
	{ month: '12', count: 1513 }
];
