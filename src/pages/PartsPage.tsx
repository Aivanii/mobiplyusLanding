import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, MapPin, Phone } from 'lucide-react'
import type { Filial } from '../lib/types'
import { api } from '../lib/api'
import { getErrorMessage } from '../lib/utils'
import { filterPublicFilials } from '../lib/publicData'
import { FormError, PageIntro } from '../components/SiteShell'

export default function PartsPage() {
  const [branches, setBranches] = useState<Filial[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    api.getFilials()
      .then((result) => {
        if (alive) setBranches(filterPublicFilials(result.items || []))
      })
      .catch((requestError) => {
        if (alive) setError(getErrorMessage(requestError, 'Не удалось загрузить список филиалов.'))
      })
      .finally(() => alive && setLoading(false))

    return () => { alive = false }
  }, [])

  return (
    <div className="inner-page page-container parts-page">
      <PageIntro
        title="Запчасти"
        description="Отдельный раздел подбора и продажи запчастей. Аксессуары находятся в своём каталоге."
      />

      <section className="parts-intro-card">
        <div>
          <h2>Подбор и продажа запчастей</h2>
          <p>
            Уточните модель устройства и нужную деталь. Сотрудники филиала проверят
            совместимость, наличие и стоимость.
          </p>
        </div>
        <Link to="/booking" className="button button-primary">
          Оставить заявку <ArrowUpRight size={18} />
        </Link>
      </section>

      <div className="parts-stock-notice">
        Складские остатки запчастей пока не подключены к публичному каталогу сайта.
        Поэтому здесь не показываются неподтверждённые товары и цены. Перед поездкой
        позвоните в филиал и уточните наличие детали.
      </div>

      <section className="parts-branches">
        <h2>Контакты филиалов</h2>
        {error && <FormError>{error}</FormError>}
        {loading ? (
          <div className="parts-loading">Загружаем филиалы...</div>
        ) : branches.length ? (
          <div className="parts-branch-grid">
            {branches.map((branch) => (
              <article className="parts-branch-card" key={branch.id}>
                <div className="parts-branch-name"><MapPin size={19} /><h3>{branch.name}</h3></div>
                {branch.address && <p>{branch.address}</p>}
                {branch.phone ? (
                  <a className="parts-branch-phone" href={`tel:${branch.phone}`}>
                    <Phone size={17} /> {branch.phone}
                  </a>
                ) : (
                  <Link className="parts-branch-phone" to="/booking">Оставить заявку</Link>
                )}
              </article>
            ))}
          </div>
        ) : !error ? (
          <div className="parts-loading">Список доступных филиалов пока пуст.</div>
        ) : null}
      </section>
    </div>
  )
}
