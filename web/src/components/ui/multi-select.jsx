import { Check, ChevronsUpDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/utils'

/** Multi-value picker: `options` are { value, label }, `value` is an array of option values, `onChange` gets the new array. */
const MultiSelect = ({ options = [], value = [], onChange, placeholder = 'Select options', disabled = false, className, loading = false }) => {
  const selected = Array.isArray(value) ? value : []

  const toggle = (optionValue) => {
    const next = selected.includes(optionValue) ? selected.filter((v) => v !== optionValue) : [...selected, optionValue]
    onChange?.(next)
  }

  const selectedLabels = options.filter((o) => selected.includes(o.value)).map((o) => o.label)

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" role="combobox" disabled={disabled || loading} className={cn('w-full justify-between font-normal', className)}>
          {loading && <Spinner data-icon="inline-start" />}
          <span className="truncate">{selectedLabels.length ? selectedLabels.join(', ') : placeholder}</span>
          <ChevronsUpDown data-icon="inline-end" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-(--radix-popover-trigger-width) p-1" align="start">
        {options.length === 0 && <p className="text-muted-foreground px-2 py-1.5 text-sm">No options</p>}
        {options.map((option) => {
          const checked = selected.includes(option.value)
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => toggle(option.value)}
              className="hover:bg-accent flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm"
            >
              <Check className={cn('size-4', checked ? 'opacity-100' : 'opacity-0')} />
              <span className="truncate">{option.label}</span>
            </button>
          )
        })}
      </PopoverContent>
    </Popover>
  )
}

export default MultiSelect
