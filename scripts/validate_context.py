"""Validate a context pack.

Exit codes: 0 clean (warnings allowed), 1 findings, 2 usage or internal error.
Nothing is written except an explicitly requested baseline file.
"""
from __future__ import annotations

import argparse
import json
import sys
from datetime import date, timedelta
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

import os
import posixpath
import re

import _packmodel as pm
import checks
from _mdtable import TableError


# --- the 2026-12-04 review's six blind spots -------------------------------------------
# Each of these was a claim the pack could not check, and each drifted: the manifest
# nothing read, a module list nothing resolved, the schema c06 half-read, a scoped size
# that went stale, a release no handoff entry recorded, and a task board with no next
# work. They are errors rather than warnings because each is a structural lie, not aging
# prose. They live here with the driver rather than in checks.py so that the validator's
# module boundary (one pure function per check) stays where the 2.0.0 pack put it.

WORD_NUMBERS = {
    "one": 1, "two": 2, "three": 3, "four": 4, "five": 5, "six": 6, "seven": 7,
    "eight": 8, "nine": 9, "ten": 10, "eleven": 11, "twelve": 12, "thirteen": 13,
    "fourteen": 14, "fifteen": 15, "sixteen": 16, "seventeen": 17, "eighteen": 18,
    "nineteen": 19, "twenty": 20,
}


def _number(word):
    if word.isdigit():
        return int(word)
    return WORD_NUMBERS.get(word.lower())


def _test_files(pack, scope):
    root = pack.root / scope
    if not root.is_dir():
        return 0
    total = 0
    for _dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = sorted(d for d in dirnames if d not in pm.SKIP_TOP)
        for name in filenames:
            if re.fullmatch(r".*\.test\.(?:ts|tsx|js|jsx|mts|cts)", name):
                total += 1
    return total


def c16_manifest(pack):
    """context-pack.json describes this pack, not the pack it was adopted from.

    scripts/adopt.py writes the file and nothing read it: the components drifted to
    five of the router's fourteen rows, and pack_version could disagree with VERSION
    with no finding. A manifest nothing reads is a claim, not metadata.
    """
    rel = "context-pack.json"
    if not pack.exists(rel):
        return [checks.F("manifest", "warning", rel, 0, "no context-pack.json in this pack")]
    try:
        data = json.loads(pack.read(rel))
    except json.JSONDecodeError as exc:
        return [checks.F("manifest", "error", rel, 0, "unparseable JSON: %s" % exc)]
    out = []
    ids = [(r.get("id") or "").strip() for r in pack.component_rows()]
    ids = [cid for cid in ids if cid]
    declared = data.get("components")
    if not isinstance(declared, list) or not all(isinstance(c, str) for c in declared):
        out.append(checks.F("manifest", "error", rel, 0,
                            "components is not a list of component ids"))
    else:
        missing = [cid for cid in ids if cid not in declared]
        extra = [cid for cid in declared if cid not in ids]
        if missing or extra:
            out.append(checks.F("manifest", "error", rel, 0,
                                "components disagree with the AGENTS.md table: missing %s, unknown %s"
                                % (", ".join(missing) or "-", ", ".join(extra) or "-")))
    version = pack.read("VERSION").strip()
    declared_version = str(data.get("pack_version", ""))
    if version and declared_version and declared_version != version:
        out.append(checks.F("manifest", "error", rel, 0,
                            "pack_version %r disagrees with VERSION %r"
                            % (declared_version, version)))
    adopted = str(data.get("adopted_at", ""))
    if adopted and not re.fullmatch(r"\d{4}-\d{2}-\d{2}", adopted):
        out.append(checks.F("manifest", "error", rel, 0,
                            "adopted_at is not a bare date: %r" % adopted))
    for field in ("modules", "dropped_rules"):
        value = data.get(field)
        if not isinstance(value, list):
            out.append(checks.F("manifest", "error", rel, 0, "%s is not a list" % field))
        elif not all(isinstance(v, str) for v in value):
            out.append(checks.F("manifest", "error", rel, 0,
                                "%s holds a non-string entry" % field))
    return out


def c17_module_paths(pack):
    """Every listed module is a directory under modules/, and no directory is unlisted.

    The router names the modules directory as a home, and the manifest names what was
    adopted into it. A listed module that does not exist claims content that was never
    copied; a directory no list names is invisible to every reader of the manifest.
    """
    rel = "context-pack.json"
    if not pack.exists(rel):
        return []
    try:
        data = json.loads(pack.read(rel))
    except json.JSONDecodeError:
        return []
    modules = data.get("modules")
    if not isinstance(modules, list):
        return []
    out = []
    for name in modules:
        if not isinstance(name, str):
            continue
        if not re.fullmatch(r"[a-z0-9][a-z0-9\-]*", name):
            out.append(checks.F("modules", "error", rel, 0,
                                "module name is not a plain directory name: %r" % name))
        elif not (pack.root / "modules" / name).is_dir():
            out.append(checks.F("modules", "error", rel, 0,
                                "listed module has no modules/%s/ directory" % name))
    base = pack.root / "modules"
    if base.is_dir():
        for p in sorted(base.iterdir()):
            if p.is_dir() and p.name not in modules:
                out.append(checks.F("modules", "error", "modules/" + p.name, 0,
                                    "module directory is not listed in context-pack.json"))
    return out


def c18_env_schema(pack):
    """docs/02 keeps the two tables its own rule needs, every row dated and attributed.

    c06 reads only the first table carrying Last verified and Verified by, so a changed
    header dropped the toolchain table from the freshness check silently. A missing
    column means the facts stopped stating their own verification: an error, not age.
    """
    rel = "docs/02-environment.md"
    tables = pack.tables(rel)
    machine = next((t for t in tables
                    if t.has("fact", "value", "verified by", "last verified")), None)
    toolchain = next((t for t in tables
                      if t.has("tool", "version", "verified by", "last verified")), None)
    out = []
    if machine is None:
        out.append(checks.F("env-schema", "error", rel, 0,
                            "no machine table with Fact, Value, Verified by and Last verified columns"))
    if toolchain is None:
        out.append(checks.F("env-schema", "error", rel, 0,
                            "no toolchain table with Tool, Version, Verified by and Last verified columns"))
    if machine is not None:
        for r in machine.rows:
            if any("ADAPT" in v for v in r.values()):
                continue
            if not r.get("verified by", "").strip():
                out.append(checks.F("env-schema", "error", rel, machine.line(),
                                    "machine row has no Verified by"))
    if toolchain is not None:
        for r in toolchain.rows:
            if any("ADAPT" in v for v in r.values()):
                continue
            if not r.get("verified by", "").strip():
                out.append(checks.F("env-schema", "error", rel, toolchain.line(),
                                    "toolchain row has no Verified by"))
            raw = r.get("last verified", "")
            if pm.parse_ts(raw) is None:
                out.append(checks.F("env-schema", "error", rel, toolchain.line(),
                                    "toolchain row has an unparseable Last verified: %r" % raw))
    return out


def c19_scoped_counts(pack):
    """A scoped entry's stated suite size matches the test files on disk.

    A count is a claim about this tree, and the scoped entry is where a newcomer starts:
    core's said 63 files when 72 existed, models 17 when 20 did. Only the sentence after
    Expected result is read; the command above it names a project, not a size. A statement
    with no number is correct too: decision 0042 prefers the exit code over a tally.
    """
    out = []
    pattern = re.compile(r"(\d+|%s)\s+(?:test\s+)?files?\b"
                         % "|".join(sorted(WORD_NUMBERS, key=len, reverse=True)), re.I)
    for rel in pack.scoped_agents():
        section = re.search(r"(?ms)^## Smallest validation command[ \t]*\n(.*?)(?=^## |\Z)",
                            pack.read(rel))
        if section is None:
            continue
        body = section.group(1)
        pos = body.find("Expected result")
        if pos < 0:
            continue
        claim = re.split(r"\n\s*\n", body[pos:])[0]
        claim = re.split(r"(?<=[.!?])\s+", claim)[0]
        actual = _test_files(pack, posixpath.dirname(rel))
        for m in pattern.finditer(claim):
            value = _number(m.group(1))
            if value is None or value == actual:
                continue
            out.append(checks.F("scoped-counts", "error", rel, 0,
                                "expected result claims %d test files; the component holds %d"
                                % (value, actual)))
    return out


def c20_handoff_milestones(pack):
    """Every release note's version appears in a handoff entry.

    The 0.1.0 publish had no handoff entry, which is how the pack lost the release that
    existed. The note is written before the entry; this check notices when it never comes.
    Rotation is respected: the archive is read too.
    """
    reports = pack.root / "docs" / "reports"
    if not reports.is_dir():
        return []
    notes = sorted(reports.glob("*-release-note.md"))
    if not notes:
        return []
    handoff = pack.read("docs/03-handoff.md")
    archive = pack.root / "docs" / "handoff"
    if archive.is_dir():
        for p in sorted(archive.glob("archive-*.md")):
            handoff += "\n" + p.read_text(encoding="utf-8", errors="replace")
    out = []
    for p in notes:
        m = re.search(r"(\d+\.\d+\.\d+)", p.name)
        if not m:
            continue
        version = m.group(1)
        if version not in handoff:
            out.append(checks.F("milestones", "error", "docs/reports/" + p.name, 0,
                                "no handoff entry names release %s" % version))
    return out


def c21_next_work(pack):
    """The live task table carries next work, not only history.

    docs/04's own contract says the table shows the present. A table whose rows are all
    blocked or done is a stopped project with no finding, which is the state the
    2026-12-04 review found. One pending or in_progress row is the minimum proof.
    """
    rel = "docs/04-tasks.md"
    t = checks.table_with(pack, rel, "id", "status")
    if t is None:
        return [checks.F("next-work", "error", rel, 0,
                         "no task table with id and status columns")]
    rows = [r for r in t.rows if (r.get("id") or "").strip()]
    live = [r for r in rows if (r.get("status") or "").strip() in ("pending", "in_progress")]
    if not live:
        return [checks.F("next-work", "error", rel, t.line(),
                         "the live table names no pending or in_progress task")]
    return []


def extra_checks(pack):
    """The six checks above, in the same error contract as checks.run_all."""
    out = []
    for fn in (c16_manifest, c17_module_paths, c18_env_schema,
               c19_scoped_counts, c20_handoff_milestones, c21_next_work):
        try:
            out.extend(fn(pack))
        except TableError as exc:
            out.append(checks.F(fn.__name__, "error", "", 0, "unparseable table: %s" % exc))
    return out


def load_baseline(path):
    """A missing or malformed baseline is no baseline: every finding is new. Fails closed.
    Returns (fingerprints or None, review_by, pack_version)."""
    if not path:
        return None, "", ""
    p = Path(path)
    if not p.is_file():
        print("WARNING: baseline %s does not exist; treating every finding as new" % path, file=sys.stderr)
        return None, "", ""
    try:
        data = json.loads(p.read_text(encoding="utf-8"))
        return (set(data["findings"]),
                str(data.get("review_by", "")),
                str(data.get("pack_version", "")))
    except (json.JSONDecodeError, KeyError, TypeError) as exc:
        print("WARNING: baseline %s is malformed (%s); treating every finding as new" % (path, exc), file=sys.stderr)
        return None, "", ""


def baseline_warnings(baselined, review_by, pack_version, this_version):
    """Why this baseline cannot be trusted to describe this pack. Never errors: a
    baseline is an aid, not a gate, so the exit code stays `1 if errors else 0` and
    the five --json keys do not change. An empty pack_version means a baseline written
    before the pack had a VERSION, which is not a finding."""
    if baselined is None:
        return []
    notes = []
    if pack_version and pack_version != this_version:
        notes.append("baseline was written for pack version %s, this pack is %s" % (pack_version, this_version))
    if review_by:
        try:
            lapsed = date.fromisoformat(review_by) < date.today()
        except ValueError:
            notes.append("baseline review_by %r does not parse as a date" % review_by)
        else:
            if lapsed:
                notes.append("baseline review_by %s has lapsed" % review_by)
    return notes


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description="Validate a context pack.")
    ap.add_argument("--root", default=".")
    ap.add_argument("--json", action="store_true")
    ap.add_argument("--baseline", default=None)
    ap.add_argument("--write-baseline", default=None)
    args = ap.parse_args(argv)
    pack = pm.Pack(Path(args.root).resolve())
    if not pack.exists("AGENTS.md"):
        print("ERROR: %s is not a context pack (no AGENTS.md)" % pack.root, file=sys.stderr)
        return 2
    found = checks.run_all(pack) + extra_checks(pack)
    if args.write_baseline:
        payload = {
            "pack_version": pack.read("VERSION").strip(),
            "review_by": (date.today() + timedelta(days=30)).isoformat(),
            "findings": sorted({f.fingerprint() for f in found}),
        }
        Path(args.write_baseline).write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")
        print("wrote baseline with %d findings, review_by %s" % (len(payload["findings"]), payload["review_by"]))
        return 0
    baselined, review_by, baseline_version = load_baseline(args.baseline)
    new = [f for f in found if not (baselined and f.fingerprint() in baselined)]
    old = len(found) - len(new) if baselined else 0
    errors = [f for f in new if f.severity == "error"]
    warnings = [f for f in new if f.severity == "warning"]
    # Warnings about the baseline itself, never findings and never errors: they cannot
    # change the exit code (`1 if errors else 0`) or --json, which keeps five keys.
    for note in baseline_warnings(baselined, review_by, baseline_version, pack.read("VERSION").strip()):
        print("WARNING: %s" % note, file=sys.stderr)
    if args.json:
        print(json.dumps({
            "new": [{"check": f.check, "severity": f.severity, "path": f.path,
                     "line": f.line, "message": f.message} for f in new],
            "baselined": old, "baseline_review_by": review_by,
            "errors": len(errors), "warnings": len(warnings),
        }, indent=2))
    else:
        for f in sorted(new, key=lambda f: (f.severity != "error", f.path, f.line)):
            where = "%s:%d" % (f.path, f.line) if f.path else "-"
            print("%-8s %-16s %-42s %s" % (f.severity.upper(), f.check, where, f.message))
        if old:
            print("%d finding(s) baselined" % old)
        if review_by:
            print("baseline review_by %s" % review_by)
        print("%d errors, %d warnings" % (len(errors), len(warnings)))
        # The ADAPT report, which is not a finding: it counts the markers a consumer still
        # has to fill in. Forms keep theirs on purpose, so this never changes the exit code
        # and never appears in --json, whose keys are a contract.
        adapt = checks.c00_adapt(pack)
        for f in sorted(adapt, key=lambda f: f.path):
            print("%-9s %-42s %s" % (f.severity.upper(), f.path, f.message))
        print("%d file(s) still carry ADAPT markers" % len(adapt))
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
