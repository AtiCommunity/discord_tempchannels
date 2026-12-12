# TempChannels Discord Bot

Created by : Atineon

## Configuration

Copy `.env.example` to `.env` and fill in the values:

| Variable    | Description                                  |
| ----------- | -------------------------------------------- |
| `TOKEN`     | Discord bot token                            |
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

## License

This project is released under the [GNU Affero General Public License v3.0](LICENSE) (AGPL-3.0-only).
