# Simple static-site container for Render
FROM nginx:1.27-alpine

# Copy static game files
COPY index.html /usr/share/nginx/html/index.html
COPY style.css /usr/share/nginx/html/style.css
COPY game.js /usr/share/nginx/html/game.js
COPY README.md /usr/share/nginx/html/README.md

# Nginx template using Render's dynamic PORT
RUN mkdir -p /etc/nginx/templates
RUN cat > /etc/nginx/templates/default.conf.template <<'NGINX'
server {
  listen       ${PORT};
  server_name  _;
  root   /usr/share/nginx/html;
  index  index.html;

  location / {
    try_files $uri $uri/ /index.html;
  }
}
NGINX

# Render sets PORT automatically; keep a local default
ENV PORT=10000

EXPOSE 10000

CMD ["/bin/sh", "-c", "envsubst '$PORT' < /etc/nginx/templates/default.conf.template > /etc/nginx/conf.d/default.conf && exec nginx -g 'daemon off;'"]
