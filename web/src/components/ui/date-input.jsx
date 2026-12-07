import { Input } from '@/components/ui/input'

/** Native date input on the shadcn Input; onChange receives the change event, so callers read `e.target.value`. */
const DateInput = ({ value, onChange, placeholder, disabled = false, error = false, min, max, className }) => (
  <Input
    type="date"
    value={value || ''}
    onChange={onChange}
    placeholder={placeholder}
    disabled={disabled}
    aria-invalid={error || undefined}
    min={min}
    max={max}
    className={className}
  />
)

export default DateInput
