"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Maximize2, X, Telescope } from "lucide-react";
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
      className="border-b border-white/[0.08] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10">
          <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#D4A373]">
            02 // DEEP-SPACE PHOTOGRAPHY ARCHIVE
          </span>
          <h2
            className="mt-2 text-3xl font-semibold tracking-tight text-[#F1F5F9] sm:text-4xl"
            style={{ fontFamily: "var(--font-syne), sans-serif" }}
          >
            JWST, Hubble &amp; Event Horizon Telescope
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[#94A3B8]">
            Curated public-domain observatory exposures with Right Ascension,
            Declination, distance, and spectroscopic redshift metadata.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {deepSpaceGallery.map((photo) => (
            <article
              key={photo.id}
              className="glass-panel group flex flex-col overflow-hidden rounded-2xl transition-colors hover:border-[#D4A373]/40"
            >
              <div className="relative h-64 w-full overflow-hidden border-b border-white/[0.08] bg-[#04060C]">
                <GalleryImage
                  photo={photo}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#020308]/80 via-transparent to-transparent" />

                <span className="absolute left-3.5 top-3.5 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#020308]/80 px-2.5 py-1 font-mono text-[10px] text-[#F1F5F9] backdrop-blur-md">
                  <Telescope className="h-3 w-3 text-[#D4A373]" />
                  {photo.instrument}
                </span>

                <button
                  type="button"
                  onClick={() => setActivePhoto(photo)}
                  aria-label={`Inspect ${photo.title}`}
                  className="absolute right-3.5 top-3.5 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-[#020308]/80 text-[#F1F5F9] backdrop-blur-md transition-colors hover:border-[#D4A373] hover:text-[#D4A373] cursor-pointer"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <h3
                    className="text-2xl font-medium italic text-[#F1F5F9]"
                    style={{ fontFamily: "var(--font-cormorant), serif" }}
                  >
                    {photo.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#94A3B8]">
                    {photo.caption}
                  </p>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-2 rounded-xl border border-white/[0.08] bg-[#04060C]/90 p-3 font-mono text-[10px] sm:grid-cols-4">
                  <div>
                    <span className="block text-[#94A3B8]">RA</span>
                    <span className="text-[#F1F5F9]">{photo.ra}</span>
                  </div>
                  <div>
                    <span className="block text-[#94A3B8]">DEC</span>
                    <span className="text-[#F1F5F9]">{photo.dec}</span>
                  </div>
                  <div>
                    <span className="block text-[#94A3B8]">DIST</span>
                    <span className="text-[#D4A373]">{photo.distance}</span>
                  </div>
                  <div>
                    <span className="block text-[#94A3B8]">REDSHIFT</span>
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
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#020308]/90 p-4 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-panel-strong relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl"
            >
              <button
                type="button"
                onClick={() => setActivePhoto(null)}
                aria-label="Close lightbox"
                className="absolute right-4 top-4 z-10 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-[#020308]/85 text-[#F1F5F9] hover:border-[#D4A373] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>

              <GalleryImage
                photo={activePhoto}
                className="max-h-[64vh] w-full bg-[#020308] object-contain"
              />

              <div className="border-t border-white/[0.08] p-6">
                <div className="font-mono text-[10px] uppercase tracking-widest text-[#D4A373]">
                  {activePhoto.instrument} · {activePhoto.credit}
                </div>
                <h3
                  className="mt-1 text-3xl italic text-[#F1F5F9]"
                  style={{ fontFamily: "var(--font-cormorant), serif" }}
                >
                  {activePhoto.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">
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
