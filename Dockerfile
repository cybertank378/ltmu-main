# syntax=docker/dockerfile:1.7
# =============================================================================
# Portal LTMNU Kota Tangerang (ltmu-main) — Production Multi-Stage Dockerfile
# =============================================================================

ARG NODE_VERSION=24

# 1. Stage Dependencies (dengan BuildKit npm cache)
FROM node:${NODE_VERSION}-alpine AS deps
RUN apk add --no-cache libc6-compat openssl
WORKDIR /app

COPY package.json package-lock.json ./
COPY prisma ./prisma

RUN --mount=type=cache,target=/root/.npm \
  npm ci --prefer-offline --no-audit --no-fund

# 2. Stage Builder (Prisma Generate + Next.js Standalone Build)
FROM node:${NODE_VERSION}-alpine AS builder
RUN apk add --no-cache libc6-compat openssl
WORKDIR /app

ARG NEXT_PUBLIC_PORTAL_URL=https://www.ltmnukotatangerang.com
ARG NEXT_PUBLIC_R2_PUBLIC_URL=

ENV NEXT_TELEMETRY_DISABLED=1
ENV NEXT_PUBLIC_PORTAL_URL=${NEXT_PUBLIC_PORTAL_URL}
ENV NEXT_PUBLIC_R2_PUBLIC_URL=${NEXT_PUBLIC_R2_PUBLIC_URL}

COPY --from=deps /app/node_modules ./node_modules
COPY . .

RUN npx prisma generate
RUN --mount=type=cache,target=/app/.next/cache \
  npm run build

# 3. Stage Runner (Minimal Production Runtime, Non-Root)
FROM node:${NODE_VERSION}-alpine AS runner
RUN apk add --no-cache openssl wget
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=4000
ENV HOSTNAME=0.0.0.0

RUN addgroup --system --gid 1001 nodejs \
  && adduser --system --uid 1001 nextjs

# Siapkan direktori storage upload, private & backups agar dimiliki user nextjs
RUN mkdir -p /app/storage/uploads /app/storage/private /app/backups \
  && chown -R nextjs:nodejs /app/storage /app/backups

COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/prisma ./prisma
COPY --from=builder --chown=nextjs:nodejs /app/prisma.config.ts ./prisma.config.ts
COPY --from=builder --chown=nextjs:nodejs /app/scripts ./scripts
COPY --from=builder --chown=nextjs:nodejs /app/src ./src
COPY --from=builder --chown=nextjs:nodejs /app/tsconfig.json ./tsconfig.json
COPY --from=builder --chown=nextjs:nodejs /app/node_modules ./node_modules

USER nextjs

EXPOSE 4000

HEALTHCHECK --interval=15s --timeout=5s --start-period=25s --retries=3 \
  CMD wget -qO- http://127.0.0.1:4000/api/health || exit 1

CMD ["node", "server.js"]
