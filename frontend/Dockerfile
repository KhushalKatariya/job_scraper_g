# Stage 1: Build the React application
FROM node:20-alpine AS build

WORKDIR /app

# Copy package requirements
COPY package*.json ./
RUN npm ci

# Copy source and build project
COPY . .
RUN npm run build

# Stage 2: Serve using Nginx
FROM nginx:stable-alpine

# Copy static assets from build stage
COPY --from=build /app/dist /usr/share/nginx/html

# Copy custom Nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Expose port
EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
