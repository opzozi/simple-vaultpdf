export function DocumentArt() {
  return (
    <svg viewBox="0 0 200 138" width="184" aria-hidden="true">
      <defs>
        <linearGradient id="sheet" x2="0.35" y2="1">
          <stop stopColor="#fff" /><stop offset="1" stopColor="#eef5ff" />
        </linearGradient>
        <linearGradient id="seal" x2="0.5" y2="1">
          <stop stopColor="#549aff" /><stop offset="1" stopColor="#1756da" />
        </linearGradient>
      </defs>
      <ellipse cx="100" cy="124" rx="68" ry="6" fill="#e2ecfe" />
      <g fill="#82affc">
        <path d="M29 52q0 8 8 8-8 0-8 8 0-8-8-8 8 0 8-8M161 13q0 10 10 10-10 0-10 10 0-10-10-10 10 0 10-10" />
        <circle cx="47" cy="23" r="3" /><circle cx="178" cy="76" r="2.5" />
      </g>
      <rect x="49" y="30" width="70" height="89" rx="9" transform="rotate(-16 84 74)" fill="#dbeaff" stroke="#adccff" />
      <rect x="83" y="25" width="70" height="94" rx="9" transform="rotate(15 118 72)" fill="#a9cbff" stroke="#88b4fa" />
      <path d="M70 121q-10 0-10-10V20q0-10 10-10h43l27 27v74q0 10-10 10Z" fill="url(#sheet)" stroke="#8eb4ee" strokeWidth="2" />
      <path d="M113 10v19q0 8 8 8h19" fill="#d4e6ff" stroke="#8eb4ee" strokeWidth="2" />
      <path d="M76 84h45M76 95h30" stroke="#b3c9e8" strokeWidth="5" strokeLinecap="round" />
      <rect x="51" y="40" width="62" height="32" fill="#ee4858" rx="6" />
      <text x="82" y="63" textAnchor="middle" fill="white" fontSize="19" fontWeight="800">PDF</text>
      <circle cx="140" cy="104" r="23" fill="url(#seal)" stroke="white" strokeWidth="4" />
      <path d="M140 95v18m-9-9h18" stroke="white" strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
}
