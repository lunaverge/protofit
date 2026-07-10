# Security Policy

## Reporting a Vulnerability

Please do not disclose security issues publicly before they have been reviewed.

If you find a vulnerability, report it through the project's issue tracker or the maintainer's preferred private contact channel once one is published in the repository metadata.

Include:

- Affected ProtoFit version.
- Operating system and Node.js version.
- Steps to reproduce.
- Impact and any known workaround.

## Scope

ProtoFit is a local CLI and AI-client workflow package. Security-sensitive areas include:

- Files written by `protofit init`.
- Global Skill installation paths.
- Generated `.protofit/` reports that may contain target-project metadata.
- Swagger/OpenAPI URLs or local files referenced during API adaptation.

Avoid committing secrets, internal API tokens, private Swagger URLs, or proprietary source excerpts into public reports or issues.
