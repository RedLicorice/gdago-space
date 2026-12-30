import { bi } from './bi.ts';
import { copy } from './copy.ts';
import { aiGod } from './products/aiGod.ts';
import { homeflow } from './products/homeflow.ts';
import { minerva } from './products/minerva.ts';
import { nexusPatch } from './products/nexusPatch.ts';
import { quizzer } from './products/quizzer.ts';
import { theBunker } from './products/theBunker.ts';
import { thingOs } from './products/thingOs.ts';
import type { FormName } from '#lib/gfx/heroShader.ts';
import type { Bi, CaseStudy, Project } from './types.ts';

const status = {
	runningNotPublic: bi('Running, not public', 'Attivo, non pubblico'),
	playIt: bi('Play it', 'Gioca'),
	tryIt: bi('Try it', 'Provalo'),
	seeMore: bi('See more', 'Scopri'),
	source: bi('Source on GitHub', 'Codice su GitHub')
};

/** "Selected work", in home-page order */
export const cases: CaseStudy[] = [minerva, aiGod, thingOs, nexusPatch, homeflow];

/** The forms the hero's metal goes through, in order. */
export const heroForms: { form: FormName; rings: Bi }[] = [
	{ form: 'console', rings: copy.hero.rings },
	{ form: 'prompt', rings: copy.hero.rings },
	...cases
];

/** "Also running" */
export const builds: Project[] = [
	{
		slug: 'the-bunker',
		name: 'The Bunker',
		tags: ['PWA', 'typescript', 'firestore', 'terraform'],
		desc: bi(
			'The booking app of a gym. Members reserve their classes from the phone, the owner sets the rules without a developer. From the first request to real members in about two weeks.',
			'L’app di prenotazione di una palestra. I clienti prenotano le lezioni dal telefono, il gestore cambia le regole senza uno sviluppatore. Dalla prima richiesta ai clienti veri in circa due settimane.'
		),
		status: status.seeMore,
		product: theBunker
	},
	{
		slug: 'quizzer',
		name: 'Quizzer',
		href: 'https://quizzer.gdago.space',
		tags: ['PWA', 'offline', 'exam sim', 'react'],
		desc: bi(
			'A study app I built to teach myself. Exam simulations, practice mode and flashcards, installable and fully offline. It imports Directrev-format <span class="mono">.md</span> datasets for free. Private datasets (MuleSoft Developer 1, AWS DVA-C02) are available on request. Made to learn, kept because it works.',
			'Un\'app di studio che ho costruito per insegnare a me stesso. Simulazioni d\'esame, modalità pratica e flashcard, installabile e completamente offline. Importa gratis dataset <span class="mono">.md</span> in formato Directrev. I dataset privati (MuleSoft Developer 1, AWS DVA-C02) sono disponibili su richiesta. Nata per imparare, tenuta perché funziona.'
		),
		status: status.seeMore,
		product: quizzer
	},
	{
		slug: 'gogitit',
		name: 'GoGitIt',
		href: 'https://github.com/RedLicorice/GoGitIt',
		tags: ['go', 'svelte', 'websocket', 'tailscale'],
		desc: bi(
			'The repo lived on a network share and Git over it was slow, so the computation moved to where the data already was. One working copy, many stations, near-local <span class="mono">git status</span> from anywhere.',
			'Il repo viveva su una share di rete e Git lì sopra era lento, così il calcolo si è spostato dove i dati già stavano. Una sola working copy, tante postazioni, <span class="mono">git status</span> quasi locale da qualsiasi punto.'
		),
		status: status.source
	},
	{
		slug: 'sideloop',
		name: 'Sideloop',
		href: 'https://github.com/RedLicorice/sideloop',
		tags: ['self-hosted', 'iOS', 'rootless Podman', 'python'],
		desc: bi(
			'How my own apps get onto my own iPhone. The online signing services want your trust and pay you back in ads, so this one runs at home: it signs the app, installs it, and signs it again before it expires. My version of Filippo Finke’s project, running in a rootless container.',
			'Come le mie app arrivano sul mio iPhone. I servizi di firma online chiedono fiducia e ripagano in pubblicità, così questo gira a casa: firma l’app, la installa e la rifirma prima della scadenza. È la mia versione del progetto di Filippo Finke, dentro un container rootless.'
		),
		status: status.source
	},
	{
		slug: 'loghub',
		name: 'logHUB',
		tags: ['go', 'sse', 'svelte', 'mcp endpoint'],
		desc: bi(
			"Unifies server logs with the diagnostics a client agent collects on users' machines, in one timeline. Ships an MCP endpoint so a coding agent can read both live while it iterates — the thing that makes AI-assisted debugging verifiable instead of vibes.",
			"Unisce i log del server con la diagnostica che un agente client raccoglie sulle macchine degli utenti, in un'unica timeline. Espone un endpoint MCP così un coding agent può leggere entrambi in tempo reale mentre itera — la cosa che rende il debug assistito dall'AI verificabile, non a sensazione."
		),
		status: status.runningNotPublic
	}
];

/** "Playgrounds" */
export const playgrounds: Project[] = [
	{
		slug: 'il-porciotto',
		name: 'Il Porciotto',
		href: 'https://ilporciotto.gdago.space',
		tags: ['multiplayer', 'web', 'Aspromonte'],
		desc: bi(
			"A cooperative mushroom hunt in Calabria's Aspromonte forest. Learn your species from Luigi, cook for Memmo, dodge the wild boar — and the forest ranger. Three services sharing one set of rooms and accounts, live.",
			"Una caccia ai funghi cooperativa nei boschi dell'Aspromonte, in Calabria. Imparare le specie da Luigi, cucinare per Memmo, schivare il cinghiale — e la guardia forestale. Tre servizi che condividono le stesse stanze e gli stessi account, live."
		),
		status: status.playIt
	},
	{
		slug: 'crown-rush',
		name: 'Crown Rush',
		href: 'https://crownrush.gdago.space',
		tags: ['3D RTS', 'browser', 'bots 1–7'],
		desc: bi(
			"Build Fast, Kill Faster. An Age-of-Empires-shaped skirmish that runs entirely in the browser — Three.js for the battlefield, bots for when nobody's around to raid.",
			"Build Fast, Kill Faster. Uno skirmish in stile Age of Empires che corre interamente nel browser — Three.js per il campo di battaglia, bot per quando non c'è nessuno da razziare."
		),
		status: status.playIt
	},
	{
		slug: 'taperun',
		name: 'TAPE//RUN',
		href: 'https://taperun.gdago.space',
		tags: ['paper trading', 'learn by doing', 'agent-ready'],
		desc: bi(
			"Paper trading that behaves like the real thing. I built it to learn trading by doing: operations modelled on live markets, no real money at risk. As a pure game it's weak, and that's the point. It's a learning tool, which is also why AI agents can plug in and coach a round.",
			"Paper trading che si comporta come quello vero. L'ho costruito per imparare il trading facendo: operazioni modellate sui mercati reali, nessun rischio di denaro vero. Come gioco puro è debole, ed è proprio questo il punto. È uno strumento per imparare, ed è anche per questo che gli agenti AI possono collegarsi e fare da coach in un round."
		),
		status: status.tryIt
	}
];

export const allProjects: Project[] = [...cases, ...builds, ...playgrounds];
