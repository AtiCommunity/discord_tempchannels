FROM node:22-alpine

ENV NODE_ENV=production
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY config.json ./
COPY src ./src

# Persistent data (mounted as a volume), writable by the unprivileged user
RUN mkdir -p /app/data && chown -R node:node /app/data
USER node

# The bot has no HTTP endpoint: check that the node process is alive
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
    CMD ["sh", "-c", "pgrep -x node > /dev/null || exit 1"]

CMD ["node", "src/main.js"]
