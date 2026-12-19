FROM node:20-alpine
WORKDIR /app

COPY server.mjs index.html ./

ENV NODE_ENV=production
ENV ADMIN_PORT=3001
EXPOSE 3001

USER node
CMD ["node", "server.mjs"]
