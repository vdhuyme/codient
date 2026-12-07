import { format, isValid, parse, parseISO } from 'date-fns'
import { CalendarIcon } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Calendar } from '@/components/ui/calendar'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'

const DISPLAY = 'dd/MM/yyyy'
const toDate = (value) => (value ? parseISO(String(value).slice(0, 10)) : undefined)
const toText = (value) => (value ? format(toDate(value), DISPLAY) : '')
const maskDigits = (raw) => {
  const d = raw.replace(/\D/g, '').slice(0, 8)
  return [d.slice(0, 2), d.slice(2, 4), d.slice(4)].filter(Boolean).join('/')
}

/**
 * Typed (dd/MM/yyyy, slashes auto-inserted) or picked date. `value`, `min` and `max` are `yyyy-MM-dd` strings;
 * onChange receives `{ target: { value } }` in that format, only once the typed date is complete and in range.
 */
const DateInput = ({ value, onChange, placeholder = 'dd/mm/yyyy', disabled = false, error = false, min, max, className }) => {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState(() => toText(value))
  const selected = toDate(value)
  const minDate = toDate(min)
  const maxDate = toDate(max)

  useEffect(() => setText(toText(value)), [value])

  const emit = (date) => onChange?.({ target: { value: date ? format(date, 'yyyy-MM-dd') : '' } })

  const typeText = (raw) => {
    const next = maskDigits(raw)
    setText(next)
    if (!next) return emit(null)
    if (next.length < 10) return
    const date = parse(next, DISPLAY, new Date())
    if (isValid(date) && (!minDate || date >= minDate) && (!maxDate || date <= maxDate)) emit(date)
  }

  return (
    <InputGroup className={className}>
      <InputGroupInput
        inputMode="numeric"
        value={text}
        placeholder={placeholder}
        disabled={disabled}
        aria-invalid={error || undefined}
        onChange={(e) => typeText(e.target.value)}
        onBlur={() => setText(toText(value))}
      />
      <InputGroupAddon align="inline-end">
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <InputGroupButton size="icon-xs" disabled={disabled} aria-label="Pick a date">
              <CalendarIcon />
            </InputGroupButton>
          </PopoverTrigger>
          {/* Portaled events still bubble through React to InputGroupAddon, whose click handler focuses the input and closes the popover. */}
          <PopoverContent className="w-auto p-0" align="end" onClick={(e) => e.stopPropagation()}>
            <Calendar
              mode="single"
              captionLayout="dropdown"
              selected={selected}
              defaultMonth={selected ?? maxDate}
              startMonth={minDate}
              endMonth={maxDate}
              disabled={[minDate && { before: minDate }, maxDate && { after: maxDate }].filter(Boolean)}
              onSelect={(date) => {
                emit(date)
                setOpen(false)
              }}
            />
          </PopoverContent>
        </Popover>
      </InputGroupAddon>
    </InputGroup>
  )
}

export default DateInput
