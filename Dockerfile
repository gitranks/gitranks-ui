# syntax=docker/dockerfile:1
FROM node:26-alpine AS base

ARG NEXT_PUBLIC_URI
ENV NEXT_PUBLIC_URI=$NEXT_PUBLIC_URI
# Optional (`lib/env.public.ts`): empty, the site counts as it does without it.
ARG NEXT_PUBLIC_VISIT_REPORTS
ENV NEXT_PUBLIC_VISIT_REPORTS=$NEXT_PUBLIC_VISIT_REPORTS
# Optional (`lib/env.public.ts`): empty, the weekly email is not offered, and the schema check leaves its operations out.
ARG NEXT_PUBLIC_NEWSLETTER
ENV NEXT_PUBLIC_NEWSLETTER=$NEXT_PUBLIC_NEWSLETTER

FROM base AS deps
RUN apk update && apk add --no-cache libc6-compat
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN npm install -g corepack@latest
RUN corepack enable && corepack prepare pnpm@10 --activate
RUN pnpm i --frozen-lockfile

FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm install -g corepack@latest
RUN corepack enable && corepack prepare pnpm@10 --activate

# Optional (`lib/env.public.ts`): set, every switch that waits for the common release reads as off.
ARG CONTENT_ENGINE_HOLD
ENV CONTENT_ENGINE_HOLD=$CONTENT_ENGINE_HOLD
# Optional (`lib/env.ts`): the pages drawn by the build follow the same setting as the running site.
ARG FOLLOW_PROMPTS
ENV FOLLOW_PROMPTS=$FOLLOW_PROMPTS
# Optional: empty, the findings' pages are off, and the schema check leaves their operations out.
ARG FINDINGS_PAGES
ENV FINDINGS_PAGES=$FINDINGS_PAGES

# Secrets are mounted on a tmpfs and assigned inline so they reach `pnpm build`
# (and its children) without being written into any image layer. required=true
# fails the build outright rather than letting it succeed with empty values.
# The signing key and its id are given as the files' paths, never their values: the
# schema check and the pages' own calls read them, and no step has them in its environment.
RUN --mount=type=secret,id=uri_gitranks,required=true \
    --mount=type=secret,id=internal_jwt_secret,required=true \
    --mount=type=secret,id=cf_build_bypass_token,required=true \
    --mount=type=secret,id=jwt_signing_key,required=true \
    --mount=type=secret,id=jwt_signing_kid,required=true \
    URI_GITRANKS="$(cat /run/secrets/uri_gitranks)" \
    INTERNAL_JWT_SECRET="$(cat /run/secrets/internal_jwt_secret)" \
    CF_BUILD_BYPASS_TOKEN="$(cat /run/secrets/cf_build_bypass_token)" \
    JWT_SIGNING_KEY_FILE=/run/secrets/jwt_signing_key \
    JWT_SIGNING_KID_FILE=/run/secrets/jwt_signing_kid \
    pnpm build
 
FROM base AS runner
WORKDIR /app
ENV NODE_ENV production
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs
COPY --from=builder /app/public ./public

# Set the correct permission for prerender cache
RUN mkdir .next
RUN chown nextjs:nodejs .next

# Automatically leverage output traces to reduce image size
# https://nextjs.org/docs/advanced-features/output-file-tracing
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

# Copy and set up the page cache cleaner script. The marker is touched after every COPY of the
# build, so the cleaner can tell pages written at runtime (newer) from build output (not newer).
COPY --chown=nextjs:nodejs lib/shell/page-cache-cleaner.sh /app/lib/shell/page-cache-cleaner.sh
RUN chmod +x /app/lib/shell/page-cache-cleaner.sh && touch /app/.next/page-cache-build-marker

USER nextjs

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME=0.0.0.0

# Start both the cache cleaner (in background) and the node server (in foreground)
# Background process output will appear in docker logs
# The runtime page cache is emptied first: tag expiry (a refresh, a removal) is kept in memory only, so a page left on
# disk by the previous process could be served again after a restart in place. Build output is not under it.
CMD ["sh", "-c", "rm -rf /app/.next/server/route-cache; /app/lib/shell/page-cache-cleaner.sh 2>&1 & exec node server.js"]