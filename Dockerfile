# Multi-stage build
FROM node:18-alpine AS frontend-builder

WORKDIR /app/frontend

COPY frontend/package*.json ./

RUN npm install

COPY frontend/ ./

RUN npm run build

# Production stage
FROM node:18-alpine AS production

WORKDIR /app

COPY backend/package*.json ./
RUN npm install

COPY backend/ ./

COPY --from=frontend-builder /app/frontend/build ./frontend/build/

RUN echo "Build timestamp: $(date)" > /tmp/build-info

RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001 && \
    chown -R nodejs:nodejs /app

USER nodejs

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:8080/api/health', (res) => { process.exit(res.statusCode === 200 ? 0 : 1) })"

CMD ["npm", "start"]
