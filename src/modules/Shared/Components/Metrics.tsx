import React from 'react';
import humanizeDuration from 'humanize-duration';

const icons = {
  streams: 'M3 9v6m4-10v14m5-17v20m5-16v12m4-9v6',
  traffic: 'M7 3v18m-4-4 4 4 4-4m6 4V3m-4 4 4-4 4 4',
  duration: 'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18M12 7v5l4 2',
  connections: 'M9 12h6M10 8H7a4 4 0 1 0 0 8h3m4-8h3a4 4 0 1 1 0 8h-3',
  viewers: 'M2 12Q12 -3 22 12Q12 27 2 12ZM12 9a3 3 0 1 0 0 6 3 3 0 1 0 0-6',
  network:
    'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18M3 12h18M12 3q-8 9 0 18 8-9 0-18Z',
  city: 'M3 21V7h8v14m0-11h9v11M1 21h22M6 11h2m-2 5h2m6 0h3',
  pin:
    'M12 22S4 14 4 10a8 8 0 1 1 16 0c0 4-8 12-8 12ZM12 7a3 3 0 1 0 0 6 3 3 0 1 0 0-6',
  server: 'M3 4h18v6H3zM3 14h18v6H3zM7 7h1m-1 10h1',
};

export function Icon({ name }: { name: keyof typeof icons }) {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={icons[name]} />
    </svg>
  );
}

export function Metric({
  icon,
  label,
  value,
}: {
  icon: keyof typeof icons;
  label: string;
  value: string | number;
}) {
  return (
    <div>
      <span>
        <Icon name={icon} />
        {label}
      </span>
      {value ?? '—'}
    </div>
  );
}

export function duration(seconds: number, largest = 2) {
  return humanizeDuration(seconds * 1000, {
    round: true,
    largest,
    language: 'shortEn',
    spacer: '',
    delimiter: ' ',
    languages: {
      shortEn: {
        y: 'y',
        mo: 'mo',
        w: 'w',
        d: 'd',
        h: 'h',
        m: 'm',
        s: 's',
        ms: 'ms',
      },
    },
  });
}
