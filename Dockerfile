FROM node:20-alpine AS builder
WORKDIR /app

# Copy package files first for caching
COPY package*.json ./

# Install ALL dependencies (prod + dev)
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

EXPOSE 3000

CMD ["node", "dist/main.js"]
