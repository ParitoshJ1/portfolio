"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Maximize2, X } from "lucide-react";
import { deepSpaceGallery, type DeepSpacePhoto } from "@/data/cosmos";

function GalleryImage({
  photo,
  className,
}: {
  photo: DeepSpacePhoto;
  className?: string;
}) {
  const [src, setSrc] = React.useState(photo.imageUrl);

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={photo.title}
      loading="lazy"
      onError={() => {
        if (src !== photo.fallbackUrl) setSrc(photo.fallbackUrl);
      }}
      className={className}
    />
  );
}

export function DeepSpaceGallery() {
  const [activePhoto, setActivePhoto] = React.useState<DeepSpacePhoto | null>(
    null
  );

  React.useEffect(() => {
    if (!activePhoto) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActivePhoto(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activePhoto]);

  return (
    <section
      id="deep-space-gallery"
      className="border-b border-white/10 py-24 sm:py-32"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-14 border-b border-white/10 pb-8">
          <span className="font-mono text-[11px] uppercase tracking-[0.26em] text-[#D4A373]">
            II · Deep-Field Photographic Plates
          </span>
          <h2
            className="mt-3 text-4xl font-light italic tracking-wide text-[#F1F5F9] sm:text-5xl"
            style={{ fontFamily: "var(--font-cosmos-serif)" }}
          >
            JWST, Hubble &amp; Event Horizon Telescope
          </h2>
          <p className="mt-4 max-w-[60ch] text-[15.5px] leading-[1.75] text-[#94A3B8]">
            Unframed deep-sky exposures paired with celestial coordinates,
            lookback distance, and spectroscopic redshift metadata.
          </p>
        </div>

        {/* Open Editorial Plates — Zero Heavy Box Borders */}
        <div className="grid grid-cols-1 gap-14 md:grid-cols-2 lg:gap-16">
          {deepSpaceGallery.map((photo) => (
            <article key={photo.id} className="group flex flex-col">
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#04060C]">
                <GalleryImage
                  photo={photo}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
                <button
                  type="button"
                  onClick={() => setActivePhoto(photo)}
                  aria-label={`Inspect ${photo.title}`}
                  className="absolute right-3.5 top-3.5 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-[#020308]/75 text-[#F1F5F9] backdrop-blur-md transition-colors hover:border-[#D4A373] hover:text-[#D4A373] cursor-pointer"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="mt-5">
                <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#D4A373]">
                  {photo.instrument}
                </div>
                <h3
                  className="mt-1.5 text-3xl font-light italic text-[#F1F5F9]"
                  style={{ fontFamily: "var(--font-cosmos-serif)" }}
                >
                  {photo.title}
                </h3>
                <p className="mt-3 max-w-[54ch] text-sm leading-[1.75] text-[#94A3B8]">
                  {photo.caption}
                </p>

                {/* Open Hairline Astrometric Strip */}
                <div className="mt-5 grid grid-cols-2 gap-4 border-t border-white/10 pt-4 font-mono text-[10.5px] sm:grid-cols-4">
                  <div>
                    <span className="block text-[#94A3B8]/80">RA</span>
                    <span className="text-[#F1F5F9]">{photo.ra}</span>
                  </div>
                  <div>
                    <span className="block text-[#94A3B8]/80">DEC</span>
                    <span className="text-[#F1F5F9]">{photo.dec}</span>
                  </div>
                  <div>
                    <span className="block text-[#94A3B8]/80">DIST</span>
                    <span className="text-[#D4A373]">{photo.distance}</span>
                  </div>
                  <div>
                    <span className="block text-[#94A3B8]/80">REDSHIFT</span>
                    <span className="text-[#F1F5F9]">{photo.redshift}</span>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Lightbox Inspector */}
      <AnimatePresence>
        {activePhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActivePhoto(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#020308]/92 p-4 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto border border-white/15 bg-[#04060C]"
            >
              <button
                type="button"
                onClick={() => setActivePhoto(null)}
                aria-label="Close lightbox"
                className="absolute right-4 top-4 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-[#020308]/85 text-[#F1F5F9] hover:border-[#D4A373] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>

              <GalleryImage
                photo={activePhoto}
                className="max-h-[65vh] w-full bg-[#020308] object-contain"
              />

              <div className="border-t border-white/10 p-6 sm:p-8">
                <div className="font-mono text-[10px] uppercase tracking-widest text-[#D4A373]">
                  {activePhoto.instrument} · {activePhoto.credit}
                </div>
                <h3
                  className="mt-1.5 text-3xl font-light italic text-[#F1F5F9]"
                  style={{ fontFamily: "var(--font-cosmos-serif)" }}
                >
                  {activePhoto.title}
                </h3>
                <p className="mt-3 max-w-[65ch] text-sm leading-[1.75] text-[#94A3B8]">
                  {activePhoto.caption}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
