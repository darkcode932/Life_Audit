#!/usr/bin/env python3
"""Generate a self-contained animated interactive Vision Board HTML page.

Usage:
    python scripts/create_vision_board.py config.json [output.html]

config.json fields:
    annee       target year (int, 2020..2040, optional)
    prenom      first name (optional, max 40 chars)
    lede        subtitle under the main title (optional, max 220 chars)
    signature   subtle footer signature (optional, max 90 chars)
    mots        personal daily motivation notes (optional, up to 30)
    objectifs   list of 1..8 goal objects:
                tag, title, gauge, unit, cur, target, inc, ms, photos
"""
import base64
import datetime
import html
import io
import json
import os
import re
import secrets
import sys
import unicodedata

HERE = os.path.dirname(os.path.abspath(__file__))
TEMPLATE_PATH = os.path.join(HERE, "..", "assets", "template.html")
GAUGES = {"piggy", "plant", "film", "team", "plane", "stamps", "jar"}
START_MARK, END_MARK = "/*VB_CONFIG*/", "/*VB_FIN*/"


def stop(msg: str) -> None:
    sys.exit("ERREUR : " + msg)


def clean_text(value, max_len: int, field_name: str) -> str:
    text = re.sub(r"\s+", " ", str(value or "")).strip()
    if len(text) > max_len:
        stop(f"{field_name} est trop long ({len(text)} caracteres, {max_len} au plus) : {text[:40]}...")
    return text


def parse_number(value, field_name: str):
    try:
        num = float(str(value).replace(",", ".").replace(" ", ""))
    except (TypeError, ValueError):
        stop(f"{field_name} doit etre un nombre (recu : {value!r})")
    return int(num) if num == int(num) else round(num, 2)


def slugify(text: str) -> str:
    normalized = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", normalized).strip("-") or "moi"


def default_target_year() -> int:
    today = datetime.date.today()
    return today.year + 1 if today.month >= 10 else today.year


def parse_year(value) -> int:
    if value is None or str(value).strip() == "":
        return default_target_year()
    try:
        year = int(value)
    except (TypeError, ValueError):
        stop(f"annee doit etre un entier (recu : {value!r})")
    if not 2020 <= year <= 2040:
        stop(f"annee doit etre comprise entre 2020 et 2040 (recu : {year})")
    return year


def encode_photo(src, warnings: list) -> str | None:
    """Embed a local image file as a compressed data URL."""
    src_str = str(src or "").strip()
    if not src_str:
        return None
    if src_str.startswith("https://") or src_str.startswith("data:image/"):
        return src_str
    path = os.path.expanduser(src_str)
    if not os.path.isfile(path):
        warnings.append(f"photo introuvable, ignoree : {src_str}")
        return None
    try:
        from PIL import Image, ImageOps
        with Image.open(path) as im:
            im = ImageOps.exif_transpose(im).convert("RGB")
            im.thumbnail((900, 900))
            out = io.BytesIO()
            im.save(out, "JPEG", quality=78, optimize=True)
        data = out.getvalue()
        mime = "image/jpeg"
    except Exception:
        ext = os.path.splitext(path)[1].lower()
        mime = {".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp"}.get(ext)
        with open(path, "rb") as f:
            data = f.read()
        if not mime or len(data) > 700_000:
            warnings.append(f"photo trop lourde ou format non lu, ignoree : {src_str}")
            return None
    return f"data:{mime};base64," + base64.b64encode(data).decode()


def normalize_goal(raw, idx: int, warnings: list) -> dict:
    label = f"objectif {idx + 1}"
    if not isinstance(raw, dict):
        stop(f"{label} doit etre un objet")
    title = clean_text(raw.get("title"), 80, f"{label} : title")
    if not title:
        stop(f"{label} : title est vide")
    gauge = str(raw.get("gauge") or "").strip()
    if gauge not in GAUGES:
        stop(f"{label} : gauge doit etre l'une de {sorted(GAUGES)} (recu : {gauge!r})")
    target = parse_number(raw.get("target"), f"{label} : target")
    if target <= 0:
        stop(f"{label} : target doit etre plus grand que 0")
    if gauge == "team" and target > 8:
        stop(f"{label} : la jauge team montre 8 personnes au plus (target = {target}). Prends plant ou jar.")
    cur = max(0, parse_number(raw.get("cur", 0), f"{label} : cur"))
    inc_raw = [parse_number(v, f"{label} : inc") for v in (raw.get("inc") or [1])]
    inc = [v for v in inc_raw if v > 0][:3] or [1]
    ms_raw = [clean_text(m, 90, f"{label} : etape") for m in (raw.get("ms") or [])]
    ms = [m for m in ms_raw if m][:8]
    photos = [p for p in (encode_photo(p, warnings) for p in (raw.get("photos") or [])[:3]) if p]
    return {
        "id": f"o{idx + 1}",
        "tag": clean_text(raw.get("tag"), 30, f"{label} : tag") or "Objectif",
        "title": title,
        "gauge": gauge,
        "unit": clean_text(raw.get("unit"), 24, f"{label} : unit"),
        "cur": cur,
        "target": target,
        "inc": inc,
        "ms": [{"t": m, "d": False} for m in ms],
        "photos": photos,
        "photo": photos[0] if photos else "",
    }


def default_output_path(year: int, prenom: str) -> str:
    filename = f"Vision-board-{year}-{slugify(prenom)}.html" if prenom else f"Vision-board-{year}.html"
    return os.path.abspath(filename)


def main() -> None:
    if len(sys.argv) < 2:
        stop("donne le fichier config.json")
    try:
        with open(sys.argv[1], encoding="utf-8") as f:
            cfg = json.load(f)
    except Exception as exc:
        stop(f"config.json illisible : {exc}")

    warnings: list[str] = []
    year = parse_year(cfg.get("annee"))
    prenom = clean_text(cfg.get("prenom"), 40, "prenom")
    signature = clean_text(cfg.get("signature"), 90, "signature")
    objs = cfg.get("objectifs") or []
    if not isinstance(objs, list) or not 1 <= len(objs) <= 8:
        stop("il faut entre 1 et 8 objectifs")

    mots = [clean_text(m, 90, "mot") for m in (cfg.get("mots") or [])]
    payload = {
        "id": f"{year}-{slugify(prenom)}-{secrets.token_hex(4)}",
        "annee": year,
        "prenom": prenom,
        "lede": clean_text(cfg.get("lede"), 220, "lede"),
        "signature": signature,
        "mots": [m for m in mots if m][:30],
        "objectifs": [normalize_goal(o, i, warnings) for i, o in enumerate(objs)],
    }

    with open(TEMPLATE_PATH, encoding="utf-8") as f:
        page = f.read()

    i = page.index(START_MARK) + len(START_MARK)
    j = page.index(END_MARK)
    serialized = json.dumps(payload, ensure_ascii=False).replace("</", "<\\/")
    page = page[:i] + serialized + page[j:]

    title = f"Vision board {year} de {prenom}" if prenom else f"Vision board {year}"
    page = page.replace("__VB_TITRE__", html.escape(title), 1)
    page = page.replace("__VB_YEAR__", str(year))

    out_path = os.path.expanduser(sys.argv[2]) if len(sys.argv) > 2 else default_output_path(year, prenom)
    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    with open(out_path, "w", encoding="utf-8") as f:
        f.write(page)

    for w in warnings:
        print("ATTENTION : " + w)
    photo_count = sum(len(o["photos"]) for o in payload["objectifs"])
    print(f"OK : {len(payload['objectifs'])} objectifs ({year}), {photo_count} photos.")
    print("FICHIER : " + os.path.abspath(out_path))


if __name__ == "__main__":
    main()
