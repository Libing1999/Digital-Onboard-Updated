/** Flag of the United Arab Emirates, drawn inline so no image asset is needed. */
export function UaeFlag({ title }: { title?: string }) {
  return (
    <svg
      viewBox="0 0 24 16"
      role={title ? 'img' : 'presentation'}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      {title ? <title>{title}</title> : null}
      <rect x="6" y="0" width="18" height="5.34" fill="#009739" />
      <rect x="6" y="5.34" width="18" height="5.33" fill="#ffffff" />
      <rect x="6" y="10.67" width="18" height="5.33" fill="#000000" />
      <rect x="0" y="0" width="6" height="16" fill="#ce1126" />
    </svg>
  );
}
