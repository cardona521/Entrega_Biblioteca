FROM node:22-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install --omit=dev

COPY . .

ENV PORT=8080
ENV DATA_DIR=/datos

EXPOSE 8080

CMD ["node", "app.js"]