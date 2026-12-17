FROM node:24

WORKDIR /app

ENV BUILD_TYPE=single

COPY package*.json ./
RUN npm ci

COPY HIDDEN.env .env
COPY tsconfig.json ./
COPY src ./src
COPY dye-hard ./dye-hard

RUN npm run build

EXPOSE 3000

CMD ["node", "--env-file=.env", "dist/src/index.js"]