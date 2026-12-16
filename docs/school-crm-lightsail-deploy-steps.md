# School-CRM — Lightsail deploy steps (repeatable)

Last updated: 2026-12-16 (Asia/Hong_Kong)

Use this checklist when Tong updates the live CRM on the shared Lightsail box.

## Target environment

| Item | Value |
| --- | --- |
| AWS Lightsail region | Singapore (`ap-southeast-1`) |
| Instance name | `school-crm` |
| Public IPv4 | `47.130.131.171` |
| Production URL | `https://dashboard.rabbitjuicy.com` |
| Document root (typical) | `/var/www/school-crm/` (or `/var/www/dashboard.rabbitjuicy.com/` — confirm on server) |
| Web server | Nginx (TLS via Certbot / Let’s Encrypt) |
| App type | Static Vite SPA (`dist/` after `npm run build`) |

## Prerequisites

1. SSH access to the Lightsail instance (key pair from Lightsail console).
2. DNS A record for `dashboard.rabbitjuicy.com` → `47.130.131.171`.
3. Local machine: Node.js/npm, `git`, and `rsync` or `scp`.
4. Repo branch to ship merged and reviewed (e.g. `cursor/notifications-bell-12a9`).

## 1. Build the production bundle locally

From your clone of `tong-ho/School-CRM`:

```bash
cd /path/to/School-CRM
git fetch origin
git checkout <branch-to-deploy>
git pull origin <branch-to-deploy>

npm ci
npm run typecheck
npm run test
npm run build
```

Output lands in **`dist/`** (HTML, `assets/`, etc.).

**Optional — repo helper (AWS S3 path, not Lightsail):**  
`bash scripts/aws-prepare-deploy.sh` runs install + typecheck + lint + test + build and **stops** before any paid AWS create unless `CONFIRM_AWS_SPEND=yes`. Use it as a preflight; Lightsail deploy still uses `dist/` + rsync below.

**Optional — verify build locally:**

```bash
npm run preview
# open the printed URL (often http://localhost:4173)
```

**Optional — Docker smoke (matches `deploy/nginx.conf` SPA fallback):**

```bash
docker build -t zero2-school-crm .
docker run --rm -p 8080:80 zero2-school-crm
```

## 2. Upload `dist/` to the server

Replace `USER` and `HOST` with your SSH user (often `ubuntu` on Lightsail) and `47.130.131.171`.

```bash
export HOST=47.130.131.171
export USER=ubuntu
export REMOTE_DIR=/var/www/school-crm   # confirm with: ssh $USER@$HOST 'ls -la /var/www'

# Dry run
rsync -avzn --delete dist/ "$USER@$HOST:$REMOTE_DIR/"

# Deploy (deletes removed assets on server)
rsync -avz --delete dist/ "$USER@$HOST:$REMOTE_DIR/"
```

`scp` alternative:

```bash
ssh "$USER@$HOST" "mkdir -p $REMOTE_DIR"
scp -r dist/* "$USER@$HOST:$REMOTE_DIR/"
```

**Permissions (if Nginx returns 403):**

```bash
ssh "$USER@$HOST" "sudo chown -R www-data:www-data $REMOTE_DIR && sudo find $REMOTE_DIR -type d -exec chmod 755 {} \\; && sudo find $REMOTE_DIR -type f -exec chmod 644 {} \\;"
```

## 3. Nginx site (first-time or if missing)

On the server, each domain gets its own `server` block. **Do not overwrite** other projects’ vhosts.

Example SPA config (aligned with repo `deploy/nginx.conf`):

```nginx
server {
    listen 80;
    listen [::]:80;
    server_name dashboard.rabbitjuicy.com;

    root /var/www/school-crm;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /assets/ {
        add_header Cache-Control "public, max-age=31536000, immutable";
        try_files $uri =404;
    }
}
```

Ubuntu typical paths:

```bash
sudo nano /etc/nginx/sites-available/dashboard.rabbitjuicy.com
sudo ln -sf /etc/nginx/sites-available/dashboard.rabbitjuicy.com /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

If TLS already exists, Certbot usually added a `listen 443 ssl` block; only edit HTTP→HTTPS redirect sections if you know the layout.

## 4. TLS (Let’s Encrypt) — first deploy or new hostname

```bash
sudo apt update
sudo apt install -y certbot python3-certbot-nginx   # if not installed
sudo certbot --nginx -d dashboard.rabbitjuicy.com
```

Renewal is automatic via `certbot` timer. Test:

```bash
sudo certbot renew --dry-run
```

## 5. Firewall (Lightsail console)

In **Networking** for instance `school-crm`, allow:

- SSH **22**
- HTTP **80**
- HTTPS **443**

No extra ports needed for a static SPA.

## 6. Post-deploy verification

1. Open `https://dashboard.rabbitjuicy.com/login`.
2. Hard refresh or private window (cached `index.html` can hide new bundles).
3. Sign in with demo admin if testing: `elsa@zero2.hk` / `Zero2Demo1`.
4. Click through Dashboard, Pipeline, Admin — no blank screen.
5. Check browser devtools → Network: `index.html` and new `assets/*.js` load (200).

**On server:**

```bash
ssh ubuntu@47.130.131.171 "sudo nginx -t && systemctl is-active nginx"
```

## 7. Rollback (quick)

Keep the previous `dist/` tarball or git commit SHA. To roll back:

```bash
git checkout <previous-commit>
npm ci && npm run build
rsync -avz --delete dist/ ubuntu@47.130.131.171:/var/www/school-crm/
```

## What this repo does *not* automate for Lightsail

| Asset | Purpose |
| --- | --- |
| `scripts/aws-prepare-deploy.sh` | Build + optional **S3/CloudFormation** deploy — not Lightsail rsync |
| `infra/aws/static-site.yaml` | S3 + CloudFront stack — alternative hosting |
| `Dockerfile` + `deploy/nginx.conf` | Container / reference SPA nginx config |

Lightsail production today is **manual rsync/scp of `dist/`** + **Nginx + Certbot** on instance `school-crm` (`47.130.131.171`).

## Suggested one-page command summary

```bash
# Local
git checkout cursor/notifications-bell-12a9 && npm ci && npm run test && npm run build

# Ship
rsync -avz --delete dist/ ubuntu@47.130.131.171:/var/www/school-crm/

# Server (only when nginx config changed)
ssh ubuntu@47.130.131.171 "sudo nginx -t && sudo systemctl reload nginx"
```

Then verify `https://dashboard.rabbitjuicy.com`.