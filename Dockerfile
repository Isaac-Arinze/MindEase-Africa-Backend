FROM node:20-alpine AS builder
WORKDIR /app

# Copy package files first for caching
COPY package*.json ./

# Install all dependencies (including dev) – Prisma CLI lives here
RUN npm ci

# Copy the rest of the source
COPY . .

# Generate Prisma client BEFORE building
RUN npx prisma generate

# Build the project
RUN npm run build


# ----------- PRODUCTION IMAGE -------------
FROM node:20-alpine
WORKDIR /app

# Only install production deps
COPY package*.json ./
RUN npm ci --only=production

# Copy built app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma

# REMOVE HEALTHCHECK – Cloud Run handles this
# COPY healthcheck.js ./

EXPOSE 3000

CMD ["node", "dist/main.js"]
