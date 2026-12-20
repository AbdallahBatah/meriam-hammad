"""Build the scoped theme stylesheets in app/themes/ from the sources in styles/.

The site has two designs that can be switched in Admin -> Settings -> Website design:
  - calm    (cream or white background, olive accents, soft fade-ins)   -> styles/calm.css
  - classic (dark honey design with the flying bee, cube and hex field) -> styles/classic.css
plus components shared by both                                          -> styles/shared.css

Every selector is prefixed so the two designs never leak into each other:
  calm    -> html:not([data-theme="classic"]) ...
  classic -> html[data-theme="classic"] ...
  shared  -> html[data-theme] ...

Usage:  pip install tinycss2  &&  python3 scripts/build-themes.py
"""
import os
import re
import tinycss2

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JOBS = [
    ("styles/calm.css", "app/themes/calm.css", ':not([data-theme="classic"])'),
    ("styles/classic.css", "app/themes/classic.css", '[data-theme="classic"]'),
    ("styles/shared.css", "app/themes/shared.css", "[data-theme]"),
]
RECURSE = {"media", "supports", "container", "layer"}


def split_selectors(text):
    out, depth, cur = [], 0, ""
    for ch in text:
        if ch in "([":
            depth += 1
        elif ch in ")]":
            depth -= 1
        if ch == "," and depth == 0:
            out.append(cur)
            cur = ""
        else:
            cur += ch
    out.append(cur)
    return [s.strip() for s in out if s.strip()]


HTML_LEVEL = re.compile(r'^((?:\.(?:is-ready|fx-off|no-js)|\[(?:dir|lang|data-theme)[^\]]*\])+)(.*)$', re.S)


def scope(sel, attr):
    m = HTML_LEVEL.match(sel)
    if m:  # classes/attributes that live on <html> itself
        return "html" + attr + m.group(1) + m.group(2)
    if sel.startswith(":root"):
        return "html" + attr + sel[len(":root"):]
    if sel == "html" or sel.startswith(("html[", "html.", "html:", "html ")):
        return "html" + attr + sel[4:]
    return "html" + attr + " " + sel


def process(rules, attr):
    out = []
    for r in rules:
        if r.type == "qualified-rule":
            prelude = tinycss2.serialize(r.prelude).strip()
            sels = ", ".join(scope(s, attr) for s in split_selectors(prelude))
            out.append(sels + " {" + tinycss2.serialize(r.content) + "}")
        elif r.type == "at-rule":
            if r.lower_at_keyword in RECURSE and r.content is not None:
                inner = tinycss2.parse_rule_list(r.content, skip_comments=True, skip_whitespace=True)
                out.append("@" + r.at_keyword + tinycss2.serialize(r.prelude) + "{\n" + "\n".join(process(inner, attr)) + "\n}")
            else:  # @keyframes, @property, @font-face… stay global
                out.append(tinycss2.serialize([r]))
    return out


os.makedirs(os.path.join(ROOT, "app/themes"), exist_ok=True)
for src, dst, attr in JOBS:
    text = open(os.path.join(ROOT, src), encoding="utf-8").read()
    rules = tinycss2.parse_stylesheet(text, skip_comments=True, skip_whitespace=True)
    css = "/* Generated from " + src + " by scripts/build-themes.py — edit the source, not this file. */\n" + "\n".join(process(rules, attr)) + "\n"
    open(os.path.join(ROOT, dst), "w", encoding="utf-8").write(css)
    print(dst, len(css) // 1024, "KB")
