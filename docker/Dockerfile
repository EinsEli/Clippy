FROM node:22-alpine AS base

FROM base AS deps

# Check https://github.com/nodejs/docker-node/tree/b4117f9333da4138b03a546ec926ef50a31506c3#nodealpine to understand why libc6-compat might be needed.
RUN apk add --no-cache libc6-compat

WORKDIR /app

# Install dependencies based on the preferred package manager
COPY package.json yarn.lock* package-lock.json* pnpm-lock.yaml* ./
COPY prisma/* ./prisma/
RUN \
  if [ -f yarn.lock ]; then yarn --frozen-lockfile; \
  elif [ -f package-lock.json ]; then npm ci; \
  elif [ -f pnpm-lock.yaml ]; then corepack enable pnpm && pnpm i; \
  else echo "Lockfile not found." && exit 1; \
  fi

# 2. Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

RUN npx prisma generate
# Placeholders, the real values are read from the environment at runtime
RUN AUTH_URL=http://localhost:3000 AUTH_SECRET=placeholder-only-used-during-the-build npm run build

# 3. Production image, copy all the files and run next
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production

# The Prisma CLI is not part of the standalone output but needed to apply migrations on startup
# renovate: datasource=npm depName=prisma
ENV PRISMA_VERSION=6.19.3
RUN npm install -g prisma@${PRISMA_VERSION}

COPY prisma ./prisma

# Automatically leverage output traces to reduce image size
# https://nextjs.org/docs/advanced-features/output-file-tracing
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

EXPOSE 3000

ENV PORT=3000

CMD ["sh", "-c", "echo 'Waiting 10 seconds for Database startup...' && sleep 10 && prisma migrate deploy --schema=./prisma/schema.prisma && HOSTNAME=0.0.0.0 node server.js"]