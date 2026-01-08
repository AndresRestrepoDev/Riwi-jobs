FROM node:18-alpine

WORKDIR /app

COPY backend/package*.json ./
RUN npm ci

COPY backend/ ./
RUN npm run build

EXPOSE 3002
CMD ["npm", "run", "start:prod"]
