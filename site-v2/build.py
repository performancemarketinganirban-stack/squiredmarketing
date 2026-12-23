"""Builds the live page (../index.html) from src/ and fonts/.  Run: python3 site-v2/build.py"""
import base64, pathlib
R = pathlib.Path(__file__).parent
def face(fam, f, rng=""):
    b = base64.b64encode((R/"fonts"/f).read_bytes()).decode()
    return f'@font-face{{font-family:"{fam}";src:url(data:font/woff2;base64,{b}) format("woff2");font-weight:100 900;font-display:swap{rng}}}'
fonts = "\n".join([face("Fraunces","fraunces.woff2"), face("Fraunces Rupee","fraunces-rupee.woff2"), face("Inter Tight","inter-tight.woff2"), face("Inter Tight Rupee","inter-tight-rupee.woff2")])
s = lambda n: (R/"src"/n).read_text()
out = s("index.html").replace("/*CSS*/", s("styles.css").replace("/*FONTS*/", fonts)).replace("/*JS*/", s("app.js"))
(R.parent/"index.html").write_text(out); print(len(out)//1024, "KB")
