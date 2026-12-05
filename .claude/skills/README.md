# Skills

Only the security skills are kept. Each skill folder keeps its upstream license.

## Security (secure coding, review and scanning)

`CLAUDE.md` at the repository root tells Claude to apply these on every code change.

| Skills | Source | Use |
|---|---|---|
| owasp-security | agamm/claude-code-owasp | OWASP Top 10:2025, ASVS 5.0, agentic AI security |
| web-security | mrhlaingbwardev/web-security-skill | Security patterns matched to the web feature being built |
| code-security, llm-security, semgrep | semgrep/skills (official Semgrep) | Secure coding rules by language, LLM app security, Semgrep scans |
| sentry-security-review, find-bugs, gha-security-review | getsentry/skills | Security code review, bug hunting, GitHub Actions review |
| sharp-edges, differential-review, supply-chain-risk-auditor, codeql, sarif-parsing, variant-analysis, fp-check | trailofbits/skills | Dangerous APIs, diff review, dependency risk, CodeQL, findings triage, variant hunting, false-positive checks |

## Design

| Skills | Source | Use |
|---|---|---|
| frontend-design | anthropics/skills (official), commit c82f95b | Distinctive visual direction, typography and copy that avoid templated defaults |
| ui-ux-pro-max, design, design-system, ui-styling, brand, banner-design, slides | nextlevelbuilder/ui-ux-pro-max-skill, npm `ui-ux-pro-max-cli@2.15.0` (`uipro init --ai claude --offline`) | Searchable styles, palettes, font pairings, UX rules and stack guidance; design tokens; shadcn/Tailwind styling |

Notes on ui-ux-pro-max: scripts run only when called. `design/scripts/{logo,icon,cip}` read `.env` files and call Gemini with `GEMINI_API_KEY`; `ui-styling/scripts/shadcn_add.py` runs shadcn commands in the project. Do not run these without asking.
