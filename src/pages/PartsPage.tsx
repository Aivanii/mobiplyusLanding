import { Link } from 'react-router-dom'
import { ArrowUpRight, Wrench } from 'lucide-react'
import { PageIntro } from '../components/SiteShell'

export default function PartsPage() {
  return (
    <div className="inner-page page-container">
      <PageIntro
        title={<>Запчасти<br /><em>для ремонта.</em></>}
        description="Отдельный раздел запчастей, не смешанный с каталогом аксессуаров."
      />

      <section className="parts-page-card">
        <div className="parts-page-icon"><Wrench size={28} /></div>
        <div className="parts-page-content">
          <h2>Каталог запчастей</h2>
          <p>
            Публичный список запчастей с актуальными ценами и остатками пока не подключён.
            Поэтому здесь не отображаются неподтверждённые позиции.
          </p>
          <Link to="/accessories" className="button button-primary">
            Посмотреть аксессуары <ArrowUpRight size={17} />
          </Link>
        </div>
      </section>
    </div>
  )
}
