"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ShoppingBag, Sparkles } from "lucide-react";

const slides = [
  {
    id: 1,
    image: "https://raakaat.com/cdn/shop/files/WhatsApp_Image_2026-02-06_at_10.37.23_PM.jpg?v=1776455471",
    name: "Premium Beige Panjabi",
    subtitle: "Elegance woven with tradition",
    label: "BEIGE COLLECTION",
  },
  {
    id: 2,
    image: "https://blucheez.fashion/cdn/shop/files/BMP-166NV-WEB-04.webp?v=1711875029&width=600",
    name: "Royal Navy Blue Panjabi",
    subtitle: "A fresh take on your style",
    label: "ROYAL COLLECTION",
  },
  {
    id: 3,
    image: "https://www.kabbocollectionbd.com/backend/img/products/758525545.jpg",
    name: "Exclusive White Panjabi",
    subtitle: "Pure, serene, exceptional",
    label: "WHITE COLLECTION",
  },
  {
    id: 4,
    image: "https://moments.com.bd/_next/image?q=75&url=https%3A%2F%2Fbackend.moments.com.bd%2Fuploads%2Fall%2FpzyEaj5MpErUvVPA4t35mW0govYvYlysVTul6CTh.jpg&w=1920",
    name: "Mint Blue Panjabi",
    subtitle: "Modern style, redefined",
    label: "PREMIUM COLLECTION",
  },
  {
    id: 5,
    image: "https://deshigreetings.com/public/uploads/all/g6lOsnuB527ZbU4cH4ecuLabPF3eWyLwOCheIyHP.webp",
    name: "Classic Embroidered Panjabi",
    subtitle: "Heritage in every detail",
    label: "CLASSIC COLLECTION",
  },
];

const DURATION = 5000;

const particles = [
  [8, 18, 0], [18, 76, 1.2], [31, 35, 2.4], [44, 88, 0.6], [53, 12, 1.8],
  [64, 68, 3], [75, 25, 0.9], [86, 80, 2.1], [94, 42, 1.5],
];

export default function PanjabiHero() {
  const [current, setCurrent] = useState(0);

  const nextSlide = useCallback(
    () => setCurrent((p) => (p + 1) % slides.length),
    []
  );
  const prevSlide = () =>
    setCurrent((p) => (p - 1 + slides.length) % slides.length);

  useEffect(() => {
    const timer = setTimeout(nextSlide, DURATION);
    return () => clearTimeout(timer);
  }, [current, nextSlide]);

  const slide = slides[current];

  return (
    <section className="relative isolate overflow-hidden bg-[#0e0a08] text-white">
      <style>{`
        @keyframes phReveal {
          from { opacity: 0; transform: translateY(40px); filter: blur(10px); }
          to { opacity: 1; transform: none; filter: blur(0); }
        }
        @keyframes phShine { to { background-position: 200% center; } }
        @keyframes phSpin { to { transform: rotate(360deg); } }
        @keyframes phGlow {
          0%, 100% { opacity: .35; transform: scale(1); }
          50% { opacity: .7; transform: scale(1.18); }
        }
        @keyframes phTwinkle {
          0%, 100% { opacity: .15; transform: translateY(0) scale(.7); }
          50% { opacity: 1; transform: translateY(-22px) scale(1.2); }
        }
        @keyframes phZoom { from { transform: scale(1.18); } to { transform: scale(1); } }
        @keyframes phProgress { from { transform: scaleX(0); } to { transform: scaleX(1); } }
        @keyframes phCard {
          from { opacity: 0; transform: translateY(18px) scale(.94); }
          to { opacity: 1; transform: none; }
        }
        @keyframes phSweep {
          0%, 55% { transform: translateX(-180%) skewX(-20deg); }
          100% { transform: translateX(380%) skewX(-20deg); }
        }
        .ph-reveal { animation: phReveal 1s cubic-bezier(.22,1,.36,1) both; }
        .ph-gold {
          background: linear-gradient(90deg, #c9973f, #fff0b8, #f07a2b, #fff0b8, #c9973f);
          background-size: 200% auto;
          -webkit-background-clip: text; background-clip: text; color: transparent;
          animation: phReveal 1s .4s cubic-bezier(.22,1,.36,1) both, phShine 6s linear infinite;
        }
        .ph-spin { animation: phSpin 40s linear infinite; }
        .ph-spin-rev { animation: phSpin 55s linear infinite reverse; }
        .ph-glow { animation: phGlow 7s ease-in-out infinite; }
        .ph-twinkle { animation: phTwinkle 5s ease-in-out infinite; }
        .ph-zoom { animation: phZoom 6500ms ease-out both; }
        .ph-progress { transform-origin: left; animation: phProgress ${DURATION}ms linear both; }
        .ph-card { animation: phCard .8s cubic-bezier(.22,1,.36,1) both; }
        .ph-sweep { animation: phSweep 4.5s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .ph-reveal, .ph-gold, .ph-spin, .ph-spin-rev, .ph-glow, .ph-twinkle,
          .ph-zoom, .ph-progress, .ph-card, .ph-sweep { animation: none !important; }
        }
      `}</style>

      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="ph-glow absolute -left-32 -top-32 h-[450px] w-[450px] rounded-full bg-orange-600/25 blur-[120px]" />
        <div className="ph-glow absolute -bottom-40 right-0 h-[500px] w-[500px] rounded-full bg-amber-500/20 blur-[130px]" style={{ animationDelay: "3s" }} />
        <div className="absolute inset-0 opacity-[0.07] [background-image:linear-gradient(#d9a84e_1px,transparent_1px),linear-gradient(90deg,#d9a84e_1px,transparent_1px)] [background-size:64px_64px]" />
        {particles.map(([x, y, d], i) => (
          <span key={i} className="ph-twinkle absolute h-1 w-1 rounded-full bg-amber-200 shadow-[0_0_10px_3px_rgba(253,230,138,.6)]" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${d}s` }} />
        ))}
      </div>

      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 lg:min-h-[640px] lg:grid-cols-2 lg:px-10">
        <div className="text-center lg:text-left">
          <div className="ph-reveal inline-flex items-center gap-2 rounded-full border border-amber-300/25 bg-white/5 px-4 py-2 backdrop-blur-md">
            <Sparkles size={14} className="text-amber-300" />
            <span className="text-[10px] font-semibold tracking-[3px] text-amber-200">
              MAHMUD MASUM SHOP · ROYAL COLLECTION
            </span>
          </div>

          <h1 className="mt-7 font-serif text-4xl font-semibold leading-[1.12] sm:text-6xl lg:text-[64px]">
            <span className="ph-reveal block" style={{ animationDelay: ".2s" }}>Crafted for Your</span>
            <span className="ph-gold block pb-2 italic">Timeless Elegance</span>
            <span className="ph-reveal block" style={{ animationDelay: ".6s" }}>Made to Stand Out.</span>
          </h1>

          <p className="ph-reveal mx-auto mt-6 max-w-xl text-sm leading-8 text-stone-300 sm:text-base lg:mx-0" style={{ animationDelay: ".8s" }}>
            Discover a signature Panjabi collection where heritage meets modern
            tailoring. Every design is made to reflect your taste, your
            personality, and your own distinct style.
          </p>

          <div className="ph-reveal mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs font-medium text-amber-100/80 lg:justify-start" style={{ animationDelay: "1s" }}>
            <span>✦ Refined Designs</span>
            <span>✦ Curated Collection</span>
            <span>✦ Signature Style</span>
          </div>

          <div className="ph-reveal mt-9 flex flex-wrap justify-center gap-3 lg:justify-start" style={{ animationDelay: "1.2s" }}>
            <Link href="/products" className="group relative inline-flex h-12 items-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-[#f85606] to-[#c98a24] px-7 text-sm font-bold shadow-[0_10px_40px_-8px_rgba(248,86,6,.7)] transition duration-300 hover:-translate-y-1">
              <span className="ph-sweep pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-white/30 blur-sm" />
              <ShoppingBag size={18} />
              Explore Collection
              <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
            </Link>
            <Link href="/" className="inline-flex h-12 items-center rounded-full border border-amber-200/30 bg-white/5 px-7 text-sm font-semibold backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:border-amber-200 hover:bg-white/10">
              Learn More
            </Link>
          </div>
        </div>

        <div className="relative py-6">
          <div className="ph-spin pointer-events-none absolute inset-0 m-auto h-[340px] w-[340px] rounded-full border border-dashed border-amber-300/30 sm:h-[470px] sm:w-[470px]" />
          <div className="ph-spin-rev pointer-events-none absolute inset-0 m-auto h-[300px] w-[300px] rounded-full border border-orange-500/20 sm:h-[540px] sm:w-[540px]" />

          <div className="relative mx-auto w-[260px] sm:w-[320px] lg:w-[350px]">
            <div className="absolute -inset-[3px] rounded-t-full rounded-b-3xl bg-gradient-to-b from-amber-200 via-amber-600 to-orange-700 shadow-[0_0_80px_-10px_rgba(245,158,11,.65)]" />

            <div className="relative h-[360px] overflow-hidden rounded-t-full rounded-b-3xl bg-stone-900 sm:h-[430px] lg:h-[470px]">
              {slides.map((s, i) => (
                <div key={s.id} className={`absolute inset-0 transition-opacity duration-[1200ms] ease-in-out ${i === current ? "opacity-100" : "opacity-0"}`}>
                  <img src={s.image} alt={s.name} className={`h-full w-full object-cover object-top ${i === current ? "ph-zoom" : ""}`} />
                </div>
              ))}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black/70 to-transparent" />
            </div>

            <div className="absolute left-1/2 top-8 z-20 -translate-x-1/2 rounded-full border border-white/20 bg-black/40 px-3 py-1 text-[11px] font-semibold tracking-widest backdrop-blur-md">
              {String(current + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
            </div>

            <div key={slide.id} aria-live="polite" className="ph-card absolute inset-x-3 bottom-3 z-20 rounded-2xl border border-white/20 bg-black/45 p-4 backdrop-blur-xl">
              <span className="text-[9px] font-bold tracking-[2.5px] text-amber-300">{slide.label}</span>
              <h3 className="mt-1 font-serif text-lg font-semibold">{slide.name}</h3>
              <p className="mt-0.5 text-xs text-stone-300">{slide.subtitle}</p>
            </div>
          </div>

          <div className="relative mt-7 flex items-center justify-center gap-4">
            <button type="button" onClick={prevSlide} aria-label="Previous slide" className="flex h-11 w-11 items-center justify-center rounded-full border border-amber-200/30 bg-white/5 transition hover:scale-110 hover:bg-amber-500 hover:text-black">
              <ArrowLeft size={18} />
            </button>

            <div className="flex items-center">
              {slides.map((s, i) => (
                <button key={s.id} type="button" onClick={() => setCurrent(i)} aria-label={`Slide ${i + 1}`} aria-current={i === current} className="flex h-8 items-center px-1">
                  <span className={`relative block h-1.5 overflow-hidden rounded-full bg-white/15 transition-all duration-500 ${i === current ? "w-10" : "w-3"}`}>
                    {i === current && (
                      <span className="ph-progress absolute inset-0 bg-gradient-to-r from-amber-300 to-orange-500" />
                    )}
                  </span>
                </button>
              ))}
            </div>

            <button type="button" onClick={nextSlide} aria-label="Next slide" className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-orange-600 text-black transition hover:scale-110">
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
