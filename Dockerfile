FROM node:20-alpine AS builder

WORKDIR /app

# Copy everything first
COPY . .

# Install dependencies
RUN npm ci

# Build
RUN npm run build

# Verify
RUN if [ ! -f "dist/main.js" ]; then \
      echo "Build failed - dist/main.js not found"; \
      echo "Contents of directory:"; \
      ls -la; \
      echo "Checking for dist:"; \
      ls -la dist/ 2>/dev/null || echo "No dist directory"; \
      exit 1; \
    fi

FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY --from=builder /app/dist ./dist
COPY healthcheck.js ./

EXPOSE 3000
CMD ["node", "dist/main.js"]
