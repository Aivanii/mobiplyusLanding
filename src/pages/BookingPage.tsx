import { useEffect, useMemo, useRef, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import type { BookingPayload, BookingResult, EquipmentType, Filial } from '../lib/types'
import { motion } from 'framer-motion'
import { ArrowLeft, ArrowUpRight, CalendarDays, CheckCircle2, ChevronLeft, ChevronRight, Clock3, MapPin, Phone, Smartphone, UserRound, Wrench } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { api } from '../lib/api'
import { getErrorMessage } from '../lib/utils'
import { CustomSelect, FormError, PageIntro } from '../components/SiteShell'
import { PERSONAL_DATA_CONSENT_VERSION } from '../lib/legal'
import { filterPublicFilials, normalizeEquipmentTypes } from '../lib/publicData'
import { getAnalyticsIdentifiers } from '../lib/analytics'

type BookingFormState = Omit<BookingPayload, 'filial_id' | 'equipment_type' | 'personal_data_consent' | 'consent_version'> & { filial_id: string; equipment_type: string }

const initialForm: BookingFormState = { name: '', surname: '', phone: '', filial_id: '', equipment_type: '', device_model: '', fault: '', coming_date: '', info: '', website: '' }

const normalizeRussianPhoneDigits = (value: string): string => {
  let digits = value.replace(/\D/g, '')
  if (digits.startsWith('8')) digits = '7' + digits.slice(1)
  else if (!digits.startsWith('7') && digits) digits = '7' + digits
  return digits
}

const isValidRussianPhone = (value: string): boolean => /^7[3-9]\d{9}$/.test(normalizeRussianPhoneDigits(value))

const formatRussianPhone = (value: string): string => {
  const digits = value.replace(/\D/g, '')
  if (!digits) return ''
  const national = (digits.startsWith('7') || digits.startsWith('8') ? digits.slice(1) : digits).slice(0, 10)
  let formatted = '+7'
  if (national.length) formatted += ' (' + national.slice(0, 3)
  if (national.length >= 3) formatted += ')'
  if (national.length > 3) formatted += ' ' + national.slice(3, 6)
  if (national.length > 6) formatted += '-' + national.slice(6, 8)
  if (national.length > 8) formatted += '-' + national.slice(8, 10)
  return formatted
}

const getPhoneCaretPosition = (formattedValue: string, nationalDigitsBeforeCaret: number): number => {
  const targetDigits = nationalDigitsBeforeCaret + 1
  let digitsSeen = 0
  for (let index = 0; index < formattedValue.length; index += 1) {
    if (/\d/.test(formattedValue[index])) {
      digitsSeen += 1
      if (digitsSeen === targetDigits) return index + 1
    }
  }
  return formattedValue.length
}

const toNovosibirskInput = (date: Date): string => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Novosibirsk', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(date).reduce<Record<string, string>>((result, part) => { result[part.type] = part.value; return result }, {})
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`
}


const dateKeyFromUtc = (date: Date) => {
  const year = date.getUTCFullYear()
  const month = String(date.getUTCMonth() + 1).padStart(2, '0')
  const day = String(date.getUTCDate()).padStart(2, '0')
  return year + '-' + month + '-' + day
}

const shiftMonth = (monthKey: string, delta: number) => {
  const [year, month] = monthKey.split('-').map(Number)
  return dateKeyFromUtc(new Date(Date.UTC(year, month - 1 + delta, 1))).slice(0, 7)
}

const getCalendarDays = (monthKey: string) => {
  const [year, month] = monthKey.split('-').map(Number)
  const firstDay = new Date(Date.UTC(year, month - 1, 1))
  const mondayOffset = (firstDay.getUTCDay() + 6) % 7
  const start = new Date(Date.UTC(year, month - 1, 1 - mondayOffset))
  return Array.from({ length: 42 }, (_, index) =>
    dateKeyFromUtc(new Date(start.getTime() + index * 24 * 60 * 60 * 1000))
  )
}

const formatCalendarDate = (dateKey: string) => {
  const [year, month, day] = dateKey.split('-').map(Number)
  return new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
  }).format(new Date(Date.UTC(year, month - 1, day)))
}

const formatCalendarMonth = (monthKey: string) => {
  const [year, month] = monthKey.split('-').map(Number)
  const value = new Intl.DateTimeFormat('ru-RU', {
    month: 'long', year: 'numeric', timeZone: 'UTC',
  }).format(new Date(Date.UTC(year, month - 1, 1)))
  return value.charAt(0).toLocaleUpperCase('ru-RU') + value.slice(1)
}

function BookingDateTimePicker({ value, minValue, onChange }: {
  value: string
  minValue: string
  onChange: (value: string) => void
}) {
  const [calendarOpen, setCalendarOpen] = useState(false)
  const [visibleMonth, setVisibleMonth] = useState(() => minValue.slice(0, 7))
  const rootRef = useRef<HTMLDivElement>(null)
  const selectedDate = value.slice(0, 10)
  const selectedTime = value.slice(11, 16)
  const timeUnknown = selectedTime === '00:00'
  const minimumDate = minValue.slice(0, 10)
  const minimumTime = minValue.slice(11, 16)
  const minimumMonth = minimumDate.slice(0, 7)
  const calendarDays = getCalendarDays(visibleMonth)
  const today = toNovosibirskInput(new Date()).slice(0, 10)
  const hour = selectedTime.slice(0, 2)
  const minute = selectedTime.slice(3, 5)
  const sameMinimumDay = selectedDate === minimumDate

  useEffect(() => {
    if (!calendarOpen) return
    const handlePointer = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setCalendarOpen(false)
    }
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setCalendarOpen(false)
    }
    document.addEventListener('mousedown', handlePointer)
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('mousedown', handlePointer)
      document.removeEventListener('keydown', handleKey)
    }
  }, [calendarOpen])

  const hours = [
    { value: 'unknown', label: 'Не уверен' },
    ...Array.from({ length: 24 }, (_, index) => String(index).padStart(2, '0'))
      .filter((item) => item !== '00' && (!sameMinimumDay || item >= minimumTime.slice(0, 2)))
      .map((item) => ({ value: item, label: item })),
  ]

  const minutes = Array.from({ length: 60 }, (_, index) => String(index).padStart(2, '0'))
    .filter((item) => !sameMinimumDay || hour !== minimumTime.slice(0, 2) || item >= minimumTime.slice(3, 5))
    .map((item) => ({ value: item, label: item }))

  const chooseDate = (dateKey: string) => {
    const previousTime = timeUnknown ? '00:00' : selectedTime || '12:00'
    const nextTime = previousTime === '00:00'
      ? '00:00'
      : dateKey === minimumDate && previousTime < minimumTime ? minimumTime : previousTime
    onChange(dateKey + 'T' + nextTime)
    setCalendarOpen(false)
  }

  const chooseUnknownTime = () => {
    if (selectedDate) onChange(selectedDate + 'T00:00')
  }

  const chooseHour = (nextHour: string) => {
    if (!selectedDate) return
    let nextMinute = minute || '00'
    if (sameMinimumDay && nextHour === minimumTime.slice(0, 2) && nextMinute < minimumTime.slice(3, 5)) {
      nextMinute = minimumTime.slice(3, 5)
    }
    onChange(selectedDate + 'T' + nextHour + ':' + nextMinute)
  }

  const chooseMinute = (nextMinute: string) => {
    if (!selectedDate || !hour) return
    onChange(selectedDate + 'T' + hour + ':' + nextMinute)
  }

  const openCalendar = () => {
    setVisibleMonth(selectedDate ? selectedDate.slice(0, 7) : minimumMonth)
    setCalendarOpen((current) => !current)
  }

  return (
    <div className="booking-datetime-control" ref={rootRef}>
      <div className="booking-date-picker">
        <button
          type="button"
          className="booking-date-trigger"
          aria-haspopup="dialog"
          aria-expanded={calendarOpen}
          onClick={openCalendar}
        >
          <CalendarDays size={19} />
          <span className="booking-date-trigger-copy">
            <small>Дата посещения</small>
            <strong>{selectedDate ? formatCalendarDate(selectedDate) : 'Выберите дату'}</strong>
          </span>
          <ChevronRight className={calendarOpen ? 'is-rotated' : ''} size={17} />
        </button>
        {calendarOpen && (
          <div className="booking-calendar-popover" role="dialog" aria-label="Выбор даты посещения">
            <div className="booking-calendar-header">
              <strong>{formatCalendarMonth(visibleMonth)}</strong>
              <div>
                <button
                  type="button"
                  aria-label="Предыдущий месяц"
                  disabled={visibleMonth <= minimumMonth}
                  onClick={() => setVisibleMonth((current) => shiftMonth(current, -1))}
                ><ChevronLeft size={18} /></button>
                <button
                  type="button"
                  aria-label="Следующий месяц"
                  onClick={() => setVisibleMonth((current) => shiftMonth(current, 1))}
                ><ChevronRight size={18} /></button>
              </div>
            </div>
            <div className="booking-calendar-weekdays">
              {['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map((day) => <span key={day}>{day}</span>)}
            </div>
            <div className="booking-calendar-days">
              {calendarDays.map((dateKey) => {
                const inMonth = dateKey.slice(0, 7) === visibleMonth
                const disabled = dateKey < minimumDate
                return (
                  <button
                    key={dateKey}
                    type="button"
                    disabled={disabled || !inMonth}
                    aria-label={formatCalendarDate(dateKey)}
                    aria-pressed={dateKey === selectedDate}
                    className={[
                      'booking-calendar-day',
                      !inMonth ? 'is-outside-month' : '',
                      dateKey === selectedDate ? 'is-selected' : '',
                      dateKey === today ? 'is-today' : '',
                    ].filter(Boolean).join(' ')}
                    onClick={() => chooseDate(dateKey)}
                  >
                    {Number(dateKey.slice(8, 10))}
                  </button>
                )
              })}
            </div>
            <div className="booking-calendar-footer">
              <span>Минимум — через час от текущего времени</span>
              <button type="button" onClick={() => setCalendarOpen(false)}>Закрыть</button>
            </div>
          </div>
        )}
      </div>
      <div className="booking-time-picker">
        <span className="booking-time-label"><Clock3 size={16} /> Время</span>
        <div className="booking-time-selects">
          <CustomSelect
            value={timeUnknown ? 'unknown' : hour}
            options={hours}
            onChange={(nextValue) => nextValue === 'unknown' ? chooseUnknownTime() : chooseHour(nextValue)}
            placeholder="Час"
            disabled={!selectedDate}
          />
          {!timeUnknown && (
            <>
              <span className="booking-time-separator">:</span>
              <CustomSelect
                value={minute}
                options={minutes}
                onChange={chooseMinute}
                placeholder="Мин."
                disabled={!selectedDate || !hour}
              />
            </>
          )}
        </div>
      </div>
    </div>
  )
}


export default function BookingPage() {
  const [searchParams] = useSearchParams()
  const requestedType = searchParams.get('type') || ''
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
  const [phoneTouched, setPhoneTouched] = useState(false)
  const phoneInputRef = useRef<HTMLInputElement>(null)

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
        equipment_type: visibleTypes.some((item) => String(item.id) === requestedType)
          ? requestedType
          : String(visibleTypes[0]?.id || ''),
        device_model: requestedModel,
        fault: requestedFault,
      }))
    }).catch((err) => alive && setError(getErrorMessage(err, 'Не удалось загрузить филиалы и типы устройств.'))).finally(() => alive && setLoadingData(false))
    return () => { alive = false }
  }, [requestedType, requestedModel, requestedFault])

  const minDate = useMemo(() => toNovosibirskInput(new Date(Date.now() + 60 * 60 * 1000)), [])
  const update = (key: keyof BookingFormState) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    let value = event.target.value
    if (key === 'phone') {
      const input = event.target as HTMLInputElement
      const rawCaret = input.selectionStart ?? input.value.length
      const rawDigitsBeforeCaret = input.value.slice(0, rawCaret).replace(/\D/g, '')
      const nationalDigitsBeforeCaret = rawDigitsBeforeCaret.startsWith('7') || rawDigitsBeforeCaret.startsWith('8')
        ? Math.max(0, rawDigitsBeforeCaret.length - 1)
        : rawDigitsBeforeCaret.length
      value = formatRussianPhone(value)
      const caretPosition = getPhoneCaretPosition(value, nationalDigitsBeforeCaret)
      window.requestAnimationFrame(() => {
        const phoneInput = phoneInputRef.current
        if (phoneInput && document.activeElement === phoneInput) {
          phoneInput.setSelectionRange(caretPosition, caretPosition)
        }
      })
      setPhoneTouched(false)
    }
    if (key === 'device_model' && value.trim() !== requestedModel.trim()) {
      setPriceBrandId('')
      setPriceModelId('')
    }
    setForm((current) => ({ ...current, [key]: value }))
  }

  const phoneInvalid = phoneTouched && !isValidRussianPhone(form.phone)

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setSuccess(null)
    setPhoneTouched(true)

    const nameLetterCount = (form.name.match(/[A-Za-zА-Яа-яЁё]/g) || []).length
    if (nameLetterCount < 2) {
      setError('Укажите имя минимум из двух букв.')
      return
    }

    if (!form.surname.trim()) {
      setError('Укажите фамилию.')
      return
    }

    const phoneDigits = normalizeRussianPhoneDigits(form.phone)
    if (!isValidRussianPhone(form.phone)) {
      setError('Введите корректный российский номер телефона: +7 (999) 123-45-67.')
      return
    }

    const bookingDate = form.coming_date.slice(0, 10)
    const timeIsUnknown = form.coming_date.slice(11, 16) === '00:00'
    if (!bookingDate || bookingDate < minDate.slice(0, 10) || (!timeIsUnknown && form.coming_date < minDate)) {
      setError('Выберите дату не раньше чем через час от текущего времени.')
      return
    }
    if (!personalDataConsent) {
      setError('Для отправки заявки необходимо дать отдельное согласие на обработку персональных данных.')
      return
    }
    setSubmitting(true)
    try {
      const payload: BookingPayload = {
        ...form,
        phone: '8' + phoneDigits.slice(1),
        name: form.name.trim(),
        surname: form.surname.trim(),
        filial_id: Number(form.filial_id),
        equipment_type: Number(form.equipment_type),
        coming_date: bookingDate + (timeIsUnknown ? 'T00:00' : form.coming_date.slice(10)),
        personal_data_consent: true,
        consent_version: PERSONAL_DATA_CONSENT_VERSION,
        ...(Number(priceBrandId) > 0 ? { price_brand_id: Number(priceBrandId) } : {}),
        ...(Number(priceModelId) > 0 ? { price_model_id: Number(priceModelId) } : {}),
        ...getAnalyticsIdentifiers(),
      }
      const result = await api.createBooking(payload)
      setSuccess(result.booking)
      setForm(initialForm)
      setPersonalDataConsent(false)
      setPhoneTouched(false)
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

      <div className="booking-free-diagnostics" role="note">
        <div className="booking-free-diagnostics__icon"><CheckCircle2 size={21} /></div>
        <div className="booking-free-diagnostics__copy">
          <strong>Запишитесь сейчас — диагностика бесплатно</strong>
          <p>При оформлении записи через сайт диагностика вашего устройства в выбранном филиале будет бесплатной.</p>
        </div>
        <span className="booking-free-diagnostics__price">0 ₽</span>
      </div>

      <div className="booking-layout">
        <motion.section className="booking-form-panel" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .5 }}>
          {success ? (
            <motion.div className="booking-success" initial={{ opacity: 0, scale: .97 }} animate={{ opacity: 1, scale: 1 }}>
              <div className="success-icon"><CheckCircle2 size={30} /></div><h2>Заявка создана</h2><p>Заявка отправлена в сервис. Сотрудник свяжется с вами для подтверждения записи.</p>
              <div className="success-reference"><span>Номер записи</span><b>#{success.id}</b></div>
              <div className="success-reference"><span>Филиал</span><b>{success.filial}</b></div>
              <div className="success-reference"><span>Дата и время</span><b>{success.coming_date}</b></div>
              <div className="success-reference"><span>Статус</span><b>{success.status}</b></div>
              <Link to="/" className="button button-primary button-wide"><ArrowLeft size={16} /> На главную</Link>
            </motion.div>
          ) : (
            <>
              <div className="booking-form-title"><h2>Расскажите<br />о задаче<span>.</span></h2></div>
              {error && <FormError>{error}</FormError>}
              <form className="booking-form" onSubmit={submit}>
                <div className="form-section-label">Ваши данные</div>
                <div className="form-two-col">
                  <label className="field"><span className="field-label">Имя *</span><div className="input-wrap"><UserRound size={16} /><input value={form.name} onChange={update('name')} placeholder="Ваше имя" autoComplete="given-name" required minLength={2} maxLength={255} /></div></label>
                  <label className="field"><span className="field-label">Фамилия *</span><div className="input-wrap"><input value={form.surname} onChange={update('surname')} placeholder="Фамилия" autoComplete="family-name" required maxLength={255} /></div></label>
                </div>
                <label className={phoneInvalid ? 'field is-invalid' : 'field'}><span className="field-label">Телефон *</span><div className="input-wrap"><Phone size={16} /><input ref={phoneInputRef} type="tel" value={form.phone} onChange={update('phone')} onBlur={() => setPhoneTouched(true)} placeholder="+7 (999) 123-45-67" autoComplete="tel" inputMode="tel" aria-invalid={phoneInvalid} aria-describedby={phoneInvalid ? 'booking-phone-error' : undefined} required /></div>{phoneInvalid && <span className="field-hint field-hint--error" id="booking-phone-error">Введите номер в формате +7 (999) 123-45-67.</span>}</label>

                <div className="form-section-label">Устройство</div>
                <div className="form-two-col">
                  <label className="field"><span className="field-label">Тип устройства *</span><CustomSelect value={form.equipment_type} onChange={(value) => { setPriceBrandId(""); setPriceModelId(""); setForm((current) => ({ ...current, equipment_type: value, device_model: "" })) }} options={types.map((type) => ({ value: String(type.id), label: type.name }))} placeholder="Выберите тип" disabled={loadingData} /></label>
                  <label className="field"><span className="field-label">Модель *</span><div className="input-wrap"><Smartphone size={16} /><input value={form.device_model} onChange={update('device_model')} placeholder="Например, iPhone 13" required maxLength={255} /></div></label>
                </div>
                <label className="field"><span className="field-label">Что случилось? *</span><div className="input-wrap input-wrap--textarea"><Wrench size={16} /><textarea value={form.fault} onChange={update('fault')} placeholder="Опишите неисправность своими словами" required maxLength={255} rows={3} /></div></label>
                <label className="field"><span className="field-label">Дополнительно</span><textarea className="plain-textarea" value={form.info} onChange={update('info')} placeholder="Например, удобное время для звонка или детали проблемы" maxLength={2000} rows={3} /></label>

                <div className="form-section-label">Филиал и время</div>
                <label className="field"><span className="field-label">Филиал *</span><CustomSelect value={form.filial_id} onChange={(value) => setForm((current) => ({ ...current, filial_id: value }))} options={filials.map((filial) => ({ value: String(filial.id), label: filial.name, description: filial.address?.trim() || undefined }))} placeholder="Выберите филиал" disabled={loadingData} /></label>
                <div className="field booking-datetime-field"><span className="field-label">Дата и время *</span><BookingDateTimePicker value={form.coming_date} minValue={minDate} onChange={(value) => setForm((current) => ({ ...current, coming_date: value }))} /><span className="field-hint">Время указывается по Новосибирску. Можно выбрать точное время или «Не уверен» — тогда филиал согласует его при звонке.</span></div>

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
          </div>
          <div className="booking-branch-card"><div className="branch-card-icon"><MapPin size={18} /></div><span>Выбранный филиал</span><b>{selectedFilial?.name || 'Выберите филиал'}</b><p>{selectedFilial?.address || 'Адрес появится после выбора точки.'}</p></div>
        </aside>
      </div>
      <div className="page-bottom-back"><Link to="/"><ArrowLeft size={15} /> На главную</Link></div>
    </div>
  )
}
