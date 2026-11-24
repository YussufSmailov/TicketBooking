# Деплой на Railway

Проект на Railway состоит из 3 сервисов:

```
Railway-проект
├── Postgres   — база данных (готовый сервис Railway)
├── backend    — Spring Boot, папка backend/   → https://backend-xxxx.up.railway.app/api
└── frontend   — сайт, папка frontend/         → https://frontend-xxxx.up.railway.app
```

Названия сервисов важны: переменные ниже ссылаются на них по имени (`Postgres`, `backend`, `frontend`).

## 1. Проект и база

1. https://railway.com → **New Project → Empty Project**.
2. **+ Create → Database → PostgreSQL**. Сервис будет называться `Postgres`.

Таблицы и демо-данные backend создаст сам при первом запуске на пустой базе.
При следующих запусках и обновлениях база не трогается, пользователи и брони сохраняются.

## 2. Backend

1. **+ Create → GitHub Repo** → `TicketBooking`, переименуйте сервис в `backend`.
2. **Settings → Source → Root Directory:** `/backend`.
3. **Settings → Networking → Generate Domain**, порт **8080**.
4. **Variables → Raw Editor**:
   ```
   SPRING_PROFILES_ACTIVE=prod

   PGHOST=${{Postgres.PGHOST}}
   PGPORT=${{Postgres.PGPORT}}
   PGDATABASE=${{Postgres.PGDATABASE}}
   PGUSER=${{Postgres.PGUSER}}
   PGPASSWORD=${{Postgres.PGPASSWORD}}

   APP_JWT_SECRET=<случайная строка от 32 символов: openssl rand -base64 48>
   APP_ADMIN_PASSWORD=<пароль для admin@ticketbooking.kz>
   APP_DEMO_USER_PASSWORD=<пароль для amina@gmail.com>
   APP_CORS_ALLOWED_ORIGIN=https://${{frontend.RAILWAY_PUBLIC_DOMAIN}}

   MAIL_FROM=<адрес отправителя, подтверждённый в Brevo>
   BREVO_API_KEY=<API-ключ Brevo>
   ```

Если обязательной переменной нет, backend не запустится и напишет в логах `Could not resolve placeholder 'ИМЯ'`.

### Почта через Brevo

Railway закрывает SMTP на тарифах Free, Trial и Hobby, поэтому Gmail SMTP на проде не работает.
Письма уходят через HTTPS API Brevo (бесплатно до 300 писем в день, свой домен не нужен):

1. Зарегистрируйтесь на https://www.brevo.com.
2. **Senders, Domains & Dedicated IPs → Senders → Add a sender**: имя `Tickets`, ваш email. Подтвердите его по ссылке из письма.
3. **SMTP & API → API Keys → Generate a new API key**, скопируйте ключ.
4. Задайте его backend, не показывая в терминале (ключ должен быть в буфере обмена):
   ```
   pbpaste | tr -d '\n' | railway variable set -s backend --stdin BREVO_API_KEY
   ```
5. `MAIL_FROM` должен совпадать с подтверждённым отправителем.

Если `BREVO_API_KEY` задан, письма идут через Brevo. Если нет — через SMTP (`SPRING_MAIL_HOST`), как при локальном запуске.

## 3. Frontend

1. **+ Create → GitHub Repo** → снова `TicketBooking`, переименуйте сервис в `frontend`.
2. **Settings → Source → Root Directory:** `/frontend`.
3. **Settings → Networking → Generate Domain**, порт **8080**.
4. **Variables:**
   ```
   VITE_API_URL=https://${{backend.RAILWAY_PUBLIC_DOMAIN}}/api
   ```
   Адрес API вшивается в сайт при сборке. После изменения этой переменной нужен Redeploy frontend.

## 4. Запуск и проверка

1. **Deploy** вверху. Первая сборка занимает 3–5 минут. Если сервис собрался до того, как заданы переменные, сделайте ему **Redeploy**.
2. Откройте домен `frontend` — главная с фильмами.
3. Войдите как `admin@ticketbooking.kz` или `amina@gmail.com` с паролями из переменных.
4. Зарегистрируйтесь с настоящей почтой — код придёт письмом.

Каждый `git push` в `main` Railway подхватывает сам. Данные в базе сохраняются.

## Чистая база перед показом

Сброс удаляет всех пользователей, брони и отзывы и возвращает исходные демо-данные. Даты сеансов, концертов и матчей снова считаются от сегодняшнего дня.

```
./scripts/reset-prod-db.sh
```

Скрипт спросит подтверждение (нужно ввести `RESET`), запишет в переменную `APP_DB_RESET_TOKEN` новое значение, и Railway перезапустит backend. При старте backend видит новый токен и один раз пересоздаёт базу. Обычные перезапуски и обновления базу не трогают.

## Если что-то не работает

| Что видно | Что делать |
|---|---|
| Сайт открылся, но данные не грузятся | F12 → Console. Ошибка CORS: `APP_CORS_ALLOWED_ORIGIN` должен быть ровно `https://домен-frontend` без `/` в конце. Запросы идут на `localhost`: не задан `VITE_API_URL`, задайте и сделайте Redeploy frontend |
| Backend падает при запуске | Deploy Logs: `Could not resolve placeholder 'X'` — не задана переменная X. `Connection refused` — проверьте `PG*` |
| «Не удалось отправить письмо с кодом» | Логи backend: `Brevo answered 401` — неверный `BREVO_API_KEY`; `400` про sender — `MAIL_FROM` не подтверждён в Brevo; `Connect timed out` к smtp — не задан `BREVO_API_KEY`, и backend пробует заблокированный SMTP |
| `/movies/4` при обновлении даёт 404 | Root Directory у frontend должен быть `/frontend` |
