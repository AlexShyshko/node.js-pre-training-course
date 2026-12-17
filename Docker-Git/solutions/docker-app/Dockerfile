FROM node:24-alpine

WORKDIR /app

# Doesn't require any NPM dependency for this task
# COPY package.json ./
# COPY package-lock.json ./
# COPY package*.json ./
# RUN npm install --omit=dev

COPY . .
COPY HIDDEN.env .env

EXPOSE 3000

CMD ["npm", "run", "start:task3"]