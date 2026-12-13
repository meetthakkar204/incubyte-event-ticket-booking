import { useState } from 'react';

const CATEGORY_ACCENTS = {
  Music: {
    bg: 'from-[#10253B] to-[#0B3B49]',
    badge: 'bg-cyan-400/20 text-cyan-200 border-cyan-400/30',
    icon: (
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M9 18V5l12-2v13" />
        <circle cx="6" cy="18" r="3" />
        <circle cx="18" cy="16" r="3" />
      </svg>
    ),
  },
  Technology: {
    bg: 'from-[#0F1E36] to-[#172D4F]',
    badge: 'bg-sky-400/20 text-sky-200 border-sky-400/30',
    icon: (
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="4" y="4" width="16" height="16" rx="2" />
        <rect x="9" y="9" width="6" height="6" />
        <path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3" />
      </svg>
    ),
  },
  Comedy: {
    bg: 'from-[#1D243B] to-[#2B2440]',
    badge: 'bg-amber-400/20 text-amber-200 border-amber-400/30',
    icon: (
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
        <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
        <line x1="12" y1="19" x2="12" y2="22" />
      </svg>
    ),
  },
  Business: {
    bg: 'from-[#14213D] to-[#1B334B]',
    badge: 'bg-emerald-400/20 text-emerald-200 border-emerald-400/30',
    icon: (
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="2" y="7" width="20" height="14" rx="2" />
        <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
      </svg>
    ),
  },
};

const DEFAULT_ACCENT = {
  bg: 'from-[#14213D] to-[#0F2D3A]',
  badge: 'bg-cyan-400/20 text-cyan-200 border-cyan-400/30',
  icon: (
    <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" />
      <path d="M13 5v2M13 17v2M13 11v2" />
    </svg>
  ),
};

export default function EventCover({ event, variant = 'card' }) {
  const [imgFailed, setImgFailed] = useState(false);
  const accent = CATEGORY_ACCENTS[event?.category] || DEFAULT_ACCENT;
  const heightClass =
    variant === 'hero' ? 'h-56 sm:h-72 lg:h-80' : 'h-40 sm:h-44';

  if (event?.cover_image && !imgFailed) {
    return (
      <div
        className={`relative w-full overflow-hidden bg-slate-900 ${heightClass}`}
      >
        <img
          src={event.cover_image}
          alt={event.name}
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      data-testid="event-cover-fallback"
      className={`relative flex w-full flex-col justify-between overflow-hidden bg-gradient-to-br ${accent.bg} p-4 text-white ${heightClass}`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="rounded bg-white/10 px-2 py-0.5 font-mono text-[11px] tracking-wide text-slate-200">
          {event?.event_code}
        </span>
        {event?.category && (
          <span
            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${accent.badge}`}
          >
            {event.category}
          </span>
        )}
      </div>

      <div className="my-auto flex items-center justify-center py-2 text-cyan-300/80">
        {accent.icon}
      </div>

      <div className="flex items-center justify-between gap-2 text-xs text-slate-300">
        <span className="truncate font-medium">
          {event?.event_datetime
            ? new Date(event.event_datetime).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              })
            : ''}
        </span>
        <span className="shrink-0 font-semibold text-cyan-300">
          TicketSetu Live
        </span>
      </div>
    </div>
  );
}
