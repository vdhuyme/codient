import { upload } from '@imagekit/react'
import { ImagePlus, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { authenticator } from '@/api/imagekit'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/utils'

/**
 * Uploads to ImageKit with a server-signed token. `onChange` receives a URL string, or an array of URLs when `multiple`.
 */
const FileUpload = ({
  value,
  onChange,
  accept = 'image/*',
  disabled = false,
  multiple = false,
  className,
  placeholder = 'Click to upload',
  maxFiles = 5
}) => {
  const inputRef = useRef(null)
  const [uploading, setUploading] = useState(false)
  const urls = multiple ? (Array.isArray(value) ? value : value ? [value] : []) : value ? [value] : []

  const uploadOne = async (file) => {
    const { signature, expire, token, publicKey } = await authenticator()
    const result = await upload({ file, fileName: file.name, expire, token, signature, publicKey })
    return result.url
  }

  const handleFiles = async (fileList) => {
    const files = Array.from(fileList).filter((file) => accept !== 'image/*' || file.type.startsWith('image/'))
    const picked = multiple ? files.slice(0, Math.max(0, maxFiles - urls.length)) : files.slice(0, 1)
    if (!picked.length) return

    setUploading(true)
    const uploaded = []
    for (const file of picked) {
      try {
        uploaded.push(await uploadOne(file))
      } catch (error) {
        console.error(`Error uploading ${file.name}:`, error)
      }
    }
    setUploading(false)

    if (uploaded.length) onChange?.(multiple ? [...urls, ...uploaded] : uploaded[0])
  }

  const remove = (url) => {
    if (!multiple) return onChange?.('')
    onChange?.(urls.filter((u) => u !== url))
  }

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      {urls.length > 0 && (
        <div className="flex flex-wrap gap-3">
          {urls.map((url) => (
            <div key={url} className="relative">
              <img src={url} alt="" className="size-20 rounded-md border object-cover" />
              <Button
                type="button"
                variant="destructive"
                size="icon"
                className="absolute -top-2 -right-2 size-6"
                onClick={() => remove(url)}
                disabled={disabled}
                aria-label="Remove file"
              >
                <X />
              </Button>
            </div>
          ))}
        </div>
      )}

      <Button
        type="button"
        variant="outline"
        className="border-dashed"
        disabled={disabled || uploading || (multiple && urls.length >= maxFiles)}
        onClick={() => inputRef.current?.click()}
      >
        {uploading ? <Spinner data-icon="inline-start" /> : <ImagePlus data-icon="inline-start" />}
        {uploading ? 'Uploading...' : placeholder}
      </Button>

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files || [])
          e.target.value = ''
        }}
      />
    </div>
  )
}

export default FileUpload
