# Agent skills installed in this repository

The skills below are stored in the Codex-compatible .agents/skills directory. They are development-time instructions; they add no dependency to the WebOS application and do not change its production bundle.

## Requested skills

| Skill | Local directory | Source |
|---|---|---|
| Modern Web Guidance | .agents/skills/modern-web-guidance | [GoogleChrome/modern-web-guidance](https://github.com/GoogleChrome/modern-web-guidance) |
| Improve Codebase Architecture | .agents/skills/improve-codebase-architecture | [mattpocock/skills](https://github.com/mattpocock/skills) |
| TDD | .agents/skills/tdd | [mattpocock/skills](https://github.com/mattpocock/skills) |
| Code Review | .agents/skills/code-review | [mattpocock/skills](https://github.com/mattpocock/skills) |
| Implement | .agents/skills/implement | [mattpocock/skills](https://github.com/mattpocock/skills) |

## Supporting files included

The requested skills include supporting material: the architecture HTML report format, TDD test examples and mocking guidance. These have been copied alongside their parent skill files.

## Operating guidance

- Read the applicable skill before implementation; use TDD for behavior changes and Code Review before finalizing.
- Modern Web Guidance is mandatory before HTML/CSS/client-side JavaScript work. Its CLI searches and retrieves current guidance; the checked-in SKILL.md is a snapshot. Do not add the CLI to webos/package.json.
- The architecture skill is a deliberate review workflow, not a command to refactor every large file. Apply the deletion test and prioritize hot spots.
- TDD asks the agent to agree public seams and acceptance behavior before writing tests.
- Keep existing CI, accessibility, security and documentation gates. A skill never overrides a project rule.
- If a skill expects parallel sub-agents or a host-specific Skill tool unavailable in the current agent runtime, perform the same review steps directly and state the limitation. Do not claim parallel review occurred when it did not.

## Attribution and licenses

Google Chrome guidance is distributed under Apache-2.0; Matt Pocock skills are distributed under MIT. License texts are retained in .agents/skills/licenses/. Source repositories are linked above. The architecture and TDD skill references to codebase-design/grilling/domain-modeling have been made self-contained for this five-skill install.
