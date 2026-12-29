import { bi } from './bi.ts';
import type { Repo } from './types.ts';

const github = (path: string) => `https://github.com/RedLicorice/${path}`;

const surya: Repo = {
	name: 'linux-surya',
	href: github('linux-surya'),
	licence: 'GPL-2.0',
	text: bi(
		'The Linux kernel for the POCO X3 NFC. On top of the community’s port, about forty patches of ours: a driver for the depth camera, the side fingerprint sensor, keyword detection on the audio DSP.',
		'Il kernel Linux per il POCO X3 NFC. Sopra il port della comunità, una quarantina di patch nostre: un driver per la fotocamera di profondità, il sensore d’impronte laterale, il riconoscimento della parola chiave sul DSP audio.'
	)
};

const libfprint: Repo = {
	name: 'libfprint',
	href: github('libfprint/tree/goodix-qsee-milan'),
	licence: 'LGPL-2.1',
	text: bi(
		'Linux’s fingerprint library, taught to talk to the reader on the POCO.',
		'La libreria Linux per le impronte, a cui abbiamo insegnato a parlare con il lettore del POCO.'
	)
};

const harness: Repo = {
	name: 'harness',
	href: github('harness/tree/provider-fixes'),
	licence: 'MIT',
	text: bi(
		'The Go agent library by sausheong that Minerva runs on. Our fork fixes tool calls and reasoning with Anthropic, Gemini and OpenAI-compatible models.',
		'La libreria Go per agenti di sausheong su cui gira Minerva. Il nostro fork corregge strumenti e ragionamento con i modelli Anthropic, Gemini e compatibili OpenAI.'
	)
};

const thingOs: Repo = {
	name: 'thinG OS',
	href: github('thinG-OS'),
	licence: 'MIT',
	text: bi(
		'The operating system for round devices, with its SDK and simulator. A fork of TFN OS by Omer Agmon.',
		'Il sistema operativo per dispositivi rotondi, con SDK e simulatore. Un fork di TFN OS di Omer Agmon.'
	)
};

const thingCompanion: Repo = {
	name: 'thinG companion',
	href: github('thinG-companion'),
	licence: 'MIT',
	text: bi(
		'The iPhone app that manages the devices and lends them its connection.',
		'L’app per iPhone che gestisce i dispositivi e presta loro la connessione.'
	)
};

const thingApps: Repo = {
	name: 'thinG OS apps',
	href: github('thinG-OS-apps'),
	licence: 'MIT',
	text: bi('The apps we write for the system.', 'Le app che scriviamo per il sistema.')
};

const thingDevices: Repo = {
	name: 'thinG OS devices',
	href: github('thinG-OS-devices'),
	licence: 'MIT',
	text: bi(
		'One folder per board: driver, capabilities, build options.',
		'Una cartella per scheda: driver, capacità, opzioni di compilazione.'
	)
};

const goGitIt: Repo = {
	name: 'GoGitIt',
	href: github('GoGitIt'),
	licence: 'Apache-2.0',
	text: bi(
		'A self-hosted Git client that works from a phone, in a single Go binary.',
		'Un client Git self-hosted che si usa anche dal telefono, in un solo binario Go.'
	)
};

const sideloop: Repo = {
	name: 'Sideloop',
	href: github('sideloop'),
	licence: 'MIT',
	text: bi(
		'Signs and installs your apps on your iPhone, from your own machine. A modified version of Filippo Finke’s project.',
		'Firma e installa le tue app sul tuo iPhone, dalla tua macchina. Una versione modificata del progetto di Filippo Finke.'
	)
};

/** Home page, "Open source" */
export const openSource: Repo[] = [
	surya,
	libfprint,
	harness,
	thingOs,
	thingCompanion,
	goGitIt,
	sideloop
];

export const minervaRepos: Repo[] = [surya, libfprint, harness];
export const thingRepos: Repo[] = [thingOs, thingDevices, thingApps, thingCompanion];
