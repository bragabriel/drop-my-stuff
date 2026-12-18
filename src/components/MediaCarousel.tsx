import { useEffect, useRef, useState } from 'react'
import type { Media } from '../types/item'
import './MediaCarousel.css'

interface MediaCarouselProps {
  media: Media[]
  title: string
}

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function MediaCarousel({ media, title }: MediaCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null)
  const slideRefs = useRef<Array<HTMLDivElement | null>>([])
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)

  const hasMultiple = media.length > 1

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    // showModal da o pacote completo de graca: foco preso dentro, Esc fecha e
    // o foco volta para a foto que abriu.
    if (lightboxIndex !== null && !dialog.open) dialog.showModal()
    if (lightboxIndex === null && dialog.open) dialog.close()
  }, [lightboxIndex])

  useEffect(() => {
    const track = trackRef.current
    if (!track || !hasMultiple) return

    const observer = new IntersectionObserver(
      (entries) => {
        // O slide mais visível no viewport do container vira o ativo.
        const mostVisible = entries.reduce((best, entry) =>
          entry.intersectionRatio > best.intersectionRatio ? entry : best
        )
        if (mostVisible.intersectionRatio > 0.5) {
          const index = slideRefs.current.findIndex((el) => el === mostVisible.target)
          if (index !== -1) setActiveIndex(index)
        }
      },
      { root: track, threshold: [0.5, 0.75, 1] }
    )

    slideRefs.current.forEach((slide) => {
      if (slide) observer.observe(slide)
    })

    return () => observer.disconnect()
  }, [hasMultiple, media.length])

  function scrollToIndex(index: number) {
    const track = trackRef.current
    const target = slideRefs.current[index]
    if (!track || !target) return
    // scrollIntoView arrastaria a pagina inteira junto, nao so o carrossel.
    track.scrollTo({
      left: target.offsetLeft - track.offsetLeft,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    })
  }

  function goPrev() {
    scrollToIndex(Math.max(0, activeIndex - 1))
  }

  function goNext() {
    scrollToIndex(Math.min(media.length - 1, activeIndex + 1))
  }

  function closeLightbox() {
    setLightboxIndex(null)
  }

  function lightboxGoPrev() {
    setLightboxIndex((index) => (index === null ? index : Math.max(0, index - 1)))
  }

  function lightboxGoNext() {
    setLightboxIndex((index) => (index === null ? index : Math.min(media.length - 1, index + 1)))
  }

  const lightboxItem = lightboxIndex === null ? null : media[lightboxIndex]

  return (
    <div className="media-carousel">
      <div
        className="media-carousel__track"
        ref={trackRef}
        tabIndex={0}
        aria-label={`Fotos de ${title}`}
      >
        {/* O indice e a chave porque a ordem da midia e fixa e o mesmo arquivo
            pode se repetir dentro de um item. */}
        {media.map((item, index) => (
          <div
            className="media-carousel__slide"
            key={index}
            ref={(el) => {
              slideRefs.current[index] = el
            }}
          >
            {item.type === 'image' ? (
              <button
                type="button"
                className="media-carousel__zoom"
                onClick={() => setLightboxIndex(index)}
                aria-label={`Ampliar foto: ${item.alt}`}
              >
                <img
                  className="media-carousel__media"
                  src={item.src}
                  alt={item.alt}
                  loading="lazy"
                  decoding="async"
                />
                <span className="media-carousel__zoom-badge" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor">
                    <circle cx="11" cy="11" r="7" strokeWidth="2" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                </span>
              </button>
            ) : (
              <video
                className="media-carousel__media"
                src={item.src}
                poster={item.poster}
                aria-label={item.alt}
                controls
                playsInline
                muted
                preload="none"
              />
            )}
          </div>
        ))}
      </div>

      {hasMultiple && (
        <>
          <div className="media-carousel__dots" aria-hidden="true">
            {media.map((_, index) => (
              <span
                key={index}
                className={
                  index === activeIndex
                    ? 'media-carousel__dot media-carousel__dot--active'
                    : 'media-carousel__dot'
                }
              />
            ))}
          </div>

          <button
            type="button"
            className="media-carousel__arrow media-carousel__arrow--prev"
            onClick={goPrev}
            aria-label="Foto anterior"
            disabled={activeIndex === 0}
          >
            ‹
          </button>
          <button
            type="button"
            className="media-carousel__arrow media-carousel__arrow--next"
            onClick={goNext}
            aria-label="Próxima foto"
            disabled={activeIndex === media.length - 1}
          >
            ›
          </button>
        </>
      )}

      <dialog
        className="media-lightbox"
        ref={dialogRef}
        aria-label={`Foto ampliada de ${title}`}
        onClose={closeLightbox}
        onClick={(event) => {
          // Clique no backdrop: o alvo e o proprio dialog, nunca o conteudo.
          if (event.target === dialogRef.current) closeLightbox()
        }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowLeft') lightboxGoPrev()
          if (event.key === 'ArrowRight') lightboxGoNext()
        }}
      >
        {lightboxItem && (
          <div className="media-lightbox__stage">
            {lightboxItem.type === 'image' ? (
              <img className="media-lightbox__media" src={lightboxItem.src} alt={lightboxItem.alt} />
            ) : (
              <video
                className="media-lightbox__media"
                src={lightboxItem.src}
                poster={lightboxItem.poster}
                aria-label={lightboxItem.alt}
                controls
                autoPlay
                playsInline
              />
            )}

            <button
              type="button"
              className="media-lightbox__close"
              onClick={closeLightbox}
              aria-label="Fechar"
            >
              ×
            </button>

            {hasMultiple && (
              <>
                <button
                  type="button"
                  className="media-lightbox__arrow media-lightbox__arrow--prev"
                  onClick={lightboxGoPrev}
                  aria-label="Foto anterior"
                  disabled={lightboxIndex === 0}
                >
                  ‹
                </button>
                <button
                  type="button"
                  className="media-lightbox__arrow media-lightbox__arrow--next"
                  onClick={lightboxGoNext}
                  aria-label="Próxima foto"
                  disabled={lightboxIndex === media.length - 1}
                >
                  ›
                </button>

                <div className="media-lightbox__counter">
                  {(lightboxIndex ?? 0) + 1} / {media.length}
                </div>
              </>
            )}
          </div>
        )}
      </dialog>
    </div>
  )
}

export default MediaCarousel
