#!/usr/bin/env python3
"""Build a self-contained Claude.ai / Claude Code plugin ZIP from tracked source files."""
import argparse
import json
import os
from pathlib import Path, PurePosixPath
import re
import subprocess
import zipfile

EPOCH = (2020, 1, 1, 0, 0, 0)
INCLUDE_ROOT = {
    "SKILLS.md", "README.md", "CHANGELOG.md", "LICENSE", "SECURITYFORGE.md",
    ".claude-plugin/plugin.json",
}
INCLUDE_DIRS = {"skills", "references", "tools"}
BLOCKED_PARTS = {".git", "node_modules", "__pycache__", ".next", ".qa-results", ".venv", "dist"}
SKILL_RE = re.compile(r"skills/[^/]+/SKILL\.md\Z")


def collect_files(root: Path):
    raw = subprocess.run(
        ["git", "-C", str(root), "ls-files", "-z"],
        capture_output=True, check=True,
    ).stdout
    tracked = [Path(os.fsdecode(part)) for part in raw.split(b"\0") if part]
    selected = []
    for rel in tracked:
        parts = PurePosixPath(rel.as_posix()).parts
        if (rel.as_posix() not in INCLUDE_ROOT and parts[0] not in INCLUDE_DIRS):
            continue
        if any(part in BLOCKED_PARTS or part.startswith(".env") or part in {".DS_Store", "storageState.json"} for part in parts):
            raise SystemExit(f"Unsafe tracked path: {rel}")
        target = root / rel
        if rel.is_absolute() or ".." in parts or target.is_symlink() or not target.is_file() or root not in target.resolve().parents:
            raise SystemExit(f"Invalid source file: {rel}")
        selected.append(rel)
    return sorted(selected, key=lambda p: p.as_posix())


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--root", type=Path, default=Path(__file__).resolve().parents[1])
    cli.add_argument("--output", type=Path, required=True)
    cli.add_argument("--expected-skills", type=int, default=111)
    args = cli.parse_args()
    root = args.root.resolve()
    base = json.loads((root / "plugin.json").read_text(encoding="utf-8"))
    claude = json.loads((root / ".claude-plugin/plugin.json").read_text(encoding="utf-8"))
    if base["name"] != claude.get("name") or base["version"] != claude.get("version"):
        raise SystemExit("ChatGPT and Claude manifest name/version mismatch")
    files = collect_files(root)
    names = {p.as_posix() for p in files}
    required = {"skills/cto-orchestration/SKILL.md", "references/skill-routing.md", "tools/architecture-impact-checker/README.md", ".claude-plugin/plugin.json"}
    if not required.issubset(names):
        raise SystemExit(f"Missing Claude plugin dependencies: {sorted(required - names)}")
    skill_count = sum(bool(SKILL_RE.fullmatch(n)) for n in names)
    if skill_count != args.expected_skills:
        raise SystemExit(f"Expected {args.expected_skills} skills, found {skill_count}")
    args.output.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(args.output, "w") as z:
        for rel in files:
            info = zipfile.ZipInfo(rel.as_posix(), date_time=EPOCH)
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = 0o644 << 16
            z.writestr(info, (root / rel).read_bytes(), compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)
    with zipfile.ZipFile(args.output) as z:
        if z.testzip() is not None or set(z.namelist()) != names or len(z.namelist()) != len(names):
            raise SystemExit("Claude ZIP integrity check failed")
    if args.output.stat().st_size >= 200 * 1024 * 1024:
        raise SystemExit("Claude ZIP exceeds 200 MB")
    print(json.dumps({"archive": str(args.output), "version": claude["version"], "skills": skill_count, "files": len(files), "bytes": args.output.stat().st_size}))


if __name__ == "__main__":
    main()
