import { useEffect, useMemo, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import type { BookingPayload, BookingResult, EquipmentType, Filial } from '../lib/types'
import { motion } from 'framer-motion'
import { ArrowLeft, ArrowUpRight, CalendarDays, CheckCircle2, ChevronDown, Clock3, MapPin, Phone, Smartphone, UserRound, Wrench } from 'lucide-react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api'
import { getErrorMessage } from '../lib/utils'
import { FormError, PageIntro } from '../components/SiteShell'
import { PERSONAL_DATA_CONSENT_VERSION } from '../lib/legal'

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
      setFilials(filialResult.items || [])
      setTypes(typeResult.items || [])
      setForm((current) => ({
        ...current,
        filial_id: String(filialResult.items?.[0]?.id || ''),
        equipment_type: String(typeResult.items?.[0]?.id || ''),
      }))
    }).catch((err) => alive && setError(getErrorMessage(err, 'Не удалось загрузить филиалы и типы устройств.'))).finally(() => alive && setLoadingData(false))
    return () => { alive = false }
  }, [])

  const minDate = useMemo(() => toNovosibirskInput(new Date(Date.now() + 60 * 60 * 1000)), [])
  const update = (key: keyof BookingFormState) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setForm((current) => ({ ...current, [key]: event.target.value }))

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
      }
      const result = await api.createBooking(payload)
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
      <PageIntro index="04" eyebrow="ВЫБИРАЙТЕ УДОБНОЕ ВРЕМЯ" title={<>Запишитесь.<br /><em>Мы подготовимся.</em></>} description="Оставьте заявку онлайн — она сразу попадёт в систему сервиса. Мы увидим модель устройства, проблему и выбранное время." aside={<div className="booking-aside"><span>01</span><div><b>Запись без звонка</b><small>ПРИЁМ ЗАЯВОК ОНЛАЙН</small></div><CalendarDays size={20} /></div>} />

      <div className="booking-layout">
        <motion.section className="booking-form-panel" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .5 }}>
          {success ? (
            <motion.div className="booking-success" initial={{ opacity: 0, scale: .97 }} animate={{ opacity: 1, scale: 1 }}>
              <div className="success-icon"><CheckCircle2 size={30} /></div><span className="success-kicker">ЗАЯВКА СОЗДАНА</span><h2>Вы уже<br /><em>в расписании.</em></h2><p>Запись успешно отправлена в CRM.</p>
              <div className="success-reference"><span>НОМЕР ЗАПИСИ</span><b>#{success.id}</b></div>
              <div className="success-reference"><span>ФИЛИАЛ</span><b>{success.filial}</b></div>
              <div className="success-reference"><span>ДАТА И ВРЕМЯ</span><b>{success.coming_date}</b></div>
              <div className="success-reference"><span>СТАТУС</span><b>{success.status}</b></div>
              <button type="button" className="button button-primary button-wide" onClick={() => setSuccess(null)}>Создать ещё одну запись <ArrowUpRight size={16} /></button>
            </motion.div>
          ) : (
            <>
              <div className="form-card-head"><span className="form-card-kicker">BOOKING / REQUEST FORM</span><span className="form-card-mark">04—MP</span></div>
              <div className="booking-form-title"><h2>Расскажите<br />о задаче<span>.</span></h2><span>ПОЛЯ СО ЗВЁЗДОЧКОЙ ОБЯЗАТЕЛЬНЫ</span></div>
              {error && <FormError>{error}</FormError>}
              <form className="booking-form" onSubmit={submit}>
                <div className="form-section-label"><span>01</span> КТО ВЫ</div>
                <div className="form-two-col">
                  <label className="field"><span className="field-label">ИМЯ *</span><div className="input-wrap"><UserRound size={16} /><input value={form.name} onChange={update('name')} placeholder="Ваше имя" required maxLength={255} /></div></label>
                  <label className="field"><span className="field-label">ФАМИЛИЯ</span><div className="input-wrap"><input value={form.surname} onChange={update('surname')} placeholder="Фамилия" maxLength={255} /></div></label>
                </div>
                <label className="field"><span className="field-label">ТЕЛЕФОН *</span><div className="input-wrap"><Phone size={16} /><input type="tel" value={form.phone} onChange={update('phone')} placeholder="+7 999 123-45-67" autoComplete="tel" required /></div></label>

                <div className="form-section-label"><span>02</span> ЧТО РЕМОНТИРУЕМ</div>
                <div className="form-two-col">
                  <label className="field"><span className="field-label">ТИП УСТРОЙСТВА *</span><div className="select-wrap"><select value={form.equipment_type} onChange={update('equipment_type')} required disabled={loadingData}><option value="">Выберите тип</option>{types.map((type) => <option key={type.id} value={type.id}>{type.name}</option>)}</select><ChevronDown size={15} /></div></label>
                  <label className="field"><span className="field-label">МОДЕЛЬ *</span><div className="input-wrap"><Smartphone size={16} /><input value={form.device_model} onChange={update('device_model')} placeholder="Например, iPhone 13" required maxLength={255} /></div></label>
                </div>
                <label className="field"><span className="field-label">ЧТО СЛУЧИЛОСЬ? *</span><div className="input-wrap input-wrap--textarea"><Wrench size={16} /><textarea value={form.fault} onChange={update('fault')} placeholder="Опишите неисправность своими словами" required maxLength={255} rows={3} /></div></label>
                <label className="field"><span className="field-label">ДОПОЛНИТЕЛЬНО</span><textarea className="plain-textarea" value={form.info} onChange={update('info')} placeholder="Например, удобное время для звонка или детали проблемы" maxLength={2000} rows={3} /></label>

                <div className="form-section-label"><span>03</span> ГДЕ И КОГДА</div>
                <label className="field"><span className="field-label">ФИЛИАЛ *</span><div className="select-wrap"><select value={form.filial_id} onChange={update('filial_id')} required disabled={loadingData}><option value="">Выберите филиал</option>{filials.map((filial) => <option key={filial.id} value={filial.id}>{filial.name}</option>)}</select><ChevronDown size={15} /></div></label>
                <label className="field"><span className="field-label">ДАТА И ВРЕМЯ *</span><div className="input-wrap"><CalendarDays size={16} /><input type="datetime-local" min={minDate} value={form.coming_date} onChange={update('coming_date')} required /></div><span className="field-hint">Время записи указывается по Новосибирску.</span></label>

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
            <div className="booking-side-noise" />
            <div className="side-topline"><span>MP SERVICE / BOOKING</span><span>✳</span></div>
            <div className="side-calendar-graphic"><div className="side-calendar-top"><CalendarDays size={18} /><span>ВАШ ВИЗИТ</span></div><div className="side-calendar-day">10<span> / СР</span></div><div className="side-calendar-bar"><i /><i /><i /><i /></div><div className="side-calendar-bottom"><Clock3 size={14} /> Удобное время — ваш выбор</div></div>
            <h3>Без очереди<br />и лишних <em>звонков.</em></h3>
            <p>Оставьте заявку заранее — команда филиала получит информацию до вашего прихода.</p>
            <div className="side-bottomline"><span>WE’LL BE READY</span><span>№ 04</span></div>
          </div>
          <div className="booking-branch-card"><div className="branch-card-icon"><MapPin size={18} /></div><span>ВЫБРАННЫЙ ФИЛИАЛ</span><b>{selectedFilial?.name || 'Выберите филиал'}</b><p>{selectedFilial?.address || 'Адрес появится после выбора точки.'}</p>{selectedFilial?.phone && <a href={`tel:${selectedFilial.phone}`}><Phone size={14} />{selectedFilial.phone}</a>}</div>
          <div className="booking-assurance"><CheckCircle2 size={17} /><span>Заявка создаётся сразу в CRM, без ручного переноса оператором.</span></div>
        </aside>
      </div>
      <div className="page-bottom-back"><Link to="/"><ArrowLeft size={15} /> На главную</Link><span>04 — BOOKING</span></div>
    </div>
  )
}
