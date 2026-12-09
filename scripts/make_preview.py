"""Turns the web export (dist/) into a preview that works from any folder:
relative paths, flat asset names, and a phone-width frame on big screens."""
import os, re, shutil, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST = os.path.join(ROOT, 'dist')
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'preview')

shutil.rmtree(OUT, ignore_errors=True)
os.makedirs(os.path.join(OUT, 'js'))

# 1. Assets come from the public npm CDN (jsDelivr), so no binary files are uploaded.
import json
def ver(pkg):
    return json.load(open(os.path.join(ROOT, 'node_modules', pkg, 'package.json')))['version']
rename = {}
for dirpath, _, files in os.walk(os.path.join(DIST, 'assets')):
    for f in files:
        rel = '/' + os.path.relpath(os.path.join(dirpath, f), DIST).replace(os.sep, '/')
        inner = rel[len('/assets/node_modules/'):]
        pkg = '/'.join(inner.split('/')[:2]) if inner.startswith('@') else inner.split('/')[0]
        rest = inner[len(pkg) + 1:]
        rest = re.sub(r'\.[0-9a-f]{32}(@\dx)?\.(\w+)$', r'\1.\2', rest)  # drop Metro's hash
        rename[rel] = f'https://cdn.jsdelivr.net/npm/{pkg}@{ver(pkg)}/{rest}'
# 2. Rewrite JS bundles to relative paths.
jsdir = os.path.join(DIST, '_expo/static/js/web')
for f in os.listdir(jsdir):
    s = open(os.path.join(jsdir, f), encoding='utf-8').read()
    for old in sorted(rename, key=len, reverse=True):
        s = s.replace('"' + old + '"', '"' + rename[old] + '"')
    s = s.replace('"/_expo/static/js/web/', '"js/')  # names starting with _ are reserved by the host
    left = re.findall(r'"/assets/[^"]{0,60}', s)
    if left:
        sys.exit(f'unrewritten asset path in {f}: {left[:2]}')
    open(os.path.join(OUT, 'js', f), 'w', encoding='utf-8').write(s)

# 3. index.html: relative scripts, a <base> for the folder, phone-width frame.
html = open(os.path.join(DIST, 'index.html'), encoding='utf-8').read()
html = html.replace('src="/_expo/static/js/web/', 'src="js/').replace('<link rel="icon" href="/favicon.ico"/>', '')
boot = '''<script>
(function () {
  // Assets load from this folder; the app router sees a clean "/" path.
  var dir = location.pathname.replace(/[^\\/]*$/, '');
  var b = document.createElement('base'); b.href = dir; document.head.appendChild(b);
  try { history.replaceState(null, '', '/' + (location.search || '')); } catch (e) {}
})();
</script>
<style>
  html, body { background: #EFE4E8; }
  #root { max-width: 440px; margin: 0 auto; position: relative; overflow: hidden; }
</style>
'''
html = html.replace('<meta charset="utf-8" />', '<meta charset="utf-8" />\n' + boot, 1)
open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(html)
print(OUT, sum(len(fs) for _, _, fs in os.walk(OUT)), 'files')
