# 𝟎% CᎾᎠᎬ BᏒᎬᎪᏦᎬᏒ — Docker image
FROM node:20-slim

RUN apt-get update && apt-get install -y --no-install-recommends \
    ffmpeg python3 build-essential git curl ca-certificates \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY package*.json ./
RUN npm install --legacy-peer-deps --omit=dev
COPY . .

ENV NODE_ENV=production
ENV TZ=Africa/Nairobi

CMD ["node", "index.js"]
