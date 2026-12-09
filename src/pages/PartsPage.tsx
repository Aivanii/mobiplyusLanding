import { Link } from 'react-router-dom'
import { ArrowUpRight, Wrench } from 'lucide-react'
import { PageIntro } from '../components/SiteShell'

export default function PartsPage() {
  return (
    <div className="inner-page page-container">
      <PageIntro
        title={<>Запчасти<br /><em>для ремонта.</em></>}
        description="Отдельный раздел для подбора и продажи запчастей. Они не смешиваются с каталогом аксессуаров."
      />

      <section className="parts-page-card">
        <div className="parts-page-icon"><Wrench size={28} /></div>
        <div className="parts-page-content">
          <h2>Подбор запчасти</h2>
          <p>
            Укажите модель устройства и опишите неисправность в заявке.
            Мы уточним, какая деталь подойдёт, и сообщим её наличие и стоимость.
          </p>
          <Link to="/booking" className="button button-primary">
            Оставить заявку на подбор <ArrowUpRight size={17} />
          </Link>
        </div>
      </section>
    </div>
  )
}
