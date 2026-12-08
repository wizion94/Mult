import os, sys
here = os.path.dirname(os.path.abspath(__file__))
out = sys.argv[1]
titles = {
 '01-pixel-art': 'Pixel Art — пиксель-арт', '02-flat-vector': 'Flat Vector — плоский вектор', '03-neon-lines': 'Neon Lines — неоновые линии',
 '04-crayon': 'Crayon Drawing — рисунок мелками', '05-paper-cutout': 'Paper Cut-out — аппликация', '06-rubber-hose': 'Rubber Hose — мультик 30-х',
 '07-blueprint': 'Blueprint — синий чертёж', '08-low-poly': 'Low Poly — лоу-поли', '09-ascii': 'ASCII — картинка из символов', '10-claymation': 'Claymation — пластилин', '11-flat-runner': 'Flat Vector — бегущий человек'}
rd = lambda p: open(os.path.join(here, p), encoding='utf-8').read()
core, raster = rd('core.js'), rd('raster.js')
os.makedirs(out, exist_ok=True)
for name, title in titles.items():
    style = rd(f'styles/{name}.js')
    js = core + '\n' + (raster + '\n' if name in ('01-pixel-art', '09-ascii') else '') + style + '\nstart(STYLE);\n'
    html = f'''<!doctype html>
<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title>
<style>html,body{{margin:0;height:100%;background:#111}}body{{display:grid;place-items:center}}
svg{{width:min(100vw,100vh);height:min(100vw,100vh);display:block}}</style></head>
<body><svg id="stage" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 900"></svg>
<script>
{js}</script></body></html>
'''
    open(os.path.join(out, name + '.html'), 'w', encoding='utf-8').write(html)
print('ok')
