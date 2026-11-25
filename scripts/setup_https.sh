#!/usr/bin/env bash
# 백엔드 서버(EC2)에 nginx + Let's Encrypt 로 HTTPS 를 붙인다.
#
#   사용법 (EC2 에서 실행):  sudo bash scripts/setup_https.sh api.example.com admin@example.com
#
# 사전 준비
#   1) DNS: 도메인의 A 레코드를 이 서버 공인 IP(15.165.213.120)로 연결 (전파 확인: dig +short <도메인>)
#   2) EC2 보안그룹 인바운드: 80, 443 (0.0.0.0/0, ::/0) 허용
#   3) pm2 로 NestJS 가 PROJECT_PORT(5500) 에서 실행 중
#
# 결과: https://<도메인> → nginx(443) → 127.0.0.1:5500, http 는 https 로 리다이렉트, 인증서 자동 갱신.
set -euo pipefail

DOMAIN="${1:?도메인을 입력하세요. 예: api.example.com}"
EMAIL="${2:?인증서 만료 알림 받을 이메일을 입력하세요.}"
UPSTREAM_PORT="${UPSTREAM_PORT:-5500}"

if [[ $EUID -ne 0 ]]; then
  echo "sudo 로 실행하세요." >&2
  exit 1
fi

# 1) nginx, certbot 설치 (Ubuntu/Debian 또는 Amazon Linux)
if command -v apt-get >/dev/null; then
  apt-get update -y
  apt-get install -y nginx certbot python3-certbot-nginx
  CONF_PATH="/etc/nginx/sites-available/${DOMAIN}"
  ENABLE_LINK="/etc/nginx/sites-enabled/${DOMAIN}"
  rm -f /etc/nginx/sites-enabled/default
elif command -v dnf >/dev/null; then
  dnf install -y nginx certbot python3-certbot-nginx
  CONF_PATH="/etc/nginx/conf.d/${DOMAIN}.conf"
  ENABLE_LINK=""
else
  echo "지원하지 않는 OS 입니다. nginx/certbot 을 직접 설치하세요." >&2
  exit 1
fi

# 2) 리버스 프록시 설정 (certbot 이 이 server 블록에 443/인증서 설정을 추가한다)
cat > "$CONF_PATH" <<NGINX
server {
    listen 80;
    listen [::]:80;
    server_name ${DOMAIN};

    # 업체 사진 / 사업자등록증 업로드
    client_max_body_size 30m;

    location / {
        proxy_pass http://127.0.0.1:${UPSTREAM_PORT};
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_read_timeout 60s;
    }
}
NGINX
[[ -n "$ENABLE_LINK" ]] && ln -sf "$CONF_PATH" "$ENABLE_LINK"

nginx -t
systemctl enable --now nginx
systemctl reload nginx

# 3) 인증서 발급 + https 리다이렉트 설정
certbot --nginx -d "$DOMAIN" -m "$EMAIL" --agree-tos --non-interactive --redirect

# 4) 자동 갱신 확인
systemctl enable --now certbot.timer 2>/dev/null || true
certbot renew --dry-run

echo
echo "완료: https://${DOMAIN}"
curl -s -o /dev/null -w "확인 요청 HTTP 상태: %{http_code}\n" "https://${DOMAIN}/apidoc" || true
