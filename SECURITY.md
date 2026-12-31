# Security Policy

## Supported versions

Security fixes target the latest release in each supported major line.

| Package | Supported line |
| --- | --- |
| `react-material-expressive` | 2.x |
| `vue-material-expressive` | 1.x |

Earlier major lines are unsupported. Include the package name and installed
version when reporting an issue.

## Reporting a vulnerability

Please report security issues **privately** rather than opening a public
issue. Email **germandavid.silva@gmail.com** with:

- a description of the issue and its impact,
- steps to reproduce (a minimal example helps), and
- affected version(s).

You can expect an acknowledgement within a few days. Once a fix is available
it will be released and the report credited (unless you prefer to remain
anonymous).

Note: this is a presentational UI library — it renders consumer-provided
content and runs no network or server code — so most reports will concern
unsafe defaults (e.g. unescaped output paths) rather than runtime exploits.
