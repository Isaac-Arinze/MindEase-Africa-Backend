FROM node:20-alpine AS builder
WORKDIR /app

# Copy package files first for caching
COPY package*.json ./

# Install ALL dependencies (prod + dev) — Prisma CLI needed here
RUN npm ci

# Copy full project
COPY . .

# Generate Prisma client BEFORE building
RUN npx prisma generate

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

# Copy Prisma client + engines
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/node_modules/@prisma ./node_modules/@prisma

EXPOSE 3000

CMD ["node", "dist/main.js"]
