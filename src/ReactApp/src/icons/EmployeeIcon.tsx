// Two people. Stroke uses currentColor, so the icon follows the surrounding text colour.
export default function EmployeeIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle cx="9" cy="8" r="3" />
      <path d="M3 20c0-3 2.7-5 6-5s6 2 6 5" />
      <circle cx="17" cy="9" r="2.5" />
      <path d="M16 14.5c2.5 0 5 1.5 5 4.5" />
    </svg>
  );
}
