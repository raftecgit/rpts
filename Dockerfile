# ==========================================
# RPTS - RAFTEC Port Terminal Simulator
# ==========================================

# ==========================================
# Stage 1 - Development
# ==========================================

FROM node:22-bookworm-slim AS development

WORKDIR /app

COPY package.json package-lock.json ./

RUN npm ci --ignore-scripts

COPY . .

RUN npm run postinstall

EXPOSE 3000

CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]


# ==========================================
# Stage 2 - Build
# ==========================================

FROM development AS build

RUN npm run build


# ==========================================
# Stage 3 - Production
# ==========================================

FROM node:22-bookworm-slim AS production

WORKDIR /app

ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=3000

COPY --from=build --chown=node:node /app/.output ./.output

USER node

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", ".output/server/index.mjs"]
