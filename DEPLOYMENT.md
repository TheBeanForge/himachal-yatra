# Going live

You need a server that runs Node 20.9 or newer, with MySQL 8 or MariaDB 10.6 or newer. A small VPS (2 GB memory) is enough. Ordinary PHP shared hosting will not run this app. Vercel's free plan does not allow business websites.

## 1. Database

Create a database and a user for it. If you have an older Himachal Safar database with real enquiries, **back it up first**, then import it. `npm run db:setup` adds the new columns and keeps your data.

```bash
mysqldump old_database > backup.sql
```

## 2. The app

```bash
git clone <this repository> /srv/himachal-safar && cd /srv/himachal-safar
npm ci
cp .env.example .env    # then edit it
npm run db:setup
ADMIN_USER=yourname ADMIN_PASSWORD='a long password' npm run admin:create
npm run build
```

In `.env`:

- `SITE_URL=https://himachalsafar.com`, exactly. Google addresses are built from it.
- `UPLOAD_DIR=/srv/himachal-safar-uploads`, a folder outside the code that the app can write to. Copy old photos from `uploads/photos/` into `/srv/himachal-safar-uploads/photos/`.
- `TRACKING=on`, only on the live server.

Older staff logins still work. If anyone used the old sample password, reset it with `admin:create`.

## 3. Keep it running

`/etc/systemd/system/himachal-safar.service`

```ini
[Unit]
After=network.target mariadb.service
[Service]
WorkingDirectory=/srv/himachal-safar
ExecStart=/usr/bin/npm run start -- -H 127.0.0.1
Restart=always
User=www-data
[Install]
WantedBy=multi-user.target
```

`www-data` needs write access to the uploads folder and to `.next`.

## 4. nginx and https

Get the certificate with `certbot --nginx -d himachalsafar.com -d www.himachalsafar.com`.

```nginx
server {
  server_name www.himachalsafar.com;
  return 301 https://himachalsafar.com$request_uri;
}
server {
  server_name himachalsafar.com;
  client_max_body_size 10m;
  location / {
    proxy_pass http://127.0.0.1:3100;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}
```

Keep the `X-Real-IP` line. The login and form limits depend on it.

## 5. Point the domain

In GoDaddy, turn off domain parking. Set the `A` record for `@` to the server's IP address, and a `CNAME` for `www` to `himachalsafar.com`.

## 6. Tell Google

1. Open Google Search Console and add `https://himachalsafar.com`.
2. Paste its code in the admin under Settings, then press Verify.
3. Submit `https://himachalsafar.com/sitemap.xml`.
4. Create or claim your Google Business Profile and paste its link in Settings.
5. Follow the list in the admin under Google.

## Updating

```bash
git pull && npm ci && npm run db:setup && npm run build && sudo systemctl restart himachal-safar
```

## Backups

Every night, copy the database and the uploads folder somewhere off the server.
