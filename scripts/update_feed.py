# -*- coding: utf-8 -*-
"""
Actualiza data/feed.json con:
  - los últimos posts de X (API v2, necesita la variable de entorno X_BEARER_TOKEN),
  - los artículos de El Tablero e IGADI (RSS),
  - las entradas manuales de data/manual.json.

Solo usa la biblioteca estándar de Python (no hay que instalar nada).
Si una fuente falla, se registra el aviso y se conserva lo que ya había.
"""
import json
import os
import re
import sys
import unicodedata
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "data")
UA = "Mozilla/5.0 (web personal de Ivan Lopez-Diaz; actualizacion diaria)"


def load(name, default):
    try:
        with open(os.path.join(DATA, name), encoding="utf-8") as f:
            return json.load(f)
    except (OSError, ValueError):
        return default


def get(url, headers=None):
    req = urllib.request.Request(url, headers={"User-Agent": UA, **(headers or {})})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read()


def norm(text):
    """Minúsculas, sin tildes y sin guiones, para comparar nombres de autor."""
    t = unicodedata.normalize("NFKD", text or "")
    t = "".join(c for c in t if not unicodedata.combining(c))
    return re.sub(r"[\s\-]+", " ", t).strip().lower()


def to_date(value):
    """Convierte fechas RSS (RFC 822) o ISO a AAAA-MM-DD."""
    if not value:
        return None
    value = value.strip()
    try:
        return parsedate_to_datetime(value).date().isoformat()
    except (TypeError, ValueError):
        pass
    try:
        return datetime.fromisoformat(value.replace("Z", "+00:00")).date().isoformat()
    except ValueError:
        return None


def read_rss(src):
    """Lee un RSS o Atom y devuelve entradas con el formato de la web."""
    root = ET.fromstring(get(src["url"]))
    ns = {"dc": "http://purl.org/dc/elements/1.1/", "a": "http://www.w3.org/2005/Atom"}
    wanted = norm(src.get("author_filter", ""))
    out = []
    entries = root.findall(".//item") or root.findall(".//a:entry", ns)
    for e in entries:
        title = (e.findtext("title") or e.findtext("a:title", namespaces=ns) or "").strip()
        link = (e.findtext("link") or "").strip()
        if not link:
            l = e.find("a:link", ns)
            link = l.get("href", "") if l is not None else ""
        date = to_date(e.findtext("pubDate") or e.findtext("a:published", namespaces=ns)
                       or e.findtext("a:updated", namespaces=ns))
        author = " ".join(filter(None, [e.findtext("dc:creator", namespaces=ns),
                                        e.findtext("author"),
                                        e.findtext("a:author/a:name", namespaces=ns)]))
        if wanted and wanted not in norm(author):
            continue
        if title and link and date:
            item = {"s": src["s"], "d": date, "t": title, "u": link}
            if src.get("subtitle"):
                item["p"] = src["subtitle"]
            out.append(item)
    return out


def read_x(cfg):
    """Últimos posts propios (sin respuestas ni reposts). Cada post leído tiene coste en la API."""
    token = os.environ.get("X_BEARER_TOKEN", "").strip()
    if not token:
        print("Aviso: no hay X_BEARER_TOKEN; se mantienen los posts guardados.")
        return None
    auth = {"Authorization": f"Bearer {token}"}
    uid = cfg.get("x_user_id") or ""
    if not uid:
        # Solo la primera vez: después conviene copiar el id en config.json para ahorrar una lectura.
        u = json.loads(get(f"https://api.x.com/2/users/by/username/{cfg['x_username']}", auth))
        uid = u["data"]["id"]
        print(f"Id de usuario de X: {uid} (cópialo en data/config.json, campo x_user_id)")
    q = urllib.parse.urlencode({
        "max_results": max(5, min(int(cfg.get("x_max_posts", 10)), 100)),
        "exclude": "replies,retweets",
        "tweet.fields": "created_at",
    })
    r = json.loads(get(f"https://api.x.com/2/users/{uid}/tweets?{q}", auth))
    return [{
        "s": "x",
        "d": to_date(t["created_at"]),
        "t": t["text"],
        "u": f"https://x.com/{cfg['x_username']}/status/{t['id']}",
    } for t in r.get("data", [])]


def main():
    cfg = load("config.json", {})
    old = load("feed.json", {"items": []}).get("items", [])
    manual = load("manual.json", {"items": []}).get("items", [])

    articles = [i for i in old if i.get("s") != "x"]
    for src in cfg.get("rss", []):
        try:
            got = read_rss(src)
            print(f"{src['url']}: {len(got)} entradas")
            articles += got
        except Exception as e:  # la web sigue funcionando con lo guardado
            print(f"Aviso: no se pudo leer {src['url']}: {e}")

    posts = [i for i in old if i.get("s") == "x"]
    try:
        fresh = read_x(cfg)
        if fresh is not None:
            posts = fresh
            print(f"X: {len(posts)} posts")
    except Exception as e:
        print(f"Aviso: no se pudo leer X: {e}")

    # Las entradas manuales mandan: si la URL coincide, sustituyen a la descargada.
    merged = {}
    for i in articles + posts + manual:
        if i.get("d") and (i.get("u") or i.get("t")):
            merged[(i.get("u") or i["t"]).rstrip("/")] = i
    sk = lambda i: i["d"] + ("-01-01" if i.get("y") else "")
    items = sorted(merged.values(), key=sk, reverse=True)
    arts = [i for i in items if i["s"] != "x"][: int(cfg.get("max_articles", 80))]
    xs = [i for i in items if i["s"] == "x"]
    items = sorted(arts + xs, key=sk, reverse=True)

    if items == old:
        print("Sin cambios.")
        return 0
    out = {"updated": datetime.now(timezone.utc).isoformat(timespec="seconds"), "items": items}
    with open(os.path.join(DATA, "feed.json"), "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=1)
    print(f"feed.json actualizado: {len(items)} entradas.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
