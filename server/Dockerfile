FROM node:20-alpine

WORKDIR /app

# Install native dependencies required by sqlite3 build
RUN apk add --no-cache python3 make g++

COPY package.json package-lock.json* ./
RUN npm install --production

COPY . .

# Expose Render default port
EXPOSE 5000

ENV PORT=5000
ENV NODE_ENV=production

CMD ["npm", "start"]
