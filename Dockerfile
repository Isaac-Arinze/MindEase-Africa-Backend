FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install ALL dependencies (including devDependencies needed for build)
RUN npm ci --include=dev

# Copy source code
COPY . .

# Build application
RUN npm run build

# Production stage
FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install only production dependencies
RUN npm ci --omit=dev

# Copy built application from builder
COPY --from=builder /app/dist ./dist

# Copy migration files if needed
COPY --from=builder /app/src/migration-runner.ts ./src/migration-runner.ts
COPY --from=builder /app/src/database ./src/database

# Expose port
EXPOSE 3000

# Set environment variable
ENV PORT=3000

# Start the application                 
CMD ["node", "dist/main"]