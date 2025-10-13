# server/Dockerfile

# ---- Stage 1: Build the TypeScript code ----
# Use a specific Node.js version for consistency
FROM node:20-alpine AS builder

# Set the working directory inside the container
WORKDIR /app

# Install pnpm
RUN npm install -g pnpm

# Copy dependency definition files
COPY package.json pnpm-lock.yaml ./

# Install all dependencies (including dev dependencies for building)
RUN pnpm install --frozen-lockfile

# Copy the rest of the application source code
COPY . .

# Build the TypeScript project into JavaScript
RUN pnpm run build


# ---- Stage 2: Create the final production image ----
# Use a slim, secure base image
FROM node:20-alpine

WORKDIR /app

# Install pnpm again in the new stage
RUN npm install -g pnpm

# Copy dependency files again
COPY package.json pnpm-lock.yaml ./

# Install ONLY production dependencies to keep the image small
RUN pnpm install --prod --frozen-lockfile

# Copy the built application from the 'builder' stage
COPY --from=builder /app/dist ./dist

# Expose the port the app runs on
EXPOSE 3001

# The command to start the application when the container launches
CMD ["node", "dist/index.js"]