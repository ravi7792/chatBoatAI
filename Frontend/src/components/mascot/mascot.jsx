export default function Mascot() {
  return (
    <svg className="mascot" viewBox="0 0 180 180" role="img" aria-label="AI assistant mascot">
      <defs>
        <linearGradient id="body" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7c83ff" />
          <stop offset="1" stopColor="#3544a8" />
        </linearGradient>
      </defs>
      <ellipse cx="90" cy="158" rx="46" ry="8" fill="#6e74a8" opacity=".18" />
      <path d="M73 120 C54 130 42 149 52 161 C64 174 83 156 88 137Z" fill="url(#body)" />
      <path d="M108 120 C128 127 140 147 130 160 C117 171 99 155 94 137Z" fill="url(#body)" />
      <ellipse cx="91" cy="105" rx="38" ry="50" fill="url(#body)" />
      <path d="M55 91 C45 73 47 51 55 35 C67 51 75 60 85 68Z" fill="#5867e8" />
      <path d="M127 91 C137 73 135 51 127 35 C115 51 107 60 97 68Z" fill="#5867e8" />
      <path d="M58 76 C65 43 88 28 91 27 C94 28 117 43 124 76 C116 58 107 52 91 52 C75 52 66 58 58 76Z" fill="#6370ff" />
      <ellipse cx="91" cy="93" rx="34" ry="28" fill="#e8f1ff" />
      <ellipse cx="78" cy="88" rx="10" ry="13" fill="#11162e" />
      <ellipse cx="104" cy="88" rx="10" ry="13" fill="#11162e" />
      <circle cx="75" cy="84" r="3" fill="#fff" />
      <circle cx="101" cy="84" r="3" fill="#fff" />
      <path d="M82 108 Q91 114 100 108" fill="none" stroke="#252d70" strokeWidth="3" strokeLinecap="round" />
      <path d="M66 126 Q91 143 116 126 L109 153 Q91 164 73 153Z" fill="#5c66d8" />
      <circle cx="91" cy="153" r="5" fill="#35d5df" />
      <path d="M91 153 C91 174 107 174 111 164" fill="none" stroke="#4653c6" strokeWidth="7" strokeLinecap="round" />
    </svg>
  );
}
