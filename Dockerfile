# Build JavaScript on the build host; the final image can target ARM64 without emulation.
FROM --platform=$BUILDPLATFORM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json THIRD_PARTY.md ./
COPY scripts/ ./scripts/
RUN npm ci
COPY . .
RUN npm run build && tar --exclude=node_modules --exclude=dist --exclude=.git --exclude=public/engine --exclude=public/licenses -czf /tmp/chess-source.tar.gz . && cp /tmp/chess-source.tar.gz dist/chess-source.tar.gz

FROM nginxinc/nginx-unprivileged:1.29-alpine
COPY deploy/nginx.conf /etc/nginx/nginx.conf
COPY --from=build /app/dist /usr/share/nginx/html
USER 101:101
EXPOSE 8080
ENTRYPOINT ["nginx"]
CMD ["-g", "daemon off;"]
