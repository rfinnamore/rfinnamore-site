"""Writes index.html from ../storyboard.json. Run after storyboard.py."""
import json, html, os
H = os.path.dirname(os.path.abspath(__file__)); e = html.escape; B = json.load(open(f'{H}/../storyboard.json'))
NAME = {'CONCEPT': 'The idea', 'THE RULES': 'The rules', 'ALONE': 'Alone, years 1 to 99', 'DISCOVERY': 'Discovery, year 100', 'NEIGHBOURS': 'Neighbours, 101 to 109', 'ONE COUNTRY': 'One country, 110 to 113', 'THE DROUGHT': 'The drought, 114 to 120', 'HALF': 'Half, 121 to 200'}
TAG = {'s15': 'The raid', 's26': 'The climax'}
ALT = json.load(open(f'{H}/alt.json')); board = '<div class=grid>'
for n, b in enumerate(B, 1):
    who = '' if b['who'] == 'N' else f"<b>{b['who'].title()}:</b> "
    tag = f"<mark>{TAG[b['shot']]}</mark>" if b['shot'] in TAG else ''
    board += f"<figure><button data-n={n-1} aria-label='Enlarge frame {n}'><img src=img/{b['shot']}.png width=960 height=540 loading=lazy alt=\"{e(ALT[b['shot']])}\"></button><figcaption><p class=t><b>{b['time']}</b> Frame {n} {tag}<br><span class=sec>{NAME[b['sec']]}</span></p><p>{who}{e(b['line'])}</p><p class=cam>{e(b['cam'])}</p></figcaption></figure>"
board += '</div>'
open(f'{H}/index.html', 'w').write(open(f'{H}/page.html').read().replace('<!--BOARD-->', board))
