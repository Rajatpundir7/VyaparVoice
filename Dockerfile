# ─── Multi-Stage Dockerfile for Render / Production ───
# Stage 1: Build Frontend UI
FROM node:20-alpine AS frontend-builder
WORKDIR /app/frontend

COPY vyaparvoice/package.json vyaparvoice/package-lock.json* ./
RUN npm install

COPY vyaparvoice/ ./
RUN npm run build

# Stage 2: Production Backend Server with Database & Embedded Static UI
FROM node:20-alpine
WORKDIR /app

RUN apk add --no-cache python3 make g++

COPY server/package.json server/package-lock.json* ./
RUN npm install --production

COPY server/ ./
COPY --from=frontend-builder /app/frontend/dist ./public

EXPOSE 5000

ENV PORT=5000
ENV NODE_ENV=production

CMD ["npm", "start"]
