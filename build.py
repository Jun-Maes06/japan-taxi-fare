"""Joins src/ into index.html (GPS, address search, real routes) and, with --demo, demo.html (no network)."""
import pathlib, sys
root = pathlib.Path(__file__).parent
read = lambda n: (root / 'src' / n).read_text(encoding='utf-8')
code = read('geo.js') + read('data.js') + read('i18n.js') + read('fare.js')
def build(name, live):
    (root / name).write_text(read('page.html').replace('/*LIVE*/', f'\nconst LIVE={live};').replace('/*CODE*/', code), encoding='utf-8')
build('index.html', 'true')
if '--demo' in sys.argv:
    build('demo.html', 'false')
