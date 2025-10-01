# syntax=docker/dockerfile:1.7
########################################
# Builder
########################################
FROM node:22.12.0-slim AS deps
WORKDIR /app

ENV NODE_ENV=development \
    npm_config_loglevel=warn

COPY package*.json ./

RUN --mount=type=cache,target=/root/.npm \
    npm ci

########################################
# Build
########################################
FROM node:22.12.0-slim AS build
WORKDIR /app

ENV NODE_ENV=development

COPY --from=deps /app/node_modules ./node_modules
COPY . .

RUN --mount=type=cache,target=/root/.npm \
    npm run build

RUN npm prune --omit=dev

########################################
# Runtime (минимальный)
########################################
FROM node:22.12.0-slim AS runner
WORKDIR /app

ENV NODE_ENV=production \
    NODE_OPTIONS=--enable-source-maps \
    TZ=UTC \
    UV_THREADPOOL_SIZE=4

USER node

COPY --chown=node:node package*.json ./
COPY --chown=node:node --from=build /app/node_modules ./node_modules
COPY --chown=node:node --from=build /app/dist ./dist

USER root
RUN apt-get update && apt-get install -y --no-install-recommends wget \
    && rm -rf /var/lib/apt/lists/*
USER node

HEALTHCHECK --interval=30s --timeout=3s --retries=3 CMD wget -qO- http://127.0.0.1:3000/health || exit 1

EXPOSE 3000

CMD ["node", "dist/main.js"]
