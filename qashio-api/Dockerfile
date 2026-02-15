FROM node:22.8.0

WORKDIR /app

# Copy package files and install all dependencies (including dev)
COPY package*.json ./
RUN npm install

# Copy source code (used for initial build, overridden by volume mount in dev)
COPY . .

# Expose port
EXPOSE 3000

# Seed the database then start in dev mode with hot reload
# --clear clears ts-node compile cache on restart to avoid stale code
CMD ["sh", "-c", "npx ts-node -r tsconfig-paths/register src/seed.ts && npx ts-node-dev --respawn --transpile-only --no-notify --clear src/main.ts"]
