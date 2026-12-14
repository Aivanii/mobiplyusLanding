# Развёртывание Моби+ на IHC

## Production-сборка для mobiplyus.ru

Требуется Node.js 22 или новее.

```bash
npm ci
npm run build:ihc
```

Готовый сайт появится в каталоге `dist/`. Загружать нужно **содержимое** `dist/` в корневой каталог сайта `mobiplyus.ru`, а не сам каталог `dist`.

Сборка включает:
- корневой `index.html` и ресурсы `assets/`;
- статические HTML-входы для страниц цен, записи, статуса, каталогов и документов;
- `.htaccess` для Apache/IHC;
- `robots.txt` и `sitemap.xml` с адресами `https://mobiplyus.ru`.

## Важные ограничения при загрузке

1. Сначала сделайте резервную копию текущего содержимого корневого каталога сайта.
2. Загружайте только в каталог домена `mobiplyus.ru`. Не используйте каталог CRM `service.mobiplyus.ru`.
3. Не удаляйте и не меняйте файлы CRM.
4. После загрузки проверьте главную страницу и прямое открытие адресов `/prices/`, `/booking/`, `/status/`, `/accessories/`, `/parts/`, `/privacy/`, `/consent/`, `/terms/`.
5. Включайте принудительный переход на HTTPS только после успешной установки SSL-сертификата в панели IHC.

API остаётся на `https://service.mobiplyus.ru/publicApi`. В текущем `PublicApiController.php` домены `https://mobiplyus.ru` и `https://www.mobiplyus.ru` уже включены в CORS allowlist.

## GitHub Pages

Для существующего Pages-preview workflow задаёт `VITE_DEPLOY_TARGET=github-pages`. Локальная команда `npm run build:ihc` всегда собирает сайт для корня домена IHC.
