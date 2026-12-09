import { useState } from 'react'
import type { FormEvent } from 'react'
import type { OrderStatus } from '../lib/types'
import { motion } from 'framer-motion'
import { ArrowLeft, ArrowUpRight, CheckCircle2, CircleHelp, ClipboardCheck, LockKeyhole, Search, Smartphone, Store, TicketCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api'
import { getErrorMessage } from '../lib/utils'
import { FormError, PageIntro } from '../components/SiteShell'

export default function StatusPage() {
  const [orderNumber, setOrderNumber] = useState('')
  const [phone, setPhone] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [order, setOrder] = useState<OrderStatus | null>(null)

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setOrder(null)
    setLoading(true)
    try {
      const result = await api.checkOrderStatus(orderNumber, phone)
      setOrder(result.order)
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Не удалось найти заказ. Проверьте данные и попробуйте ещё раз.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="inner-page page-container">
      <PageIntro index="01" eyebrow="ПРОЗРАЧНОСТЬ НА КАЖДОМ ЭТАПЕ" title={<>Всё под<br /><em>контролем.</em></>} description="Узнайте текущий статус ремонта. Нужны только номер заказа и телефон, который вы оставляли при обращении." />

      <div className="status-layout">
        <motion.section className="status-form-card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .5 }}>
          <h2>Проверить<br />заказ<span>.</span></h2>
          <p>Введите данные без пробелов в номере заказа. Телефон можно указать в любом привычном формате.</p>
          <form onSubmit={submit} className="stack-form">
            <label className="field"><span className="field-label">Номер заказа</span><div className="input-wrap"><TicketCheck size={17} /><input value={orderNumber} onChange={(e) => setOrderNumber(e.target.value.replace(/\D/g, '').slice(0, 10))} placeholder="Например, 24816" inputMode="numeric" required /></div></label>
            <label className="field"><span className="field-label">Телефон клиента</span><div className="input-wrap"><Smartphone size={17} /><input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+7 999 123-45-67" type="tel" autoComplete="tel" required /></div></label>
            <FormError>{error}</FormError>
            <button type="submit" disabled={loading} className="button button-primary button-wide">{loading ? <><span className="button-spinner" />Проверяем...</> : <>Найти мой заказ <Search size={17} /></>}</button>
          </form>
          <div className="secure-footnote"><LockKeyhole size={13} /><span>Телефон нужен для подтверждения, что заказ принадлежит вам.</span></div>
        </motion.section>

        <section className="status-result-area">
          {order ? (
            <motion.div className="status-result-card" initial={{ opacity: 0, scale: .97 }} animate={{ opacity: 1, scale: 1 }}>
              <div className="result-topline"><span>ЗАКАЗ НАЙДЕН</span><span className="result-check"><CheckCircle2 size={16} /> ДАННЫЕ СОВПАЛИ</span></div>
              <div className="result-number">№ {order.number}</div>
              <div className="result-status-label">Текущий статус</div>
              <div className="result-status">{order.status}</div>
              <div className="result-divider" />
              <div className="result-details">
                <div><span>Устройство</span><b>{order.equipment || order.equipment_type || 'Не указано'}</b></div>
                <div><span>Филиал</span><b>{order.filial || 'Не указан'}</b></div>
                <div><span>Дата создания</span><b>{order.created_at || '—'}</b></div>
              </div>
              <div className="result-tip"><CircleHelp size={16} /><span>Информация отражает текущий статус в системе сервиса. Подробности можно уточнить у сотрудников филиала.</span></div>
            </motion.div>
          ) : (
            <div className="status-empty-card">
              <div className="empty-orbit empty-orbit--one" /><div className="empty-orbit empty-orbit--two" />
              <div className="empty-icon"><ClipboardCheck size={28} strokeWidth={1.5} /></div>
              <h3>Один запрос —<br /><em>и вы в курсе.</em></h3>
              <p>После проверки здесь появится актуальная информация о вашем ремонте.</p>
            </div>
          )}
          <div className="status-help-row"><div className="help-icon"><Store size={18} /></div><div><b>Не нашли заказ?</b><span>Возможно, номер указан в квитанции. Сверьте его ещё раз.</span></div><Link to="/booking" aria-label="Записаться"><ArrowUpRight size={19} /></Link></div>
        </section>
      </div>
      <div className="page-bottom-back"><Link to="/"><ArrowLeft size={15} /> На главную</Link></div>
    </div>
  )
}
