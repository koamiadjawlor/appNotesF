# Frontend Dockerfile
FROM node:22-alpine AS build
WORKDIR /app
COPY notes-frontend/package*.json ./
RUN npm ci
COPY notes-frontend/. .
RUN npm run build

FROM node:22-alpine AS serve
WORKDIR /app
COPY --from=build /app/dist ./dist
COPY notes-frontend/package*.json ./
RUN npm ci --omit=dev
EXPOSE 4173
CMD ["npx", "serve", "-s", "dist", "-l", "4173"]
