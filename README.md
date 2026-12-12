# TempChannels

[![License: AGPL v3](https://img.shields.io/badge/License-AGPL_v3-blue.svg)](LICENSE)

A Discord bot (discord.js 14, Node.js 22) that creates temporary voice channels and deletes them as soon as they are empty.

Created by [Atineon](https://github.com/Atineon). Free and open source software: contributions are welcome.

## Features

- Temporary voice channels created on demand and removed when empty.
- Channel ownership, with commands to manage a channel and transfer it.
- Persistent data, so channels survive a restart (a sweep cleans up leftovers).
- Ready to run with Docker.

## Getting started

## Configuration

Copy `.env.example` to `.env` and fill in the values:

| Variable    | Description                                   |
| ----------- | --------------------------------------------- |
| `TOKEN`     | Discord bot token                             |
| `CLIENT_ID` | Discord application ID (to register commands) |

## Run with Docker

```bash
cp .env.example .env   # then edit .env
docker compose up -d --build
docker compose logs -f
```

Persistent data lives in `/app/data`, mounted on the `tempchannels-data` named volume, so it survives container updates.

Stop with `docker compose down` (add `-v` to also delete the data volume).

## Run without Docker

```bash
npm ci
npm start
```

## Contributing

Contributions (bug reports, ideas, pull requests) are welcome.

1. Open an issue first for anything big, so we can agree on the approach.
2. Fork the repository, then create a branch named `type/short-description` (`feat/`, `fix/`, `docs/`, `refactor/`, `test/`, `chore/`, `ci/`), never on `main`.
3. Develop test first: `npm test` (`node --test`) and `npm run lint` must pass.
4. Write commits and the pull request title in [Conventional Commits](https://www.conventionalcommits.org/) format (`feat(voice): ...`, `fix(ci): ...`); versions and the changelog are generated from them by release-please.
5. Open a pull request against `main`. Automated checks are described in [docs/ci.md](docs/ci.md).

Never commit your bot token: it belongs in `.env` only (see `.env.example`).

## License

This project is released under the [GNU Affero General Public License v3.0](LICENSE) (AGPL-3.0-only). If you run a modified version as a network service, you must make its source code available to its users.
