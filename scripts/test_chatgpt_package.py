#!/usr/bin/env python3
"""Verify the ChatGPT upload artifact contains exactly one plugin and no marketplaces."""
import argparse
import json
import re
import zipfile

parser = argparse.ArgumentParser()
parser.add_argument("--archive", required=True)
parser.add_argument("--expected-skills", type=int, default=111)
args = parser.parse_args()
with zipfile.ZipFile(args.archive) as package:
    names = package.namelist()
    assert package.testzip() is None
    assert len(names) == len(set(names)), "Duplicate ZIP entries"
    assert "plugin.json" in names and ".codex-plugin/plugin.json" in names
    assert not any(n.startswith((".agents/plugins/", ".claude-plugin/")) for n in names), "Other-platform marketplace in ChatGPT package"
    assert not any(n.endswith("/marketplace.json") for n in names), "Marketplace file in single-plugin upload"
    manifest = json.loads(package.read("plugin.json"))
    codex = json.loads(package.read(".codex-plugin/plugin.json"))
    assert manifest["name"] == codex["name"] == "devflowforge"
    assert manifest["version"] == codex["version"]
    count = sum(bool(re.fullmatch(r"skills/[^/]+/SKILL\.md", n)) for n in names)
    assert count == args.expected_skills, count
    print(f"Validated ChatGPT plugin upload: v{manifest['version']}, {count} skills, no marketplace files")
