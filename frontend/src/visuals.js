const paths = {
  calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M16 3v4M8 3v4M3 10h18m-13 5h2m4 0h2"/>',
  today: '<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M8 12l3 3 5-6"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  film: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 5v14m10-14v14M3 10h4m-4 4h4m10-4h4m-4 4h4"/>',
  mic: '<rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11v1a7 7 0 0 0 14 0v-1m-7 8v3m-3 0h6"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M10 3h4l.7 2.5 2 .9 2.4-1.1 2.1 3.5-1.8 1.8v2.8l1.8 1.8-2.1 3.5-2.4-1.1-2 .9L14 21h-4l-.7-2.5-2-.9-2.4 1.1-2.1-3.5 1.8-1.8v-2.8L2.8 8.8l2.1-3.5 2.4 1.1 2-.9z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  left: '<path d="m15 6-6 6 6 6"/>',
  right: '<path d="m9 6 6 6-6 6"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  sparkle: '<path d="M12 2c1 6 4 9 10 10-6 1-9 4-10 10-1-6-4-9-10-10 6-1 9-4 10-10Z"/>',
  edit: '<path d="m14 6 4 4m-13 5-1 5 5-1L20 8l-4-4L5 15Z"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
  bolt: '<path d="m13 2-9 12h7l-1 8 10-12h-7z"/>',
  smile: '<circle cx="12" cy="12" r="9"/><path d="M8 14c2 3 6 3 8 0m-7-5h.02m6 0h.02"/>',
  note: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9Zm0 0v6h6M8 13h8m-8 4h6"/>',
  shuffle: '<path d="M3 6h3c5 0 7 12 12 12h3m-4-4 4 4-4 4M3 18h3c2 0 4-3 5-6m3-4c1-1 2-2 4-2h3m-4-4 4 4-4 4"/>',
  paw: '<ellipse cx="5" cy="9" rx="2" ry="3" transform="rotate(-25 5 9)"/><ellipse cx="10" cy="5" rx="2" ry="3"/><ellipse cx="15" cy="5" rx="2" ry="3"/><ellipse cx="20" cy="9" rx="2" ry="3" transform="rotate(25 20 9)"/><path d="M7 18c0-3 4-7 6-7s6 4 6 7c0 3-4 2-6 1-2 1-6 2-6-1Z"/>',
  inbox: '<path d="M4 4h16l2 11v4a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1v-4zM2 15h6l2 2h4l2-2h6"/>'
};

export const icon = (name, size = 20) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] ?? ''}</svg>`;

export function catTrail(progress) {
  const x = 70 + Math.min(progress, 1) * 230;
  return `<svg class="cat-art" viewBox="0 0 440 168" aria-hidden="true">
    <defs>
      <pattern id="trail-pattern" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#72847a" opacity=".21"/></pattern>
    </defs>
    <rect x="0" y="0" width="440" height="168" rx="30" fill="url(#trail-pattern)"/>
    <path d="M6 125c55-3 89-11 149-1s126 12 177 1c27-6 53-6 101-3" fill="none" stroke="#718279" stroke-width="2" opacity=".55" stroke-dasharray="3 8" stroke-linecap="round"/>
    <path d="M217 30q2 11 13 13-11 2-13 13-2-11-13-13 11-2 13-13Z" fill="#fffdf3" stroke="#7d6a80" stroke-width="1.4"/>
    <path d="M348 44q1 7 8 8-7 1-8 8-1-7-8-8 7-1 8-8ZM286 79q1 6 7 7-6 1-7 7-1-6-7-7 6-1 7-7Z" fill="#fffdf3" stroke="#7d6a80" stroke-width="1.2"/>
    <circle cx="260" cy="46" r="2" fill="#8a7195"/><circle cx="384" cy="76" r="2.5" fill="#8a7195"/>
    <g transform="translate(357 103)" stroke="#514557" stroke-width="2.2" stroke-linejoin="round">
      <path d="M9 10q5-10 10-3 6-8 14 1 6-5 12 3" fill="#f3c987"/>
      <path d="M3 14h49l-6 17H9Z" fill="#e1aee2"/>
      <ellipse cx="27.5" cy="14" rx="24.5" ry="4.3" fill="#f7daed"/>
      <path d="M28 21c-3-4-8 1 0 6 8-5 3-10 0-6Z" fill="#fff0f8" stroke="none"/>
    </g>
    <g class="trail-kitten" transform="translate(${x} 39)" stroke="#414342" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M21 70C-4 75-15 58-9 44c3-7 11-5 11 1-2 9 3 15 18 14" fill="#f0c990"/>
      <path d="M16 68c1-15 13-24 34-22 16 1 26 10 28 24l-4 15H61l-1-10H40l-8 10H19l4-13Z" fill="#f9d79d"/>
      <path d="M45 46c-2-9 1-17 5-23l-2-19c0-4 4-5 7-2l14 11c6-1 12 0 17 2L98 5c4-3 7 0 6 5l-3 17c5 7 6 15 4 21-4 13-15 19-30 17-17-2-28-8-30-19Z" fill="#ffe1a9"/>
      <path d="m54 9 8 7-8 5Zm44 2-7 7 6 5Z" fill="#e8a8b2" stroke="none"/>
      <path d="m73 14 1 11m6-11 0 9m7-7-1 6M28 51l5 8m5-12 3 8" stroke="#b37c55"/>
      <path d="M59 37q4-5 8 0m20 1q4-5 8 0" fill="none"/>
      <path d="M74 43q3 4 6 0m-3 3v3m0 0q-4 4-7 1m7-1q4 4 7 1" fill="none" stroke-width="1.6"/>
      <path d="M51 46l-10-1m11 5-9 3m55-5 12-1m-13 5 10 4" stroke-width="1.6"/>
      <path d="M49 61q20 13 44 4l-1 7q-25 8-43-5Z" fill="#b9a2d0" stroke-width="1.8"/>
      <circle cx="74" cy="74" r="5" fill="#f5db83" stroke-width="1.8"/>
    </g>
  </svg>`;
}
