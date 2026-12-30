/* Vorlage "Dach & Solar" – das Drehbuch: Was ist an welcher Stelle (u, in Bildschirmhöhen) zu sehen?
   Kamera überall: Ziel x y z, Abstand, Winkel (0 = von Süden, 90 = von Osten, -90 = von Westen), Höhe, Öffnung, Bildversatz x y */
import { spur, weich, misch, klemm, BAU } from './szene.js';

export const ENDE = 6.85;                                                // ab hier steht das Haus still und lässt sich antippen
const WEG = {
  quer: [
    [.98, 3.4, 4.7, 0, 20.5, 60, 15, 36, .22, .02], [1.30, 1.2, 4.9, 0, 18.5, 48, 20, 36, .24, .02], [1.95, .4, 4.9, 0, 17.0, 32, 27, 36, .26, .02],
    [2.32, 1.0, 3.6, 3.4, 5.6, 24, 27, 36, .24, .02], [2.60, 1.22, 3.10, 4.18, 1.62, 20, 25, 36, .26, .06], [2.86, 1.1, 3.35, 4.0, 2.5, 14, 30, 36, .26, .04], [3.25, .5, 4.9, 2.4, 10.5, 12, 32, 36, .24, 0], [3.68, 0, 5.3, 1.2, 18.0, 14, 32, 34, .22, 0],
    [4.10, 0, 5.75, 2.0, 19.5, 5, 37, 31, .22, 0], [4.50, 0, 5.85, 2.05, 19.5, 0, 38, 30, .22, 0], [4.72, 0, 5.85, 2.05, 19.5, 0, 38, 30, .22, 0],
    [5.06, -1.7, 8.4, .5, 8.2, 48, 17, 34, .18, 0], [5.38, -4.24, 9.60, .52, 2.45, 85, -2.5, 30, .28, -.10], [5.68, -4.24, 9.61, .52, 2.15, 88.5, -3, 30, .28, -.10], [6.20, -1.2, 5.7, 0, 16.5, 6, 9, 36, .20, 0], [6.80, -.2, 4.1, 0, 25, -47, 7.5, 34, .26, .04], [7.8, -.2, 4.1, 0, 25, -47, 7.5, 34, .26, .04]],
  hoch: [
    [.98, 2.2, 4.8, 0, 38, 60, 15, 44, 0, .30], [1.30, .4, 4.9, 0, 37, 48, 20, 44, 0, .32], [1.95, 0, 4.9, 0, 35, 32, 27, 44, 0, .32],
    [2.32, 1.0, 3.6, 3.4, 8.5, 24, 27, 44, 0, .28], [2.60, 1.24, 3.08, 4.18, 2.1, 20, 25, 44, 0, .32], [2.86, 1.1, 3.35, 4.0, 3.4, 14, 30, 44, 0, .30], [3.25, .3, 4.9, 2.4, 17, 12, 32, 44, 0, .28], [3.68, 0, 5.3, 1.2, 31, 14, 32, 42, 0, .30],
    [4.10, 0, 5.75, 2.0, 32, 5, 37, 40, 0, .30], [4.50, 0, 5.85, 2.05, 32, 0, 38, 40, 0, .30], [4.72, 0, 5.85, 2.05, 32, 0, 38, 40, 0, .30],
    [5.06, -1.7, 8.4, .5, 11, 48, 17, 42, 0, .18], [5.38, -4.24, 9.55, .52, 2.9, 89, -2.5, 38, 0, .16], [5.68, -4.24, 9.55, .52, 2.6, 93.2, -3, 38, 0, .16], [6.20, -1.2, 5.7, 0, 27, 6, 9, 44, 0, .28], [6.80, -.2, 4.4, 0, 36, -47, 7.5, 43, 0, .32], [7.8, -.2, 4.4, 0, 36, -47, 7.5, 43, 0, .32]],
};
const UHR = spur([[0, 7.0], [.35, 7.02], [1.2, 8.3], [2.3, 9.7], [3.6, 11.5], [4.5, 12.567], [4.74, 12.567], [5.06, 16.6], [5.38, 18.12], [5.68, 18.24], [6.20, 18.66], [6.80, 18.97], [7.8, 19.0]]);
const NEBEL = spur([[0, 2.36, .12, 1.2, .0012], [.40, 2.30, .13, 1.2, .0014], [.80, 1.5, .28, .55, .0035], [1.25, -.4, .5, .28, .0035], [1.7, -2.5, .6, .0, .0035], [4.8, -2.5, .6, .0, .0035], [6.8, -2.5, .6, 0, .004], [7.8, -2.5, .6, 0, .004]]);
/* Wann geht wo das Licht an: Wohnen, Küche, Schlafzimmer, Bad, Kinderzimmer, Diele */
const LICHT = [6.22, 6.38, 6.52, 6.62, 6.70, 6.58];
const KLAR = [-2.5, .6, 0, .0035];

export function drehbuch(hoch, lage) {
  const f = lage.oeff, start = [lage.kam[0] - lage.abstand, lage.kam[1], 0, lage.abstand, 90, 0, f, lage.vx, hoch ? .22 : -.02], weg = spur([[0, ...start], [.26, start[0], start[1], 0, lage.abstand * .985, 90, 0, f, lage.vx, start[8]], ...WEG[hoch ? 'hoch' : 'quer']]);
  return u => { const uhr = UHR(u)[0], an = LICHT.map(l => weich(l, l + .05, u)); return { bau: u, uhr, kam: weg(u), nebel: NEBEL(u), an: [...an, 0, 0], vogel: klemm((u - 5.20) / .30), wolken: weich(3.2, 4.1, u) * (1 - .55 * weich(5.8, 6.5, u)) * .8, glimm: weich(18.5, 18.9, uhr) * .26, sturm: 0 }; };
}
const ruhig = { nebel: KLAR, an: [0, 0, 0, 0, 0, 0, 0, 0], vogel: 1, wolken: .6, glimm: 0, sturm: 0 };
/* Die fünf Buchstaben zum Antippen: Bauzustand, Uhrzeit, Wetter und Kamera je Leistung */
export const DETAIL = {
  A: { ...ruhig, bau: 1.72, uhr: 8.9, vogel: 0, quer: [-.6, 5.3, .8, 13.5, 52, 18, 36, .32, .02], hoch: [-.4, 5.2, .8, 23, 50, 20, 44, 0, .36] },
  M: { ...ruhig, bau: 5, uhr: 10.4, quer: [-4.1, 8.5, .6, 6.6, 34, 10, 36, .32, .02], hoch: [-4.1, 8.35, .6, 8.8, 34, 10, 44, 0, .40] },
  S: { ...ruhig, bau: 5, uhr: 15.2, vogel: 0, wolken: 1, sturm: 1, nebel: [-2.5, .6, 0, .012], quer: [-3.8, 4.1, 3.0, 7.2, -36, 8, 36, .32, .02], hoch: [-3.6, 4.0, 3.0, 10.5, -36, 8, 44, 0, .40] },
  E: { ...ruhig, bau: 5, uhr: 10.6, quer: [1.0, 3.5, 4.0, 4.4, 54, 10, 36, .36, 0], hoch: [1.4, 3.6, 4.0, 6.2, 54, 10, 44, 0, .40] },
  L: { ...ruhig, bau: 5, uhr: 17.2, quer: [.2, 5.9, 2.0, 9.6, 68, 8, 36, .30, .02], hoch: [.2, 5.9, 2.0, 16, 68, 8, 44, 0, .38] },
};
/* Zwei weitere Auftritte weiter unten auf der Seite: der Sturm und der Abend hinter dem Formular */
export const STURM = { ...DETAIL.S, quer: [-3.0, 4.3, 2.4, 11.5, -36, 7, 36, .34, 0], hoch: [-3.0, 4.2, 2.4, 17, -36, 8, 44, 0, .42] };
export const ABEND = { ...ruhig, bau: 7, uhr: 19.2, wolken: .3, glimm: .26, nebel: [-2.5, .6, 0, .004], quer: [-.4, 4.0, 0, 23, -50, 6.5, 34, .34, .03], hoch: [-.2, 4.4, 0, 36, -50, 7, 43, 0, .44] };

/** Mischt zwei Zustände: für das Haus zum Antippen */
export function mische(a, b, t, aus = {}) {
  const z = n => misch(a[n], b[n], t), l = n => a[n].map((x, i) => misch(x, b[n][i], t));
  aus.bau = misch(Math.min(a.bau, BAU.ende), Math.min(b.bau, BAU.ende), t); aus.uhr = z('uhr'); aus.vogel = z('vogel'); aus.wolken = z('wolken'); aus.glimm = z('glimm'); aus.sturm = z('sturm'); aus.kam = l('kam'); aus.nebel = l('nebel'); aus.an = l('an'); return aus;
}
export { misch, klemm, weich, BAU };
