FROM node:24 AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY tsconfig.json ./
COPY src ./src
COPY dye-hard ./dye-hard

RUN npm run build
RUN npm prune --omit=dev

FROM node:24-alpine AS production

WORKDIR /app
ENV NODE_ENV=production
ENV BUILD_TYPE=multi

COPY --from=builder --chown=node:node /app/node_modules ./node_modules
COPY --from=builder --chown=node:node /app/dist ./dist
COPY --from=builder --chown=node:node /app/package.json ./
COPY --from=builder --chown=node:node /app/dye-hard ./dye-hard
COPY --chown=node:node HIDDEN.env .env

USER node
EXPOSE 3000

CMD ["node", "--env-file=.env", "dist/src/index.js"]