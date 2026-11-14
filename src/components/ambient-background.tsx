import { GradientBackground } from '@/components/animate-ui/backgrounds/gradient';

/**
 * Fixed, non-interactive ambient field behind the whole app:
 * a cool paper-gray base with a slow royal-blue / teal / amber light
 * drift and a barely-there grain. Kept restrained so the white cards
 * and clean Bosun-style surfaces stay crisp; content sits above it.
 */
export function AmbientBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <GradientBackground className="bg-gradient-to-tr from-paper-100 via-brand-50 to-paper-200 opacity-70" />

      {/* drifting soft light — genuinely different hues, low chroma on light */}
      <div
        className="animate-aurora absolute -top-1/4 -left-1/4 h-[70vh] w-[70vh] rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(circle, color-mix(in srgb, var(--color-brand-300) 20%, transparent), transparent 70%)',
        }}
      />
      <div
        className="animate-aurora absolute top-1/3 -right-1/4 h-[60vh] w-[60vh] rounded-full blur-3xl"
        style={{
          animationDelay: '-8s',
          background:
            'radial-gradient(circle, color-mix(in srgb, var(--color-subj-international) 13%, transparent), transparent 70%)',
        }}
      />
      <div
        className="animate-aurora absolute -bottom-1/4 left-1/4 h-[55vh] w-[55vh] rounded-full blur-3xl"
        style={{
          animationDelay: '-14s',
          background:
            'radial-gradient(circle, color-mix(in srgb, var(--color-gold-400) 13%, transparent), transparent 70%)',
        }}
      />

      {/* settle the edges back toward the page background for readability */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(120% 90% at 50% 0%, transparent 45%, color-mix(in srgb, var(--background) 72%, transparent) 100%)',
        }}
      />
      <div className="grain absolute inset-0" />
    </div>
  );
}
