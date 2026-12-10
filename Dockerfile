FROM node:24-slim
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
ENV NEXT_PUBLIC_SITE_URL=http://localhost:3000
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
