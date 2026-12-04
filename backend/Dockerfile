FROM node:24-alpine
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

EXPOSE 3000
# Migrations run from src via ts-node, so devDependencies stay in the image.
CMD ["sh", "-c", "npm run migration:run && node dist/main"]
