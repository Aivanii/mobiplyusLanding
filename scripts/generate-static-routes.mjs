import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'

const origin = 'https://mobiplyus.ru'
const source = await readFile('dist/index.html', 'utf8')

const routes = {
  prices: {
    title: 'Цены на ремонт телефонов в Новосибирске — Моби+',
    description: 'Ориентировочные цены на ремонт iPhone, Samsung, Xiaomi и другой техники в сервисных центрах Моби+ в Новосибирске. Итоговую стоимость согласуем после диагностики.',
    robots: 'index, follow',
  },
  booking: {
    title: 'Бесплатная диагностика и запись на ремонт — Моби+',
    description: 'Запишитесь онлайн в сервисный центр Моби+ в Новосибирске. Бесплатная диагностика при записи через сайт. Выберите филиал и удобное время.',
    robots: 'index, follow',
  },
  status: {
    title: 'Проверить статус ремонта — Моби+',
    description: 'Проверьте, на каком этапе находится ремонт вашего устройства в сервисном центре Моби+.',
    robots: 'noindex, follow',
  },
  accessories: {
    title: 'Аксессуары для телефонов — Моби+ Новосибирск',
    description: 'Посмотрите каталог аксессуаров для смартфонов и другой техники в Моби+. Уточните стоимость и наличие в сервисных центрах Новосибирска.',
    robots: 'index, follow',
  },
  parts: {
    title: 'Запчасти для телефонов и техники — Моби+',
    description: 'Каталог запчастей для ремонта смартфонов и другой техники. Посмотрите наличие деталей в сервисных центрах Моби+ в Новосибирске.',
    robots: 'index, follow',
  },
  privacy: {
    title: 'Политика конфиденциальности — Моби+',
    description: 'Как Моби+ обрабатывает и защищает персональные данные пользователей сайта и онлайн-сервисов.',
    robots: 'index, follow',
  },
  consent: {
    title: 'Согласие на обработку персональных данных — Моби+',
    description: 'Условия и порядок предоставления согласия на обработку персональных данных при записи на ремонт через сайт Моби+.',
    robots: 'index, follow',
  },
  terms: {
    title: 'Условия использования сайта — Моби+',
    description: 'Правила использования сайта, онлайн-записи и других цифровых сервисов компании Моби+.',
    robots: 'index, follow',
  },
}

function escapeAttribute(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}

function replaceElement(html, startToken, endToken, replacement, label) {
  const start = html.indexOf(startToken)
  const end = start < 0 ? -1 : html.indexOf(endToken, start)
  if (start < 0 || end < 0) {
    throw new Error(`Не найден HTML-элемент для обновления: ${label}`)
  }
  return html.slice(0, start) + replacement + html.slice(end + endToken.length)
}

function replaceMeta(html, token, replacement, label) {
  const start = html.indexOf(token)
  const end = start < 0 ? -1 : html.indexOf('/>', start)
  if (start < 0 || end < 0) {
    throw new Error(`Не найден meta-элемент для обновления: ${label}`)
  }
  return html.slice(0, start) + replacement + html.slice(end + 2)
}

for (const [route, page] of Object.entries(routes)) {
  const url = `${origin}/${route}/`
  const title = escapeAttribute(page.title)
  const description = escapeAttribute(page.description)
  let html = source

  html = replaceElement(html, '<title>', '</title>', `<title>${title}</title>`, 'title')
  html = replaceMeta(html, '<meta name="description"', `<meta name="description" content="${description}" />`, 'description')
  html = replaceMeta(html, '<meta name="robots"', `<meta name="robots" content="${page.robots}" />`, 'robots')
  html = replaceMeta(html, '<meta property="og:title"', `<meta property="og:title" content="${title}" />`, 'og:title')
  html = replaceMeta(html, '<meta property="og:description"', `<meta property="og:description" content="${description}" />`, 'og:description')
  html = replaceMeta(html, '<meta property="og:url"', `<meta property="og:url" content="${url}" />`, 'og:url')
  html = replaceMeta(html, '<meta name="twitter:title"', `<meta name="twitter:title" content="${title}" />`, 'twitter:title')
  html = replaceMeta(html, '<meta name="twitter:description"', `<meta name="twitter:description" content="${description}" />`, 'twitter:description')
  html = replaceElement(html, '<link rel="canonical"', '/>', `<link rel="canonical" href="${url}" />`, 'canonical')
  html = replaceElement(html, '<link rel="alternate" hreflang="ru-RU"', '/>', `<link rel="alternate" hreflang="ru-RU" href="${url}" />`, 'hreflang')

  const destination = join('dist', route, 'index.html')
  await mkdir(dirname(destination), { recursive: true })
  await writeFile(destination, html, 'utf8')
}

console.log(`Созданы статические SEO-страницы: ${Object.keys(routes).length}`)
