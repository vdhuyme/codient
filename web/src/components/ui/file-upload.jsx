import { upload } from '@imagekit/react'
import { ImagePlus, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { authenticator } from '@/api/imagekit'
import { Button } from '@/components/ui/button'
import ImageGallery from '@/components/ui/image-gallery'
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

  const canAdd = multiple ? urls.length < maxFiles : urls.length === 0
  const tile = multiple ? 'aspect-square' : 'aspect-video w-full sm:w-64'

  return (
    <div className={cn(multiple ? 'grid grid-cols-3 gap-3 sm:grid-cols-5' : 'flex', className)}>
      <ImageGallery>
        {urls.map((url) => (
          <div key={url} className={cn('group relative overflow-hidden rounded-lg border', tile)}>
            <img src={url} alt="" className="size-full object-cover" />
            <Button
              type="button"
              variant="destructive"
              size="icon-xs"
              className="absolute top-1.5 right-1.5"
              onClick={() => remove(url)}
              disabled={disabled}
              aria-label="Remove file"
            >
              <X />
            </Button>
            {!multiple && (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="absolute right-1.5 bottom-1.5"
                onClick={() => inputRef.current?.click()}
                disabled={disabled || uploading}
              >
                {uploading ? <Spinner data-icon="inline-start" /> : <ImagePlus data-icon="inline-start" />}
                Change
              </Button>
            )}
          </div>
        ))}
      </ImageGallery>

      {canAdd && (
        <button
          type="button"
          className={cn(
            'text-muted-foreground hover:bg-muted/50 flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed text-sm transition-colors disabled:pointer-events-none disabled:opacity-50',
            tile
          )}
          disabled={disabled || uploading}
          onClick={() => inputRef.current?.click()}
        >
          {uploading ? <Spinner /> : <ImagePlus />}
          {!multiple && (uploading ? 'Uploading...' : placeholder)}
        </button>
      )}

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
