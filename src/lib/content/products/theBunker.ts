import { bi, same } from '../bi.ts';
import { closing } from './shared.ts';
import type { Product } from '../types.ts';

const phone = { width: 780, height: 1560 };
const desktop = { width: 1320, height: 864 };

export const theBunker: Product = {
	headline: bi(
		'The gym’s rules, in everyone’s pocket.',
		'Le regole della palestra, in tasca a tutti.'
	),
	subtitle: bi(
		'A booking app for the group classes at The Bunker. Members book from their phone, and the owner runs courses, subscriptions and attendance from the same place.',
		'Un’app di prenotazione per i corsi di gruppo di The Bunker. I clienti prenotano dal telefono, il gestore segue corsi, abbonamenti e presenze dallo stesso posto.'
	),
	ctas: [],
	sections: [
		{
			kind: 'story',
			title: bi('Two weeks to real members', 'Due settimane per arrivare ai clienti veri'),
			body: [
				bi(
					'It began as a prototype: one file of code and one file of data. The first request came on 2 November 2026. On 17 November the new app was live, with real members booking real classes.',
					'È cominciata da un prototipo: un file di codice e un file di dati. La prima richiesta è del 2 novembre 2026. Il 17 novembre la nuova app era online, con clienti veri che prenotavano lezioni vere.'
				),
				bi(
					'The dark, industrial look is the gym’s own: the owner set the visual direction, and the app follows it.',
					'L’aspetto scuro e industriale è quello della palestra: la direzione visiva l’ha data il gestore e l’app la segue.'
				)
			]
		},
		{
			kind: 'gallery',
			title: bi('For members', 'Per chi si allena'),
			shots: [
				{
					shape: 'tall',
					caption: bi('The way in', 'L’ingresso'),
					picture: {
						src: '/img/bunker-login.webp',
						alt: bi(
							'The Bunker logo above the sign-in form on a phone',
							'Il logo di The Bunker sopra il modulo di accesso, sul telefono'
						),
						...phone
					}
				},
				{
					shape: 'tall',
					caption: bi('Pick a day, book a class', 'Scegli il giorno, prenoti la lezione'),
					picture: {
						src: '/img/bunker-book.webp',
						alt: bi(
							'The classes of a day, each with the seats taken and a button to book or cancel',
							'Le lezioni di un giorno, con i posti occupati e il pulsante per prenotare o disdire'
						),
						...phone
					}
				},
				{
					shape: 'tall',
					caption: bi('Your bookings and subscription', 'Le tue prenotazioni e l’abbonamento'),
					picture: {
						src: '/img/bunker-mine.webp',
						alt: bi(
							'A member’s subscription and next two classes',
							'L’abbonamento di un cliente e le sue prossime due lezioni'
						),
						...phone
					}
				}
			]
		},
		{
			kind: 'features',
			title: bi('What had to be right', 'Le cose da non sbagliare'),
			items: [
				{
					name: bi('Rules are settings', 'Le regole sono impostazioni'),
					text: bi(
						'Seats, limits, deadlines and reminders are values the owner edits in the app. Changing a rule doesn’t need a developer.',
						'Posti, limiti, scadenze e promemoria sono valori che il gestore cambia dall’app. Per modificare una regola non serve uno sviluppatore.'
					)
				},
				{
					name: bi('The last seat goes to one person', 'L’ultimo posto va a una persona sola'),
					text: bi(
						'Screens read the data live. Every booking goes through one API, in a transaction, so two people tapping at once can’t break the limit.',
						'Le schermate leggono i dati in tempo reale. Ogni prenotazione passa da un’unica API, in transazione: due persone che toccano insieme non possono superare il limite.'
					)
				},
				{
					name: bi('A soft limit and a hard one', 'Una soglia e un tetto'),
					text: bi(
						'Above the first, people join a waitlist that staff can approve. The second is never passed. It’s how the owner already worked, written down.',
						'Oltre la prima si entra in lista d’attesa e lo staff può autorizzare. Il secondo non si supera mai. È il modo in cui il gestore lavorava già, messo per iscritto.'
					)
				},
				{
					name: bi(
						'One set of rules, tested on its own',
						'Un solo insieme di regole, testato da solo'
					),
					text: bi(
						'The app and the API share the same rules package. It can be tested without a cloud, so mistakes show up early.',
						'App e API condividono lo stesso pacchetto di regole. Si testa senza cloud, così gli errori escono presto.'
					)
				}
			]
		},
		{
			kind: 'gallery',
			title: bi('For the owner', 'Per chi la gestisce'),
			shots: [
				{
					shape: 'wide',
					caption: bi(
						'A class and who’s coming. Every name and number here is made up',
						'Una lezione e chi partecipa. Nomi e numeri sono tutti inventati'
					),
					picture: {
						src: '/img/bunker-lesson.webp',
						alt: bi(
							'The day’s classes on the left, the list of participants with attendance buttons on the right',
							'Le lezioni del giorno a sinistra, a destra l’elenco dei partecipanti con i pulsanti per le presenze'
						),
						...desktop
					}
				},
				{
					shape: 'wide',
					caption: bi('The rules of a course', 'Le regole di un corso'),
					picture: {
						src: '/img/bunker-rules.webp',
						alt: bi(
							'The form where the owner sets seats, maximum and cancellation rules of a course',
							'Il modulo in cui il gestore imposta posti, tetto massimo e regole di disdetta di un corso'
						),
						...desktop
					}
				}
			]
		},
		{
			kind: 'metrics',
			items: [
				{
					value: same('247'),
					label: bi('automated tests, all passing', 'test automatici, tutti superati')
				},
				{
					value: same('84'),
					label: bi(
						'values set by configuration, not code',
						'valori in configurazione, non nel codice'
					)
				},
				{
					value: same('€5'),
					label: bi(
						'cloud budget, with an automatic stop',
						'di budget cloud, con blocco automatico'
					)
				}
			]
		},
		{
			kind: 'story',
			title: bi('What real use taught', 'Cosa ha insegnato l’uso vero'),
			body: [
				bi(
					'Few people received the first notifications, because the permission was a button hidden in the profile. Now the app asks. Changing a weekly programme could drop classes already booked. Now it shows what will change and asks for confirmation.',
					'Le prime notifiche arrivavano a pochi, perché il permesso stava in un pulsante nascosto nel profilo. Ora lo chiede l’app. Cambiare il programma settimanale poteva far perdere lezioni già prenotate. Ora mostra cosa cambia e chiede conferma.'
				),
				bi(
					'The automatic stop is a choice with a price: if spending ever reached the budget, the app could go offline before the bill grew. For a gym, a bill with a ceiling matters more.',
					'Il blocco automatico è una scelta che ha un prezzo: se la spesa arrivasse al budget, l’app potrebbe fermarsi prima che cresca il conto. Per una palestra conta di più un conto con un tetto.'
				)
			]
		}
	],
	closing
};
