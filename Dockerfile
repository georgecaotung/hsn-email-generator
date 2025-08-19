FROM node:18

WORKDIR /usr/src/app

COPY package*.json ./
RUN npm install --production

COPY . .

ENV NODE_ENV=production
ENV DOTENV_CONFIG_PATH=.env.production

EXPOSE 3000

CMD ["node", "src/app.js"]
