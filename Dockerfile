FROM node:20-alpine AS builder
WORKDIR /app

# Copy package files
COPY package*.json ./
RUN npm ci

# Install Nest CLI globally
RUN npm install -g @nestjs/cli

# Copy source code
COPY . .

# Build the application
RUN npm run build

# Production stage
FROM node:20-alpine
WORKDIR /app

# Copy package files
COPY package*.json ./
RUN npm ci --only=production

# Copy built application
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/src/migration-runner.ts ./src/migration-runner.ts
COPY --from=builder /app/src/database ./src/database

EXPOSE 3000

# Use PORT from environment
ENV PORT=3000
CMD ["sh", "-c", "npm run start:prod"]