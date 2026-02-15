FROM node:18-alpine

WORKDIR /app

# Copy package files and install all dependencies
COPY package*.json ./
RUN npm ci

# Copy source code (used for initial build, overridden by volume mount in dev)
COPY . .

# Expose the port the app runs on
EXPOSE 3000

# Start in dev mode with hot reload
CMD ["npm", "run", "dev"]
