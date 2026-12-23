# 지니 HI 서버 배포 (EC2 한 대 + S3)

서버(NestJS)와 DB(PostgreSQL)를 EC2 한 대에 함께 둔다. RDS는 쓰지 않는다.
S3는 질문·문의 사진 저장에만 쓴다. Nginx가 HTTPS(Let's Encrypt)를 받아 서버(3000번)로 넘긴다.

```
앱 ──HTTPS(443)──▶ Nginx ──▶ Node(127.0.0.1:3000, pm2) ──▶ PostgreSQL(127.0.0.1:5432)
                                     └──▶ S3 (사진 업로드·삭제, EC2 IAM 역할)
```

아래 예시에서 바꿔 써야 하는 값:

| 예시 | 실제 값 |
|---|---|
| `api.example.com` | 서버 도메인 |
| `geniehi-uploads` | S3 버킷 이름 |
| `geniehi-key.pem` | EC2 키 페어 파일 |
| `<EIP>` | EC2 탄력적 IP |

---

## 1. 준비물

- 도메인 1개. SSL 인증서를 받으려면 도메인이 필요하다. IP만으로는 Let's Encrypt 인증서를 받을 수 없다.
- 지니 HI용 Firebase 서비스 계정 JSON (푸시)
- 솔라피 키, 카카오 REST 키
- 리전: 서울 `ap-northeast-2`

## 2. S3 버킷 만들기

1. S3 → 버킷 만들기
   - 이름: `geniehi-uploads`, 리전: 서울
   - 객체 소유권: **ACL 비활성화됨(권장)** 그대로 둔다. 서버는 ACL 없이 올린다.
   - 퍼블릭 액세스 차단 설정: 아래 두 개만 **해제**한다. 버킷 정책으로 사진만 공개하기 위해서다.
     - "새 퍼블릭 버킷 또는 액세스 지점 정책을 통해 부여된 … 차단"
     - "임의의 퍼블릭 버킷 또는 액세스 지점 정책을 통해 부여된 … 차단"
2. 버킷 → 권한 → 버킷 정책. 사진 폴더(`question/`, `inquiry/`)만 누구나 읽을 수 있게 한다. DB 백업이 들어가는 `backups/`는 공개하지 않는다.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadImages",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": [
        "arn:aws:s3:::geniehi-uploads/question/*",
        "arn:aws:s3:::geniehi-uploads/inquiry/*"
      ]
    }
  ]
}
```

사진 주소는 `https://geniehi-uploads.s3.ap-northeast-2.amazonaws.com/question/<uuid>.jpg` 형식이다.

## 3. EC2용 IAM 역할 만들기

액세스 키를 `.env`에 넣지 않고, EC2에 역할을 붙여 S3 권한을 준다. 키가 유출될 일이 없다.

1. IAM → 정책 생성 → JSON

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["s3:PutObject", "s3:DeleteObject", "s3:GetObject"],
      "Resource": "arn:aws:s3:::geniehi-uploads/*"
    }
  ]
}
```

   이름: `geniehi-s3-access`

2. IAM → 역할 생성 → 신뢰할 수 있는 엔터티: AWS 서비스, 사용 사례: **EC2** → 위 정책 연결 → 이름: `geniehi-ec2-role`

## 4. EC2 인스턴스 만들기

EC2 → 인스턴스 시작

| 항목 | 값 |
|---|---|
| AMI | Ubuntu Server 24.04 LTS (x86) |
| 유형 | `t3.small`(메모리 2GB) 이상. 사용자가 늘면 `t3.medium` |
| 키 페어 | 새로 만들기 → `geniehi-key.pem` 내려받아 보관 |
| 스토리지 | 30GB gp3 |
| 고급 세부 정보 → IAM 인스턴스 프로파일 | `geniehi-ec2-role` |

보안 그룹 (`geniehi-sg`) 인바운드 규칙:

| 포트 | 소스 | 용도 |
|---|---|---|
| 22 | **내 IP** | SSH. 0.0.0.0/0으로 열지 않는다. |
| 80 | 0.0.0.0/0, ::/0 | 인증서 발급, HTTPS로 넘기기 |
| 443 | 0.0.0.0/0, ::/0 | HTTPS |

3000(Node)과 5432(Postgres)는 **열지 않는다.** 둘 다 서버 안에서만 쓴다.

## 5. 탄력적 IP와 도메인 연결

1. EC2 → 탄력적 IP → 할당 → 작업 → 연결 → 위 인스턴스 선택. 재시작해도 IP가 바뀌지 않는다.
2. 도메인 DNS(가비아, Route 53 등)에 A 레코드 추가: `api.example.com` → `<EIP>`
3. 로컬에서 확인: `nslookup api.example.com` 결과가 `<EIP>`이면 된다.

## 6. 서버 접속과 기본 설정

```bash
chmod 400 geniehi-key.pem
ssh -i geniehi-key.pem ubuntu@<EIP>
```

이후 명령은 모두 EC2 안에서 실행한다.

```bash
sudo apt update && sudo apt upgrade -y
sudo timedatectl set-timezone Asia/Seoul

# 메모리가 작은 인스턴스에서 빌드가 멈추지 않도록 스왑 2GB
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile && sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

## 7. Node.js 20, pm2 설치

```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs git build-essential
node -v   # v20.x

sudo npm install -g pm2
pm2 install pm2-logrotate   # 로그 파일이 디스크를 채우지 않게
```

## 8. PostgreSQL 설치와 DB 만들기

```bash
sudo apt install -y postgresql
sudo systemctl enable --now postgresql
```

DB와 계정을 만든다. 비밀번호는 `openssl rand -base64 24`로 만든다.

```bash
sudo -u postgres psql <<'SQL'
CREATE USER geniehi WITH PASSWORD '여기에_DB_비밀번호';
CREATE DATABASE geniehi OWNER geniehi;
ALTER DATABASE geniehi SET timezone TO 'Asia/Seoul';
SQL
```

기본 설정에서 Postgres는 `localhost`에서만 접속을 받는다. `listen_addresses`는 바꾸지 않는다.

로컬 PC에서 DB를 보고 싶으면 포트를 열지 말고 SSH 터널을 쓴다.

```bash
# 로컬 PC에서
ssh -i geniehi-key.pem -N -L 15432:127.0.0.1:5432 ubuntu@<EIP>
# DBeaver 등에서 localhost:15432 / geniehi 로 접속
```

## 9. 소스 받기

지금 저장소(origin)는 직할시 저장소(`jikhalsi_backend`)다. 지니 HI용 GitHub 저장소를 새로 만들어 `geniehi` 브랜치를 올리는 것을 권장한다.

EC2에서 GitHub 읽기용 배포 키를 만든다.

```bash
ssh-keygen -t ed25519 -f ~/.ssh/github_deploy -N ''
cat ~/.ssh/github_deploy.pub
# GitHub 저장소 → Settings → Deploy keys → Add (Allow write access 체크 안 함)

cat >> ~/.ssh/config <<'EOF'
Host github.com
  IdentityFile ~/.ssh/github_deploy
EOF

cd ~
git clone git@github.com:<계정>/<저장소>.git geniehi_backend
cd geniehi_backend
git checkout geniehi
```

## 10. 설정 파일 넣기

설정 파일은 저장소 **밖**(`/home/ubuntu/geniehi.env`)에 둔다. `ecosystem.config.js`의 `ENV_FILE`이 이 파일을 가리킨다. 저장소 안의 `src/.env.prod`는 DB·S3 값이 비어 있으므로 쓰지 않는다.

```bash
cp ~/geniehi_backend/src/.env.example ~/geniehi.env
chmod 600 ~/geniehi.env
nano ~/geniehi.env
```

채울 값:

- `DATABASE_PASSWORD`: 8단계에서 만든 비밀번호
- `DATABASE_SYNCHRONIZE=true`: **처음 한 번만**. 테이블을 만든 뒤 `false`로 바꾼다.
- `DATABASE_SSL=false`
- `JWT_SECRET`, `COOKIE_SECRET`, `CIPHER_SECRET`: 각각 `openssl rand -hex 32`
- `CIPHER_IV`: 정확히 16자. `openssl rand -hex 8`
- `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`: **비워 둔다.** 3단계의 IAM 역할을 쓴다.
- `AWS_S3_BUCKET=geniehi-uploads`
- `SOLAPI_*`, `KAKAO_REST_API_KEY`, `TEST_TEL`

Firebase 서비스 계정 파일을 로컬 PC에서 올린다.

```bash
# 로컬 PC에서
scp -i geniehi-key.pem geniehi-firebase.json ubuntu@<EIP>:/home/ubuntu/geniehi_backend/secure/
```

```bash
# EC2에서
chmod 600 ~/geniehi_backend/secure/geniehi-firebase.json
```

## 11. 빌드와 첫 실행

```bash
cd ~/geniehi_backend
npm ci
npm run build
pm2 start ecosystem.config.js
pm2 logs geniehi --lines 50
```

로그에 `env=prod`가 찍히고 오류가 없으면 된다. 확인:

```bash
curl -s localhost:3000/v1/version
sudo -u postgres psql -d geniehi -c '\dt'   # 테이블 목록이 보이면 생성 완료
```

테이블이 생기면 **바로** 자동 반영을 끈다.

```bash
sed -i 's/^DATABASE_SYNCHRONIZE=.*/DATABASE_SYNCHRONIZE=false/' ~/geniehi.env
pm2 restart geniehi
```

서버가 재부팅되어도 자동으로 뜨게 한다.

```bash
pm2 startup systemd   # 출력되는 sudo 명령을 그대로 복사해 실행
pm2 save
```

## 12. Nginx 설치와 연결

```bash
sudo apt install -y nginx
sudo nano /etc/nginx/sites-available/geniehi
```

```nginx
server {
    listen 80;
    listen [::]:80;
    server_name api.example.com;

    # 사진 최대 3장 × 20MB
    client_max_body_size 70m;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 60s;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/geniehi /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx
curl -s http://api.example.com/v1/version   # 로컬 PC에서 확인
```

서버는 `trust proxy`를 켜 두었으므로 Nginx가 보낸 `X-Forwarded-For`로 실제 접속 IP를 읽는다. 인증번호 요청 제한은 IP마다 따로 걸린다.

## 13. SSL 인증서 (Let's Encrypt)

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d api.example.com --redirect --agree-tos -m <관리자 이메일>
```

certbot이 12단계의 Nginx 설정에 443 블록을 추가하고, 80으로 들어온 요청을 443으로 넘기게 바꾼다.

확인:

```bash
curl -s https://api.example.com/v1/version
sudo certbot renew --dry-run          # 자동 갱신 테스트
systemctl list-timers | grep certbot  # 갱신 타이머가 있는지
```

인증서는 90일짜리이고 타이머가 자동으로 갱신한다.

## 14. DB 백업

RDS를 쓰지 않으므로 백업을 직접 해야 한다. 매일 새벽 덤프를 떠서 S3 `backups/`에 올리고, 서버에는 14일치만 남긴다.

```bash
sudo snap install aws-cli --classic
mkdir -p ~/backups
cat > ~/backup-db.sh <<'EOF'
#!/bin/bash
set -e
F=~/backups/geniehi-$(date +%Y%m%d-%H%M).sql.gz
sudo -u postgres pg_dump geniehi | gzip > "$F"
aws s3 cp "$F" s3://geniehi-uploads/backups/
find ~/backups -name 'geniehi-*.sql.gz' -mtime +14 -delete
EOF
chmod +x ~/backup-db.sh
~/backup-db.sh && ls -lh ~/backups      # 한 번 실행해서 확인
(crontab -l 2>/dev/null; echo '0 4 * * * /home/ubuntu/backup-db.sh >> /home/ubuntu/backups/backup.log 2>&1') | crontab -
```

S3의 `backups/`는 공개 정책에 들어 있지 않아 외부에서 읽을 수 없다. S3 수명 주기 규칙으로 `backups/`를 30일 뒤 삭제하게 걸어 두면 비용이 쌓이지 않는다.

디스크 전체 백업도 원하면 EC2 → 수명 주기 관리자(Data Lifecycle Manager)에서 EBS 스냅샷을 매일 찍게 설정한다.

복구:

```bash
gunzip -c geniehi-YYYYMMDD-HHMM.sql.gz | sudo -u postgres psql -d geniehi
```

## 15. 앱과 운영 마무리

1. 앱 `lib/core/constant/data.dart`의 서버 주소를 `api.example.com`(https)으로 바꾼다.
2. 관리자 계정을 만든다. 앱으로 가입한 뒤 DB에서 역할을 바꾼다.

   ```bash
   sudo -u postgres psql -d geniehi -c "UPDATE \"user\" SET role='ADMIN' WHERE id=<회원 id>;"
   ```

3. 관리자 API(`PATCH /v1/terms`)로 약관 3종(SERVICE, PRIVACY, CONTACT)을 등록한다. Swagger는 `https://api.example.com/apidoc`에 있다.

## 16. 코드 업데이트할 때

```bash
cd ~/geniehi_backend
git fetch origin
git reset --hard origin/geniehi
npm ci
npm run build
pm2 reload geniehi
pm2 logs geniehi --lines 30
```

`dist/`는 git이 관리하지 않으므로 받은 뒤 반드시 `npm run build`를 실행한다. 서버에 로컬 변경 사항이 있어도 멈추지 않도록 `reset --hard`로 받는다. 설정 파일(`~/geniehi.env`)은 저장소 밖에 있고 Firebase 파일은 git이 관리하지 않으므로 지워지지 않는다.

엔티티(테이블 구조)를 바꾼 배포라면, 먼저 14단계 백업 스크립트를 한 번 돌린다. 그다음 `DATABASE_SYNCHRONIZE=true`로 한 번 띄워 반영하고 다시 `false`로 돌린다. 컬럼 이름을 바꾸거나 지우면 그 컬럼의 데이터가 사라질 수 있으니 반드시 백업한 뒤에 한다.

## 자주 보는 명령

| 하고 싶은 것 | 명령 |
|---|---|
| 서버 상태 | `pm2 status` |
| 서버 로그 | `pm2 logs geniehi` |
| 서버 재시작 | `pm2 restart geniehi` |
| Nginx 오류 로그 | `sudo tail -f /var/log/nginx/error.log` |
| DB 접속 | `sudo -u postgres psql -d geniehi` |
| 디스크 사용량 | `df -h` |
