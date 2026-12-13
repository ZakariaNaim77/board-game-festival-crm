# Build the Angular app
FROM node:22.23.2 AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

RUN npm run build


# Serve the production build with Nginx
FROM nginx:alpine

COPY --from=build /app/dist/gestion-festival/browser /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]