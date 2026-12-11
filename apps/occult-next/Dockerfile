FROM node:24-alpine AS build
WORKDIR /app/apps/occult-next
COPY apps/occult-next/package.json apps/occult-next/package-lock.json apps/occult-next/.npmrc ./
RUN npm ci
COPY src /app/src
COPY apps/occult-next/src ./src
COPY apps/occult-next/static ./static
COPY apps/occult-next/vite.config.ts apps/occult-next/tsconfig.json ./
RUN npm run build
FROM nginx:alpine
COPY apps/occult-next/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/apps/occult-next/build /usr/share/nginx/html
EXPOSE 80
