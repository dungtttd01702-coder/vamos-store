# Multi-stage Dockerfile for VAMOS STORE (Node.js 24 Active LTS, matches engines >= 22.0.0)
FROM node:24-alpine AS builder

WORKDIR /app

# Copy dependency files
COPY package*.json ./

# Install all dependencies (including Tailwind for CSS build)
RUN npm ci --ignore-scripts

# Copy application files (.dockerignore excludes .env, .env.*, backups, report, docs, .git)
COPY . .

# Build production Tailwind CSS
RUN npm run build:css

# Production runner
FROM node:24-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

COPY package*.json ./
RUN npm ci --omit=dev --ignore-scripts && npm cache clean --force

COPY --from=builder /app/src ./src
COPY --from=builder /app/server.js ./server.js

# Ensure upload directory exists and is writable by non-root USER node (0755, never 777)
RUN mkdir -p /app/src/public/uploads/reviews \
  && chown -R node:node /app/src/public/uploads \
  && chmod 755 /app/src/public/uploads /app/src/public/uploads/reviews

USER node

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 3000) + '/health/live').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "server.js"]

