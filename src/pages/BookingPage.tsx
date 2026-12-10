import { useEffect, useMemo, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import type { BookingPayload, BookingResult, EquipmentType, Filial } from '../lib/types'
import { motion } from 'framer-motion'
import { ArrowLeft, ArrowUpRight, CalendarDays, CheckCircle2, ChevronDown, MapPin, Phone, Smartphone, UserRound, Wrench } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { api } from '../lib/api'
import { getErrorMessage } from '../lib/utils'
import { FormError, PageIntro } from '../components/SiteShell'
import { PERSONAL_DATA_CONSENT_VERSION } from '../lib/legal'
import { filterPublicFilials, normalizeEquipmentTypes } from '../lib/publicData'
import { getAnalyticsIdentifiers, trackEvent } from '../lib/analytics'

type BookingFormState = Omit<BookingPayload, 'filial_id' | 'equipment_type' | 'personal_data_consent' | 'consent_version'> & { filial_id: string; equipment_type: string }

const initialForm: BookingFormState = { name: '', surname: '', phone: '', filial_id: '', equipment_type: '', device_model: '', fault: '', coming_date: '', info: '', website: '' }

const toNovosibirskInput = (date: Date): string => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Novosibirsk', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(date).reduce<Record<string, string>>((result, part) => { result[part.type] = part.value; return result }, {})
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`
}

export default function BookingPage() {
  const [searchParams] = useSearchParams()
  const requestedType = searchParams.get('type') || ''
  const requestedFilialId = searchParams.get('filial_id') || ''
  const requestedBrandId = searchParams.get('brand_id') || ''
  const requestedModelId = searchParams.get('model_id') || ''
  const requestedModel = searchParams.get('model') || ''
  const requestedFault = searchParams.get('fault') || ''
  const [priceBrandId, setPriceBrandId] = useState(requestedBrandId)
  const [priceModelId, setPriceModelId] = useState(requestedModelId)
  const [form, setForm] = useState<BookingFormState>(initialForm)
  const [filials, setFilials] = useState<Filial[]>([])
  const [types, setTypes] = useState<EquipmentType[]>([])
  const [loadingData, setLoadingData] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState<BookingResult | null>(null)
  const [personalDataConsent, setPersonalDataConsent] = useState(false)

  useEffect(() => {
    let alive = true
    Promise.all([api.getFilials(), api.getEquipmentTypes()]).then(([filialResult, typeResult]) => {
      if (!alive) return
      const visibleFilials = filterPublicFilials(filialResult.items || [])
      const visibleTypes = normalizeEquipmentTypes(typeResult.items || [])
      setFilials(visibleFilials)
      setTypes(visibleTypes)
      setForm((current) => ({
        ...current,
        filial_id: visibleFilials.some((item) => String(item.id) === requestedFilialId)
          ? requestedFilialId
          : String(visibleFilials[0]?.id || ''),
        equipment_type: visibleTypes.some((item) => String(item.id) === requestedType)
          ? requestedType
          : String(visibleTypes[0]?.id || ''),
        device_model: requestedModel,
        fault: requestedFault,
      }))
    }).catch((err) => alive && setError(getErrorMessage(err, 'Не удалось загрузить филиалы и типы устройств.'))).finally(() => alive && setLoadingData(false))
    return () => { alive = false }
  }, [requestedType, requestedFilialId, requestedModel, requestedFault])

  const minDate = useMemo(() => toNovosibirskInput(new Date(Date.now() + 60 * 60 * 1000)), [])
  const update = (key: keyof BookingFormState) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const value = event.target.value
    if (key === 'device_model' && value.trim() !== requestedModel.trim()) {
      setPriceBrandId('')
      setPriceModelId('')
    }
    setForm((current) => ({ ...current, [key]: value }))
  }

  const updateEquipmentType = (event: ChangeEvent<HTMLSelectElement>) => {
    setPriceBrandId('')
    setPriceModelId('')
    setForm((current) => ({ ...current, equipment_type: event.target.value, device_model: '' }))
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setSuccess(null)
    if (!personalDataConsent) {
      setError('Для отправки заявки необходимо дать отдельное согласие на обработку персональных данных.')
      return
    }
    setSubmitting(true)
    try {
      const payload: BookingPayload = {
        ...form,
        filial_id: Number(form.filial_id),
        equipment_type: Number(form.equipment_type),
        coming_date: form.coming_date,
        personal_data_consent: true,
        consent_version: PERSONAL_DATA_CONSENT_VERSION,
        ...(Number(priceBrandId) > 0 ? { price_brand_id: Number(priceBrandId) } : {}),
        ...(Number(priceModelId) > 0 ? { price_model_id: Number(priceModelId) } : {}),
        ...getAnalyticsIdentifiers(),
      }
      const result = await api.createBooking(payload)
      trackEvent('booking_success', '/booking')
      setSuccess(result.booking)
      setForm(initialForm)
      setPersonalDataConsent(false)
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Не удалось создать запись. Проверьте поля и попробуйте ещё раз.'))
    } finally {
      setSubmitting(false)
    }
  }

  const selectedFilial = filials.find((item) => String(item.id) === String(form.filial_id))

  return (
    <div className="inner-page page-container booking-page">
      <PageIntro title="Запись на ремонт" description="Оставьте заявку онлайн и укажите, когда планируете прийти. Время помогает филиалу планировать загрузку — свободные интервалы не ограничиваются." />

      <div className="booking-layout">
        <motion.section className="booking-form-panel" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .5 }}>
          {success ? (
            <motion.div className="booking-success" initial={{ opacity: 0, scale: .97 }} animate={{ opacity: 1, scale: 1 }}>
              <div className="success-icon"><CheckCircle2 size={30} /></div><h2>Заявка создана</h2><p>Заявка отправлена в сервис. Сотрудник свяжется с вами для подтверждения записи.</p>
              <div className="success-reference"><span>Номер записи</span><b>#{success.id}</b></div>
              <div className="success-reference"><span>Филиал</span><b>{success.filial}</b></div>
              <div className="success-reference"><span>Дата и время</span><b>{success.coming_date}</b></div>
              <div className="success-reference"><span>Статус</span><b>{success.status}</b></div>
              <button type="button" className="button button-primary button-wide" onClick={() => setSuccess(null)}>Создать ещё одну запись <ArrowUpRight size={16} /></button>
            </motion.div>
          ) : (
            <>
              <div className="booking-form-title"><h2>Расскажите<br />о задаче<span>.</span></h2></div>
              {error && <FormError>{error}</FormError>}
              <form className="booking-form" onSubmit={submit}>
                <div className="form-section-label">Ваши данные</div>
                <div className="form-two-col">
                  <label className="field"><span className="field-label">Имя *</span><div className="input-wrap"><UserRound size={16} /><input value={form.name} onChange={update('name')} placeholder="Ваше имя" required maxLength={255} /></div></label>
                  <label className="field"><span className="field-label">Фамилия</span><div className="input-wrap"><input value={form.surname} onChange={update('surname')} placeholder="Фамилия" maxLength={255} /></div></label>
                </div>
                <label className="field"><span className="field-label">Телефон *</span><div className="input-wrap"><Phone size={16} /><input type="tel" value={form.phone} onChange={update('phone')} placeholder="+7 999 123-45-67" autoComplete="tel" required /></div></label>

                <div className="form-section-label">Устройство</div>
                <div className="form-two-col">
                  <label className="field"><span className="field-label">Тип устройства *</span><div className="select-wrap"><select value={form.equipment_type} onChange={updateEquipmentType} required disabled={loadingData}><option value="">Выберите тип</option>{types.map((type) => <option key={type.id} value={type.id}>{type.name}</option>)}</select><ChevronDown size={15} /></div></label>
                  <label className="field"><span className="field-label">Модель *</span><div className="input-wrap"><Smartphone size={16} /><input value={form.device_model} onChange={update('device_model')} placeholder="Например, iPhone 13" required maxLength={255} /></div></label>
                </div>
                <label className="field"><span className="field-label">Что случилось? *</span><div className="input-wrap input-wrap--textarea"><Wrench size={16} /><textarea value={form.fault} onChange={update('fault')} placeholder="Опишите неисправность своими словами" required maxLength={255} rows={3} /></div></label>
                <label className="field"><span className="field-label">Дополнительно</span><textarea className="plain-textarea" value={form.info} onChange={update('info')} placeholder="Например, удобное время для звонка или детали проблемы" maxLength={2000} rows={3} /></label>

                <div className="form-section-label">Филиал и время</div>
                <label className="field"><span className="field-label">Филиал *</span><div className="select-wrap"><select value={form.filial_id} onChange={update('filial_id')} required disabled={loadingData}><option value="">Выберите филиал</option>{filials.map((filial) => <option key={filial.id} value={filial.id}>{filial.name}</option>)}</select><ChevronDown size={15} /></div></label>
                <label className="field"><span className="field-label">Дата и время *</span><div className="input-wrap"><CalendarDays size={16} /><input type="datetime-local" min={minDate} value={form.coming_date} onChange={update('coming_date')} required /></div><span className="field-hint">Время указывается по Новосибирску. Можно прийти в любое рабочее время — выбранное время нужно для планирования загрузки филиала.</span></label>

                <div className="honeypot" aria-hidden="true"><label>Website<input tabIndex={-1} autoComplete="off" value={form.website} onChange={update('website')} /></label></div>
                <label className="booking-consent">
                  <input
                    type="checkbox"
                    checked={personalDataConsent}
                    onChange={(event) => setPersonalDataConsent(event.target.checked)}
                    required
                  />
                  <span>
                    Даю отдельное согласие на обработку персональных данных. Текст согласия — <Link to="/consent">на отдельной странице</Link>.
                  </span>
                </label>
                <p className="booking-privacy">Перед отправкой заявки ознакомьтесь с <Link to="/privacy">политикой обработки персональных данных</Link>.</p>
                <button type="submit" disabled={submitting || loadingData || !filials.length || !types.length} className="button button-primary button-wide booking-submit">{submitting ? 'Отправляем заявку...' : 'Отправить заявку'} <ArrowUpRight size={17} /></button>
              </form>
            </>
          )}
        </motion.section>

        <aside className="booking-side">
          <div className="booking-side-dark">
            <h3>Без очереди и лишних звонков</h3>
            <p>Оставьте заявку заранее — команда выбранного филиала получит информацию и сможет спланировать загрузку.</p>
            <ul className="booking-side-list">
              <li>Укажете модель устройства и неисправность.</li>
              <li>Выберете удобные дату и время.</li>
              <li>Сотрудники подготовятся к вашему визиту.</li>
            </ul>
          </div>
          <div className="booking-branch-card"><div className="branch-card-icon"><MapPin size={18} /></div><span>Выбранный филиал</span><b>{selectedFilial?.name || 'Выберите филиал'}</b><p>{selectedFilial?.address || 'Адрес появится после выбора точки.'}</p>{selectedFilial?.phone && <a href={`tel:${selectedFilial.phone}`}><Phone size={14} />{selectedFilial.phone}</a>}</div>
          <div className="booking-assurance"><CheckCircle2 size={17} /><span>Заявка создаётся сразу в CRM, без ручного переноса оператором.</span></div>
        </aside>
      </div>
      <div className="page-bottom-back"><Link to="/"><ArrowLeft size={15} /> На главную</Link></div>
    </div>
  )
}
