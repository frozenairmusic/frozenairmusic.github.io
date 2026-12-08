'use client';

import CookieConsent from '@/components/CookieConsent.component';
import { useTitleIntroScroll } from '@/hooks/useTitleIntroScroll';
import { type CSSProperties, useEffect, useRef } from 'react';

// order: when the letter starts to decay, drift: sideways travel in px,
// bounce: scroll offset of the up and down movement (only some letters have it)
const logoWords = [
  [
    { char: 'F', order: 2, drift: -14 },
    { char: 'r', order: 6, drift: 20, bounce: 0, color: 'logo__secondary-color' },
    { char: 'o', order: 0, drift: -22 },
    { char: 'z', order: 4, drift: 12 },
    { char: 'e', order: 8, drift: -8 },
    { char: 'n', order: 5, drift: 18 },
  ],
  [
    { char: 'A', order: 1, drift: -18, bounce: 50, color: 'logo__primary-color' },
    { char: 'i', order: 7, drift: 10, bounce: 50, color: 'logo__primary-color' },
    { char: 'r', order: 3, drift: 24, bounce: 100, color: 'logo__secondary-color' },
  ],
];

const sentences = [
  'A synthesis of absolute zero.',
  'Frozen Air explores the tension between organic decay and crystalline digital structures.',
  'Every sound is a captured moment of stillness, processed through the lens of modern electronic technology.',
];

// Fractions of the pinned scroll distance of the title section
const DECAY_START = 0.08;
const DECAY_STAGGER = 0.06;
const DECAY_LENGTH = 0.3;
// Starts when the last letter has decayed: the title quickly snaps back
const RETURN_START = 0.86;
const RETURN_LENGTH = 0.05;

const clamp = (value: number) => Math.max(0, Math.min(1, value));

const getLetterTransform = (scrollY: number, offset: number) => {
  const movement = Math.sin((scrollY + offset) * 0.01) * 3;

  return `translateY(${movement}px)`;
};

export default function Home() {
  const pageRef = useRef<HTMLDivElement>(null);

  useTitleIntroScroll();

  // Styles are written to the elements directly, so scrolling does not re-render the page
  useEffect(() => {
    const page = pageRef.current;

    if (!page) {
      return;
    }

    const letters = page.querySelectorAll<HTMLElement>('[data-order]');
    const bouncing = page.querySelectorAll<HTMLElement>('[data-bounce]');
    const subtitle = page.querySelector<HTMLElement>('[data-subtitle]');
    const lines = page.querySelectorAll<HTMLElement>('[data-sentence]');
    let frame = 0;

    const update = () => {
      frame = 0;

      const { scrollY, innerHeight } = window;
      // The title section is 3 screens high, so it stays pinned for 2 screens
      const titleProgress = clamp(scrollY / (innerHeight * 2));
      const titleReturn = clamp((titleProgress - RETURN_START) / RETURN_LENGTH);

      letters.forEach((letter) => {
        const start = DECAY_START + Number(letter.dataset.order) * DECAY_STAGGER;
        const decay = clamp((titleProgress - start) / DECAY_LENGTH) * (1 - titleReturn);

        letter.style.setProperty('--decay', String(decay));
      });

      bouncing.forEach((letter) => {
        letter.style.transform = getLetterTransform(scrollY, Number(letter.dataset.bounce));
      });

      if (subtitle) {
        // Fades out near the end of the decay and returns with the title
        subtitle.style.opacity = String(1 - clamp((titleProgress - 0.65) / 0.2) * (1 - titleReturn));
      }

      lines.forEach((line, index) => {
        const triggerPoint = innerHeight * 2.5 + index * 450;
        const progress = clamp((scrollY - triggerPoint) / 400);

        line.style.filter = `blur(${10 - progress * 10}px)`;
        line.style.opacity = String(0.1 + progress * 0.9);
      });
    };

    const requestUpdate = () => {
      if (!frame) {
        frame = requestAnimationFrame(update);
      }
    };

    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
    // Picks up a scroll position restored on reload
    requestUpdate();

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', requestUpdate);
      window.removeEventListener('resize', requestUpdate);
    };
  }, []);

  const handleConsent = (accepted: boolean) => {
    if (typeof window !== 'undefined' && window.handleConsentUpdate) {
      window.handleConsentUpdate(accepted);
    }
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'MusicGroup',
            name: 'Frozen Air',
            description: 'Electronic music project exploring the tension between organic decay and crystalline digital structures',
            genre: ['Electronic', 'Ambient', 'Experimental'],
            url: 'https://frozenairmusic.com',
            sameAs: [],
          }),
        }}
      />

      <div className="noise"></div>

      <CookieConsent onConsent={handleConsent} />

      <div ref={pageRef} className="-mt-14 md:-mt-16">
        <section className="scroll-container">
          <div className="sticky-wrapper">
            <div className="text-center px-4">
              <h1 className="logo text-4xl md:text-6xl font-normal mb-8">
                <span className="sr-only">Frozen Air</span>
                <span aria-hidden="true">
                  {logoWords.map((word, wordIndex) => (
                    <span key={wordIndex}>
                      {wordIndex > 0 && ' '}
                      <span className="inline-block whitespace-nowrap">
                        {word.map(({ char, order, drift, bounce, color }, letterIndex) => (
                          <span
                            key={letterIndex}
                            className="logo__letter"
                            data-order={order}
                            style={{ '--decay': 0, '--drift': `${drift}px` } as CSSProperties}
                          >
                            <span
                              className="inline-block transition-transform duration-100"
                              data-bounce={bounce}
                              style={bounce === undefined ? undefined : { transform: getLetterTransform(0, bounce) }}
                            >
                              <span className={`logo__glyph ${color ?? ''}`}>{char}</span>
                            </span>
                          </span>
                        ))}
                      </span>
                    </span>
                  ))}
                </span>
              </h1>
              <p data-subtitle className="text-xs uppercase tracking-[0.2rem] md:tracking-[0.5rem] text-zinc-500">
                Electronic Audio Project
              </p>
            </div>
          </div>
        </section>

        <section className="scroll-container">
          <div className="sticky-wrapper">
            <div className="max-w-2xl px-8 text-center space-y-6">
              {sentences.map((sentence) => (
                <div
                  key={sentence}
                  data-sentence
                  className="text-xl md:text-2xl leading-relaxed text-zinc-300"
                  style={{ filter: 'blur(10px)', opacity: 0.1, transition: 'filter 0.4s ease-out, opacity 0.4s ease-out' }}
                >
                  {sentence}
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
