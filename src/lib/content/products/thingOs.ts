import { bi } from '../bi.ts';
import { thingRepos } from '../repos.ts';
import { closing } from './shared.ts';
import type { CaseStudy, Picture } from '../types.ts';

const faces: Picture = {
	src: '/img/thing-faces.webp',
	alt: bi(
		'Three round watch screens: clock, weather and music',
		'Tre schermate rotonde: orologio, meteo e musica'
	),
	width: 1600,
	height: 1000
};

const cover: Picture = {
	src: '/img/thing-cover.webp',
	alt: bi(
		'Four round watch screens: clock, weather, quick controls and the thinG logo',
		'Quattro schermate rotonde: orologio, meteo, controlli rapidi e logo thinG'
	),
	width: 1487,
	height: 1080,
	credit: bi('Simulator frames', 'Fotogrammi dal simulatore')
};

export const thingOs: CaseStudy = {
	slug: 'thing-os',
	name: 'thinG OS',
	tags: ['Embedded', 'IoT', 'ESP32-S3', 'Secure OTA', 'Companion app'],
	scene: 'dial',
	form: 'dial',
	rings: bi('thinG OS  466 ROUND PIXELS  ', 'thinG OS  466 PIXEL ROTONDI  '),
	cover,
	desc: bi(
		'An operating system for small round devices, with signed apps, updates that roll back by themselves, and a companion app on the iPhone.',
		'Un sistema operativo per piccoli dispositivi rotondi, con app firmate, aggiornamenti che tornano indietro da soli e un’app companion su iPhone.'
	),
	status: bi('Working prototype', 'Prototipo funzionante'),
	product: {
		headline: bi('A whole system in 466 round pixels.', 'Un sistema intero in 466 pixel rotondi.'),
		subtitle: bi(
			'thinG OS is our fork of TFN OS by Omer Agmon, reworked for a round AMOLED board and paired with an iPhone app of our own.',
			'thinG OS è il nostro fork di TFN OS di Omer Agmon, rielaborato per una scheda AMOLED rotonda e affiancato da una nostra app per iPhone.'
		),
		ctas: [
			{
				label: bi('thinG OS on GitHub', 'thinG OS su GitHub'),
				href: 'https://github.com/RedLicorice/thinG-OS',
				external: true
			},
			{
				label: bi('TFN OS, the original project', 'TFN OS, il progetto originale'),
				href: 'https://github.com/TFNOS/tfn-os',
				external: true
			}
		],
		sections: [
			{
				kind: 'features',
				title: bi('What we added', 'Cosa abbiamo aggiunto'),
				items: [
					{
						name: bi('An interface for a circle', 'Un’interfaccia per il cerchio'),
						text: bi(
							'Watch face, themes, weather, music and notifications, drawn for a round screen instead of cropped to it.',
							'Quadrante, temi, meteo, musica e notifiche, disegnati per uno schermo rotondo e non ritagliati.'
						)
					},
					{
						name: bi('Updates you can trust', 'Aggiornamenti affidabili'),
						text: bi(
							'Signed feed, downloads that resume, night installs, automatic rollback when something goes wrong.',
							'Feed firmato, download che riprendono, installazione notturna, ritorno automatico se qualcosa va storto.'
						)
					},
					{
						name: bi('A link to the iPhone', 'Un legame con l’iPhone'),
						text: bi(
							'Notifications and music controls on the device. After tuning, the iPhone went from refusing 140 Bluetooth timing requests to 5.',
							'Notifiche e controlli musicali sul dispositivo. Dopo l’ottimizzazione, le richieste di timing Bluetooth rifiutate dall’iPhone sono passate da 140 a 5.'
						)
					}
				]
			},
			{
				kind: 'gallery',
				title: bi('On screen, and on the bench', 'Sullo schermo, e sul banco'),
				shots: [
					{
						shape: 'wide',
						caption: bi(
							'Clock, weather, music. Simulator frames',
							'Orologio, meteo, musica. Fotogrammi dal simulatore'
						),
						picture: faces
					},
					{
						shape: 'wide',
						caption: bi(
							'Launcher, quick controls, startup. Simulator frames',
							'Menu, controlli rapidi, avvio. Fotogrammi dal simulatore'
						),
						picture: {
							src: '/img/thing-menus.webp',
							alt: bi(
								'Three round screens: app launcher, quick controls and the thinG startup logo',
								'Tre schermate rotonde: menu delle app, controlli rapidi e logo di avvio thinG'
							),
							width: 1600,
							height: 1000
						}
					},
					{
						shape: 'wide',
						caption: bi(
							'Next on the bench: the lid of a clamshell computer around a phone. CAD concept',
							'Prossimo sul banco: il coperchio di un computer a conchiglia attorno a un telefono. Concept CAD'
						),
						picture: {
							src: '/img/deck-lid.webp',
							alt: bi(
								'CAD render of the inside of a clamshell lid with its modules in place',
								'Render CAD dell’interno del coperchio con i moduli al loro posto'
							),
							width: 1400,
							height: 884
						}
					}
				]
			},
			{
				kind: 'story',
				title: bi('The companion app', 'L’app companion'),
				body: [
					bi(
						'It manages devices, apps, files, notifications and updates. And it lends its connection: over an encrypted Bluetooth link, the device reaches the internet through the phone.',
						'Gestisce dispositivi, app, file, notifiche e aggiornamenti. E presta la connessione: su un canale Bluetooth cifrato, il dispositivo va su internet attraverso il telefono.'
					),
					bi(
						'Flutter for the interface, Swift for Bluetooth, Go for the network stack.',
						'Flutter per l’interfaccia, Swift per il Bluetooth, Go per lo stack di rete.'
					)
				]
			},
			{
				kind: 'features',
				title: bi('The hardware', 'L’hardware'),
				items: [
					{
						name: bi('Round AMOLED', 'AMOLED rotondo'),
						text: bi(
							'Waveshare ESP32-S3 board, 466×466 touch display, 8 MB of PSRAM and 32 MB of flash.',
							'Scheda Waveshare ESP32-S3, display touch 466×466, 8 MB di PSRAM e 32 MB di flash.'
						)
					},
					{
						name: bi('Senses', 'Sensi'),
						text: bi(
							'Motion sensor, speaker, two microphones, Wi-Fi and Bluetooth Low Energy.',
							'Sensore di movimento, altoparlante, due microfoni, Wi-Fi e Bluetooth Low Energy.'
						)
					},
					{
						name: bi('A second body', 'Un secondo corpo'),
						text: bi(
							'The same system also runs on a 360×360 rotary knob, with its animation at 59 frames per second.',
							'Lo stesso sistema gira anche su una manopola da 360×360, con l’animazione a 59 fotogrammi al secondo.'
						)
					}
				]
			},
			{
				kind: 'repos',
				title: bi('Read the source', 'Leggi il codice'),
				repos: thingRepos
			},
			{
				kind: 'story',
				title: bi('Where it stands', 'A che punto è'),
				body: [
					bi(
						'A prototype on real hardware, with its source on GitHub and no packaged release yet. The kernel, app loader and SDK come from TFN OS, MIT licensed. Device photos are on their way.',
						'Un prototipo su hardware reale, con il codice su GitHub e ancora senza un rilascio pronto all’uso. Kernel, caricamento delle app e SDK vengono da TFN OS, con licenza MIT. Le foto dei dispositivi stanno arrivando.'
					)
				]
			}
		],
		closing
	}
};
