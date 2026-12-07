import { useRef, useState } from 'react'
import Lightbox from 'yet-another-react-lightbox'
import Zoom from 'yet-another-react-lightbox/plugins/zoom'
import 'yet-another-react-lightbox/styles.css'
import { cn } from '@/lib/utils'

/**
 * Opens a zoomable lightbox when any `<img>` inside is clicked; every image inside becomes a slide, in DOM order.
 * Renders `display: contents` by default, so wrapping does not change layout. The click is swallowed, so don't put it inside links.
 *
 * @example
 * <ImageGallery><img src={a} /><img src={b} /></ImageGallery>
 */
const ImageGallery = ({ children, className }) => {
  const ref = useRef(null)
  const [slides, setSlides] = useState([])
  const [index, setIndex] = useState(-1)

  const openAt = (event) => {
    const img = event.target.closest?.('img')
    if (!img || !ref.current?.contains(img)) return
    event.preventDefault()
    event.stopPropagation()
    const images = [...ref.current.querySelectorAll('img')]
    setSlides(images.map((image) => ({ src: image.currentSrc || image.src, alt: image.alt })))
    setIndex(images.indexOf(img))
  }

  const single = slides.length <= 1

  return (
    <div ref={ref} className={cn('contents [&_img]:cursor-zoom-in', className)} onClick={openAt}>
      {children}
      <Lightbox
        open={index >= 0}
        index={index}
        close={() => setIndex(-1)}
        slides={slides}
        plugins={[Zoom]}
        carousel={{ finite: single }}
        render={single ? { buttonPrev: () => null, buttonNext: () => null } : undefined}
        zoom={{ maxZoomPixelRatio: 3, scrollToZoom: true }}
      />
    </div>
  )
}

export default ImageGallery
