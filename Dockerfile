FROM node:20-alpine AS builder
WORKDIR /app


COPY package*.json ./


RUN npm ci

# Copy full project
COPY . .

# Build NestJS
RUN npm run build


# -------- PRODUCTION IMAGE --------
FROM node:20-alpine
WORKDIR /app

# Install ONLY production deps
COPY package*.json ./
RUN npm ci --only=production

# Copy built output
COPY --from=builder /app/dist ./dist

# Copy migration runner for database migrations
COPY --from=builder /app/src/migration-runner.ts ./src/migration-runner.ts
COPY --from=builder /app/src/database ./src/database

EXPOSE 3000

CMD ["node", "dist/main.js"]
