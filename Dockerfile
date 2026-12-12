FROM node:22-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends git ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY package.json ./
RUN npm install --ignore-scripts
COPY src ./src
USER node
ENV HOST=0.0.0.0
EXPOSE 8787
CMD ["node","src/main.js"]
