# Step 1: Build the Angular Application
FROM node:24.12.0-alpine3.23 AS build-step1

# Set the current working directory for all commands
WORKDIR /app

# Upgrade busybox-related packages in build stage to address CVEs
RUN apk update && apk upgrade --no-cache busybox busybox-binsh ssl_client || true

# Copy package.json and package-lock.json to install dependencies
COPY package.json package-lock.json ./

# Install Angular CLI and application dependencies in a single layer
RUN npm install

# Copy the entire application code to the working directory
COPY . .

# Build the Angular app
RUN npm run build

#Set permissions for the script to execute it.
RUN chmod 777 /app/scripts/setup-runtime-env.sh

# Step 2: Set up the production environment using Nginx
FROM nginxinc/nginx-unprivileged:1.28.0-alpine-slim

# Copy the built Angular app from the previous stage (owned by nginx)
COPY --chown=nginx:nginx --from=build-step1 /app/dist/browser /usr/share/nginx/html

# Copy custom Nginx configuration
COPY nginx.conf /etc/nginx/nginx.conf

# Set file permissions to allow Nginx to access the assets
RUN chmod -R 777 /usr/share/nginx/html/assets/config

# Copy and set the runtime environment script
COPY --chown=nginx:nginx --from=build-step1 /app/scripts/setup-runtime-env.sh /docker-entrypoint.d/

# Add a basic healthcheck (nginx-unprivileged listens on 8080 by default)
HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/ || exit 1

# Run as non-root explicitly for policy compliance
USER nginx
EXPOSE 8080
