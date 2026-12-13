import { useState } from 'react';

const CATEGORY_ACCENTS = {
  Music: {
    bg: 'from-[#18181F] via-[#202027] to-[#2A1812]',
    badge: 'bg-[#FF6B00]/15 text-[#FF8A35] border-[#FF6B00]/30',
    icon: (
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M9 18V5l12-2v13" />
        <circle cx="6" cy="18" r="3" />
        <circle cx="18" cy="16" r="3" />
      </svg>
    ),
  },
  Technology: {
    bg: 'from-[#18181F] via-[#1C1E29] to-[#22202B]',
    badge: 'bg-[#FF6B00]/15 text-[#FF8A35] border-[#FF6B00]/30',
    icon: (
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="4" y="4" width="16" height="16" rx="2" />
        <rect x="9" y="9" width="6" height="6" />
        <path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3" />
      </svg>
    ),
  },
  Comedy: {
    bg: 'from-[#18181F] via-[#241E22] to-[#2B1B14]',
    badge: 'bg-[#FF6B00]/15 text-[#FF8A35] border-[#FF6B00]/30',
    icon: (
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
        <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
        <line x1="12" y1="19" x2="12" y2="22" />
      </svg>
    ),
  },
  Business: {
    bg: 'from-[#18181F] via-[#202027] to-[#1A2520]',
    badge: 'bg-[#FF6B00]/15 text-[#FF8A35] border-[#FF6B00]/30',
    icon: (
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="2" y="7" width="20" height="14" rx="2" />
        <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
      </svg>
    ),
  },
};

const DEFAULT_ACCENT = {
  bg: 'from-[#18181F] via-[#202027] to-[#281B14]',
  badge: 'bg-[#FF6B00]/15 text-[#FF8A35] border-[#FF6B00]/30',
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
        className={`relative w-full overflow-hidden bg-[#18181F] ${heightClass}`}
      >
        <img
          src={event.cover_image}
          alt={event.name}
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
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
        <span className="rounded-md border border-[#303038] bg-[#101014]/70 px-2 py-0.5 font-mono text-[11px] tracking-wide text-[#A1A1AA]">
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

      <div className="my-auto flex items-center justify-center py-2 text-[#FF8A35]/85 transition duration-300 group-hover:scale-110">
        {accent.icon}
      </div>

      <div className="flex items-center justify-between gap-2 text-xs text-[#A1A1AA]">
        <span className="truncate font-medium">
          {event?.event_datetime
            ? new Date(event.event_datetime).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              })
            : ''}
        </span>
        <span className="shrink-0 font-semibold text-[#FF6B00]">
          TicketSetu
        </span>
      </div>
    </div>
  );
}
