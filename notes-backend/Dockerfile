# Backend Dockerfile
FROM node:22-alpine
WORKDIR /app
COPY notes-backend/package*.json ./
RUN npm ci --omit=dev
COPY notes-backend/. .
EXPOSE 3001
CMD ["node", "server.js"]
