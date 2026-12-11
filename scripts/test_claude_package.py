#!/usr/bin/env python3
"""Validate the distribution archive, not Claude account-side installation."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import subprocess
import sys
import tempfile
import zipfile

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--archive", type=Path, required=True)
    parser.add_argument("--expected-skills", type=int, default=111)
    args = parser.parse_args()
    root = Path(__file__).resolve().parents[1]
    version = json.loads((root / "plugin.json").read_text())["version"]
    with zipfile.ZipFile(args.archive) as z:
        names = z.namelist()
        assert z.testzip() is None
        assert len(names) == len(set(names)), "Duplicate ZIP entries"
        assert all(not n.startswith("/") and ".." not in Path(n).parts for n in names), "Unsafe ZIP entry"
        assert not any("node_modules" in n or "/.env" in n or "/dist/" in n for n in names)
        assert sum(bool(re.fullmatch(r"skills/[^/]+/SKILL\.md", n)) for n in names) == args.expected_skills
        assert {"references/skill-routing.md", "tools/architecture-impact-checker/README.md", "skills/cto-orchestration/SKILL.md"}.issubset(names)
        manifest = json.loads(z.read(".claude-plugin/plugin.json"))
        assert manifest["name"] == "devflowforge" and manifest["version"] == version
    with tempfile.TemporaryDirectory() as temp:
        second = Path(temp) / "repeat.zip"
        subprocess.run(
            [sys.executable, str(root / "scripts/package_claude_plugin.py"), "--output", str(second), "--expected-skills", str(args.expected_skills)],
            check=True, capture_output=True,
        )
        assert hashlib.sha256(args.archive.read_bytes()).digest() == hashlib.sha256(second.read_bytes()).digest(), "Build is not reproducible"
    print(f"Claude plugin archive validated: {args.expected_skills} skills, v{version}, reproducible")


if __name__ == "__main__":
    main()
