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

CMD ["node", "src/main.js"]
