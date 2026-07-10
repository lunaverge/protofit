# Contributing

Thanks for helping improve ProtoFit.

## Development Setup

ProtoFit has no runtime dependencies. Use Node.js 18 or newer.

```bash
npm run check
npm run pack:check
```

To test the CLI as a global command without publishing:

```bash
npm link
```

Then run `protofit init` inside a target frontend project.

## Contribution Guidelines

- Keep the CLI deterministic and lightweight.
- Do not make the CLI responsible for understanding target projects or rewriting prototype code.
- Put AI-client behavior in `templates/skills/shared/`.
- Keep `.protofit/` project output focused on target-project facts, specs, and reports.
- Avoid target-project-specific paths, framework assumptions, or business-domain examples in generic rules.
- Prefer concise docs that explain user-facing behavior over internal product reasoning.

## Validation

Before opening a pull request, run:

```bash
npm run check
npm run pack:check
```

If Skill templates changed, test at least one local installation path:

```bash
protofit install-skill cursor --path /tmp/protofit-skills-test --force
```

## Documentation

Update `README.md` for user-facing behavior changes. Use files in `docs/` for architecture notes, command contracts, and integration details.

## Release Checklist

Before publishing a new npm version:

```bash
npm run check
npm run pack:check
npm view protofit name version --registry=https://registry.npmjs.org
```

If `npm view protofit ...` returns `404 Not Found`, the package name is not currently published in the public npm registry.

Publish with:

```bash
npm publish --access public --registry=https://registry.npmjs.org
```

`prepublishOnly` runs `npm run check` and `npm run pack:check` automatically before publishing.
