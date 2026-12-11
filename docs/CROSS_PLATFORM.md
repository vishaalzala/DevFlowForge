# Use DevFlowForge in ChatGPT and Claude.ai

**Project:** https://github.com/vishaalzala/DevFlowForge  
**Maintainer:** Vishaal Zala  
**Current package:** v0.13.2, 111 skills

DevFlowForge's `skills/*/SKILL.md` files are the single source of truth. The formats are related, but a ChatGPT plugin installation is **not** automatically copied to your Claude account (or vice versa).

## ChatGPT web

1. Select the installed DevFlowForge plugin in your chat using `@DevFlowForge`, or find it in the Plugin Directory if you have access.
2. For a new or outdated installation, download the full `DevFlowForge-v0.13.2-New-Plugin.zip` artifact produced by the repository's `Validate plugin` GitHub Actions run and upload/update it through your workspace's **Plugins** controls if permitted.
3. Connect GitHub or other development tools separately. Skills do not grant repository permissions or run code autonomously.

**Important:** A repo version bump does not update an existing manually installed private ChatGPT plugin. Check the displayed version before assuming you have the newest skills.

Reference: https://help.openai.com/en/articles/20001256-plugins-in-chatgpt

## Claude.ai web / Claude Desktop chat

**Option A — Install from this GitHub marketplace (where available):**

1. Open https://claude.ai/plugins (or **Customize > Plugins**).
2. Choose **Add > Add marketplace > Add from a repository**.
3. Enter `vishaalzala/DevFlowForge` or `https://github.com/vishaalzala/DevFlowForge`.
4. In the new `devflowforge-marketplace`, install **devflowforge**. Use the Plugins tab or type `/` in Claude chat to find the skills.

**Option B — Upload a plugin ZIP:**

1. Go to https://github.com/vishaalzala/DevFlowForge/actions/workflows/validate.yml, select a completed green run on `main`, and download its `DevFlowForge-v0.13.2-Claude-Plugin` artifact.
2. Extract the GitHub Actions outer artifact ZIP; the contained `DevFlowForge-v0.13.2-Claude.zip` is the **plugin file to upload**. Do **not** upload the ChatGPT ZIP.
3. In Claude.ai, open **Customize > Plugins** or https://claude.ai/plugins, choose **Add > Upload plugin**, and select the Claude ZIP. If your UI has an older Skills menu, use **Customize > Skills > Create skill > Upload a skill** for individual skill ZIPs (not the whole plugin).
4. Enable DevFlowForge and use it in Claude chat.

Claude.ai account settings, region, plan and organization policies may restrict installation. An upload or marketplace listing does not establish that the plugin was installed on your account. Claude's web chat does not necessarily run local browser, Node, repository or CI tooling; configure an authorized connected tool or suitable runtime.

Reference: https://support.claude.com/en/articles/13837440-use-plugins-in-claude

## Claude Code (different from Claude.ai web chat)

The same GitHub marketplace may be installed with:

```text
/plugin marketplace add vishaalzala/DevFlowForge
/plugin install devflowforge@devflowforge-marketplace
```

Or test a local clone using `claude --plugin-dir ./DevFlowForge`. Claude Code has different filesystem and tool capabilities from Claude.ai.

Reference: https://code.claude.com/docs/en/plugin-marketplaces

## Distribution builds

```bash
python scripts/validate_plugin.py
python scripts/package_plugin.py --output dist/DevFlowForge-v0.13.2-New-Plugin.zip --expected-skills 111
python scripts/package_claude_plugin.py --output dist/DevFlowForge-v0.13.2-Claude.zip --expected-skills 111
python scripts/test_claude_package.py --archive dist/DevFlowForge-v0.13.2-Claude.zip --expected-skills 111
```

The Claude ZIP is a **single plugin** with `.claude-plugin/plugin.json`, all `skills/*/SKILL.md`, and necessary `references/` and `tools/` resources. It excludes unrelated repository and GitHub workflow files. Builds are deterministic and checked in CI; that is **not** a live Claude.ai installation test.

## What carries over

- Portable skill instructions, routing advice, safety checks, reference documents and source-distributed local tools.
- Your separately connected GitHub and data permissions, browser access, model choice, memory, and scheduling **do not** carry over across the platforms.
- Keep DevFlowForge version and skill count in all manifests aligned. Each platform may require a separate manual update and acceptance test.

## Troubleshooting

- **Claude shows no skills:** confirm plugin is installed and enabled in Customize > Plugins; check any organization restrictions.
- **Claude installed only one skill:** use the **plugin ZIP**, not a single `SKILL.md` or a ZIP of just a skill folder.
- **Missing runtime:** instructions are present, but Playwright and Node.js tools need a permitted execution environment and separately installed dependencies.
- **Outdated ChatGPT plugin:** install/update the current ChatGPT ZIP; a repository-only change doesn't publish it to your personal plugin.
- **Public repository marketplace unavailable to your organization:** use manual ZIP upload or follow your admin's approved private-repository marketplace policy.

