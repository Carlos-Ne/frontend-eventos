# Imagem do frontend de TESTE (Next.js 16 em modo standalone).
# O endereço da API entra no build, porque o Next "assa" as variáveis
# NEXT_PUBLIC_* no JavaScript do navegador.
#   docker build --build-arg NEXT_PUBLIC_API_URL=http://localhost:3002 -t frontend-eventos .

FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
ARG NEXT_PUBLIC_API_URL=http://localhost:3002
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3003 HOSTNAME=0.0.0.0
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public
USER node
EXPOSE 3003
CMD ["node", "server.js"]
