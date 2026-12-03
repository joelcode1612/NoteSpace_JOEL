FROM node:24-bookworm-slim AS build
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM node:24-bookworm-slim
ENV NODE_ENV=production PORT=3000 DB_PATH=/app/backend/data/notes.db
WORKDIR /app/backend
COPY backend/package*.json ./
RUN npm ci --omit=dev
COPY backend/src ./src
COPY --from=build /app/frontend/dist /app/frontend/dist
RUN mkdir -p /app/backend/data && chown -R node:node /app
USER node
EXPOSE 3000
CMD ["node", "src/server.js"]
