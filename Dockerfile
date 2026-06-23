# ============================================================
# Frontend PNAE Lite - build multi-stage (Vite -> Nginx)
# ============================================================

# ---- Estagio 1: build (Node) ----
FROM node:20-alpine AS build
WORKDIR /app

COPY package*.json ./
RUN npm ci

# URL da API embutida no bundle em tempo de build (o browser acessa o backend
# pelo host, por isso o default aponta para localhost:8080).
ARG VITE_API_BASE_URL=http://localhost:8080
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL

COPY . .
RUN npm run build

# ---- Estagio 2: runtime (Nginx servindo os estaticos) ----
FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
