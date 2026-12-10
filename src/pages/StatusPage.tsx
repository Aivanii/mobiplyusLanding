import { useState } from 'react'
import type { FormEvent } from 'react'
import type { OrderStatus } from '../lib/types'
import { motion } from 'framer-motion'
import { ArrowLeft, ArrowUpRight, CircleHelp, ClipboardCheck, LockKeyhole, Search, Smartphone, Store, TicketCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api'
import { getErrorMessage, money } from '../lib/utils'
import { FormError, PageIntro } from '../components/SiteShell'
import { trackEvent } from '../lib/analytics'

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
    trackEvent('status_lookup', '/status')
    try {
      const result = await api.checkOrderStatus(orderNumber, phone)
      setOrder(result.order)
      trackEvent('status_lookup_success', '/status')
    } catch (requestError) {
      trackEvent('status_lookup_failed', '/status')
      setError(getErrorMessage(requestError, 'Не удалось найти заказ. Проверьте данные и попробуйте ещё раз.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="inner-page page-container">
      <PageIntro title="Проверка заказа" description="Введите номер заказа и телефон, указанный при обращении в сервис. Здесь появится актуальная информация о ремонте." />

      <div className="status-layout">
        <motion.section className="status-form-card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .5 }}>
          <h2>Проверить<br />заказ<span>.</span></h2>
          <p>Введите данные без пробелов в номере заказа. Телефон можно указать в любом привычном формате.</p>
          <form onSubmit={submit} className="stack-form">
            <label className="field"><span className="field-label">Номер заказа</span><div className="input-wrap"><TicketCheck size={17} /><input value={orderNumber} onChange={(event) => setOrderNumber(event.target.value.replace(/\D/g, '').slice(0, 10))} placeholder="Например, 24816" inputMode="numeric" required /></div></label>
            <label className="field"><span className="field-label">Телефон клиента</span><div className="input-wrap"><Smartphone size={17} /><input value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="+7 999 123-45-67" type="tel" autoComplete="tel" required /></div></label>
            <FormError>{error}</FormError>
            <button type="submit" disabled={loading} className="button button-primary button-wide">{loading ? <><span className="button-spinner" />Проверяем...</> : <>Найти мой заказ <Search size={17} /></>}</button>
          </form>
          <div className="secure-footnote"><LockKeyhole size={13} /><span>Телефон нужен для подтверждения, что заказ принадлежит вам.</span></div>
        </motion.section>

        <section className="status-result-area">
          {order ? (
            <motion.div className="status-result-card" initial={{ opacity: 0, scale: .97 }} animate={{ opacity: 1, scale: 1 }}>
              <h3 className="result-number">Заказ № {order.number}</h3>
              <div className="result-status-label">Текущий статус</div>
              <div className="result-status">{order.status}</div>
              <div className="result-divider" />
              <div className="result-details status-result-details">
                <div><span>Устройство</span><b>{order.equipment || order.equipment_type || 'Не указано'}</b></div>
                <div><span>Текущий филиал</span><b>{order.current_filial || order.filial || 'Не указан'}</b></div>
                {order.starting_filial && <div><span>Филиал отправления</span><b>{order.starting_filial}</b></div>}
                {order.moving_to && <div><span>Перемещение</span><b>Направляется в филиал: {order.moving_to}</b></div>}
                <div><span>Дата создания</span><b>{order.created_at || '—'}</b></div>
                <div><span>Предоплата</span><b>{money(order.prepayment || 0)}</b></div>
                <div><span>{order.issued ? 'Итоговая стоимость' : 'Предварительная стоимость'}</span><b>{money(order.issued ? (order.final_amount ?? order.estimated_cost ?? 0) : (order.estimated_cost || 0))}</b></div>
                {order.issued && <div><span>Дата выдачи</span><b>{order.issued_at || '—'}</b></div>}
              </div>
              <div className="result-tip"><CircleHelp size={16} /><span>Информация отражает текущие данные заказа в сервисе. Итоговая стоимость может быть уточнена после диагностики и согласования работ.</span></div>
            </motion.div>
          ) : (
            <div className="status-empty-card">
              <div className="empty-icon"><ClipboardCheck size={28} strokeWidth={1.5} /></div>
              <h3>Информация о заказе</h3>
              <p>После проверки здесь появится актуальная информация о ремонте, предоплате, филиале и стоимости.</p>
            </div>
          )}
          <div className="status-help-row"><div className="help-icon"><Store size={18} /></div><div><b>Не нашли заказ?</b><span>Возможно, номер указан в квитанции. Сверьте его ещё раз.</span></div><Link to="/booking" aria-label="Записаться"><ArrowUpRight size={19} /></Link></div>
        </section>
      </div>
      <div className="page-bottom-back"><Link to="/"><ArrowLeft size={15} /> На главную</Link></div>
    </div>
  )
}
