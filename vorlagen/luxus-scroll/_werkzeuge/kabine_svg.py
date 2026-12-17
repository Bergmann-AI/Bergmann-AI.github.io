"""Erzeugt den Kabinenplan für den Flugplaner (Abschnitt #anfrage in index.html).

Aufruf:  python3 _werkzeuge/kabine_svg.py

Gleiche Zeichnung wie assets/img/sitzplan.svg (aus sitzplan_svg.py), aber
- quer liegend (Bug links), damit sie unter die Bordkarte passt,
- die zwölf Gästesessel einzeln markiert (class="seat", data-seat="1" bis "12", vorne links beginnend),
  damit der Flugplaner so viele Sessel füllt, wie Gäste gewählt sind,
- als Markup zum Einsetzen direkt in index.html (zwischen den Kommentaren KABINE START und KABINE ENDE).
"""
import os
import re

import sitzplan_svg as sp

HERE = os.path.dirname(os.path.abspath(__file__))
INDEX = os.path.join(HERE, '..', 'index.html')


def kabine():
    inner = sp.inner_profile()
    parts = [f'<path d="{sp.outline(sp.OUTER)}" stroke-width="3"/>', f'<path d="{sp.outline(inner)}"/>']
    parts.append(f'<path d="M 0 3 C 7 10, 14 22, 20 38 L -20 38 C -14 22, -7 10, 0 3 Z" fill="{sp.INK}" stroke="none" opacity="0.85"/>')
    parts.append('<path d="M -44 106 Q 0 74 44 106"/>')
    parts.append(sp.seat(-31, 142, 31, 44))
    parts.append(sp.seat(31, 142, 31, 44))
    parts.append(sp.cross(inner, 178))
    parts.append('<rect x="-63" y="191" width="43" height="67" rx="3"/>')
    parts.append('<rect x="20" y="191" width="45" height="67" rx="3"/>')
    parts.append(sp.cross(inner, 262))
    n = 0
    for k in range(6):
        z = 317 + k * 83.6
        for x in (-34, 35):
            n += 1
            parts.append(f'<g class="seat" data-seat="{n}" style="--i:{n - 1}">{sp.seat(x, z)}</g>')
        for s in (-1, 1):
            parts.append(f'<path d="M {s * 69:.1f} {z - 12:.1f} L {s * 69:.1f} {z + 12:.1f}" stroke-width="3.4"/>')
    parts.append(sp.cross(inner, 831))
    parts.append('<rect x="-25" y="833" width="24" height="67" rx="2"/>')
    parts.append('<rect x="1" y="833" width="24" height="67" rx="2"/>')
    parts.append(sp.cross(inner, 902))
    parts.append('<path d="M -15 995 L 15 995 L 0 1030 Z"/>')
    body = '\n          '.join(parts)
    # Drehung um -90 Grad: (x, z) wird zu (z, -x). Bug links, Heck rechts, linke Sitzreihe unten.
    return (f'<svg class="cabin" viewBox="-8 -82 1052 164" aria-hidden="true" focusable="false">\n'
            f'        <g transform="rotate(-90)" fill="none" stroke="{sp.INK}" stroke-width="2.4" '
            f'stroke-linejoin="round" stroke-linecap="round">\n          {body}\n        </g>\n      </svg>')


if __name__ == '__main__':
    html = open(INDEX, encoding='utf-8').read()
    pat = re.compile(r'(<!-- KABINE START.*?-->)(.*?)([ \t]*<!-- KABINE ENDE -->)', re.S)
    if not pat.search(html):
        raise SystemExit('Kommentare KABINE START / KABINE ENDE in index.html nicht gefunden')
    html = pat.sub(lambda m: m.group(1) + '\n            ' + kabine() + '\n' + m.group(3), html)
    open(INDEX, 'w', encoding='utf-8').write(html)
    print('Kabinenplan in index.html eingesetzt')
