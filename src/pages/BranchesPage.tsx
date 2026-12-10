import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Clock3, MapPin, MapPinned, Phone } from 'lucide-react'
import type { Filial } from '../lib/types'
import { api } from '../lib/api'
import { getErrorMessage } from '../lib/utils'
import { filterPublicFilials } from '../lib/publicData'
import { LEGAL_OPERATOR } from '../lib/legal'
import { trackEvent } from '../lib/analytics'
import { FormError, PageIntro } from '../components/SiteShell'

function phoneHref(value: string): string {
  return `tel:${value.replace(/[^+0-9]/g, '')}`
}

function BranchCard({ filial }: { filial: Filial }) {
  const phone = filial.phone || LEGAL_OPERATOR.phone
  const address = filial.address || ''
  const mapUrl = address
    ? `https://yandex.ru/maps/?text=${encodeURIComponent([address, 'Новосибирск', 'Россия'].join(', '))}`
    : ''

  return (
    <article className="branch-card">
      <div className="branch-card-heading">
        <span className="branch-card-pin"><MapPin size={19} /></span>
        <div>
          <h2>{filial.name}</h2>
          <span>Филиал Моби+</span>
        </div>
      </div>
      <div className="branch-card-details">
        <div className="branch-card-detail">
          <MapPinned size={17} />
          <span>{address || 'Адрес уточняйте по телефону'}</span>
        </div>
        <div className="branch-card-detail">
          <Clock3 size={17} />
          <span>{filial.open && filial.close ? `График работы: ${filial.open}–${filial.close}` : 'График работы уточняйте по телефону'}</span>
        </div>
        <div className="branch-card-detail">
          <Phone size={17} />
          <span>{phone || 'Телефон не указан'}</span>
        </div>
      </div>
      <div className="branch-card-actions">
        {mapUrl && (
          <a
            href={mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="branch-card-route"
            onClick={() => trackEvent('click', '/branches', 'branch_map')}
          >
            Построить маршрут <ArrowUpRight size={16} />
          </a>
        )}
        {phone && (
          <a
            href={phoneHref(phone)}
            className="branch-card-call"
            onClick={() => trackEvent('click', '/branches', 'branch_phone')}
          >
            Позвонить <Phone size={15} />
          </a>
        )}
      </div>
      <Link
        to={`/booking?filial_id=${filial.id}`}
        className="branch-card-book"
        onClick={() => trackEvent('click', '/branches', 'booking')}
      >
        Записаться в этот филиал <ArrowUpRight size={17} />
      </Link>
    </article>
  )
}

export default function BranchesPage() {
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
      .finally(() => {
        if (alive) setLoading(false)
      })
    return () => { alive = false }
  }, [])

  return (
    <div className="inner-page page-container branches-page">
      <PageIntro
        title="Наши филиалы"
        description="Выберите удобный филиал Моби+. Адреса, телефоны и график работы загружаются из CRM."
      />

      <section className="branches-intro">
        <div>
          <h2>Заходите в удобное время</h2>
          <p>Предварительная запись помогает филиалу планировать загрузку. Свободные интервалы не ограничиваются — вы можете прийти в любое время работы выбранной точки.</p>
        </div>
        <Link to="/booking" className="button button-primary">Записаться <ArrowUpRight size={17} /></Link>
      </section>

      {error && <FormError>{error}</FormError>}
      {loading ? (
        <div className="stock-loading"><div /><span>Загружаем филиалы</span></div>
      ) : branches.length ? (
        <div className="branches-grid">
          {branches.map((filial) => <BranchCard key={filial.id} filial={filial} />)}
        </div>
      ) : (
        <div className="stock-empty-state">
          <div className="stock-empty-art"><MapPin size={30} /></div>
          <h3>Филиалы пока не загрузились</h3>
          <p>Попробуйте обновить страницу или позвоните нам.</p>
          <a className="button button-primary" href={phoneHref(LEGAL_OPERATOR.phone)}>Позвонить {LEGAL_OPERATOR.phone}</a>
        </div>
      )}
    </div>
  )
}
