"""Builds one self-contained page from src/, fonts/ and assets/.

python3 site-v5/build.py          -> staging-v5/index.html (hidden from search engines)
python3 site-v5/build.py --live   -> index.html (replaces the live page; only after approval)
--cases FILE inserts a case studies section, --out FILE writes elsewhere.
"""
import base64, pathlib, re, struct, sys
R = pathlib.Path(__file__).resolve().parent
live = "--live" in sys.argv
b64 = lambda p: base64.b64encode((R/p).read_bytes()).decode()
face = lambda fam, f: f'@font-face{{font-family:"{fam}";src:url(data:font/woff2;base64,{b64("fonts/"+f)}) format("woff2");font-weight:100 900;font-display:swap}}'
fonts = "\n".join([face("Manrope","manrope.woff2"), face("Manrope Rupee","manrope-rupee.woff2"), face("Inter","inter.woff2"), face("Inter Rupee","inter-rupee.woff2")])
w, h = struct.unpack(">II", (R/"assets/logo.png").read_bytes()[16:24])
s = lambda n: (R/"src"/n).read_text()
out = s("index.html").replace("/*CSS*/", s("styles.css").replace("/*FONTS*/", fonts)).replace("/*JS*/", s("app.js"))
out = out.replace("/*LOGO*/", "data:image/png;base64,"+b64("assets/logo.png")).replace("LOGOW", str(w)).replace("LOGOH", str(h))
cases = pathlib.Path(sys.argv[sys.argv.index("--cases")+1]).read_text() if "--cases" in sys.argv else ""
out = out.replace("<!--CASES-->", cases)
def icon(m):
    svg = re.sub(r"<!--.*?-->", "", (R/"assets/icons"/f"{m[1]}.svg").read_text(), flags=re.S)
    return '<i class="ico" aria-hidden="true">' + re.sub(r"\s+", " ", svg).strip() + "</i>"
out = re.sub(r'<i class="ico" data-icon="(\w+)"></i>', icon, out)
out = out.replace("/*ICON*/", "data:image/svg+xml;base64,"+b64("assets/favicon.svg"))
out = out.replace("<!--STAGE-->\n", "" if live else '<meta name="robots" content="noindex">\n')
dest = pathlib.Path(sys.argv[sys.argv.index("--out")+1]) if "--out" in sys.argv else R.parent/("index.html" if live else "staging-v5/index.html")
dest.parent.mkdir(exist_ok=True); dest.write_text(out); print(dest, len(out)//1024, "KB")
