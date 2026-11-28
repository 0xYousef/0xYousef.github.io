/** Main site navigation, used by the bottom dock. `icon` is SVG path data on a 24x24 grid. */
export const NAV_LINKS = [
  { path: '/', label: 'Home', icon: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z' },
  { path: '/about-me', label: 'About', icon: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-7 9a7 7 0 0 1 14 0' },
  { path: '/services', label: 'Services', icon: 'M4 7h16v12H4zM9 7V5h6v2M4 12h16' },
  { path: '/blogs', label: 'Blog', icon: 'M5 4h10l4 4v12H5zM14 4v5h5M8 13h8M8 17h5' },
  { path: '/contact-me', label: 'Contact', icon: 'M3 6h18v12H3zm0 0 9 7 9-7' },
] as const;
