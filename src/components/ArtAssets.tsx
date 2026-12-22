/* Glossy 3D-style SVG brand marks, hero artwork, category icons, and product art
   matching the exact qwikPharma reference design */

export function QwikPharmaCross({ size = 44 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="qpCrossGrad" x1="8" y1="6" x2="54" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#19CF63" />
          <stop offset="100%" stopColor="#049B46" />
        </linearGradient>
      </defs>
      <path
        d="M24 8C24 5.79 25.79 4 28 4H36C38.21 4 40 5.79 40 8V22H54C56.21 22 58 23.79 58 26V34C58 36.21 56.21 38 54 38H40V52C40 54.21 38.21 56 36 56H28C25.79 56 24 54.21 24 52V38H10C7.79 38 6 36.21 6 34V26C6 23.79 7.79 22 10 22H24V8Z"
        fill="url(#qpCrossGrad)"
      />
      {/* Clean white leaf accent cutting across center */}
      <path
        d="M20 40C24 27 36 20 48 19C46 31 38 41 25 43C23 43.3 21.3 42.3 20 40Z"
        fill="#FFFFFF"
        fillOpacity="0.96"
      />
      <path
        d="M23 39C28 33 36 28 44 23"
        stroke="#08B451"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function HeroBagIllustration() {
  return (
    <svg viewBox="0 0 240 200" fill="none" className="qp-hero-art-svg" aria-hidden="true">
      <defs>
        <linearGradient id="bagFront" x1="65" y1="68" x2="175" y2="188" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#E4EEF2" />
        </linearGradient>
        <linearGradient id="bagSide" x1="170" y1="68" x2="195" y2="184" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#DCE7EC" />
          <stop offset="100%" stopColor="#BDCDD4" />
        </linearGradient>
        <linearGradient id="bottleGrad" x1="126" y1="14" x2="168" y2="82" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3B9CFF" />
          <stop offset="100%" stopColor="#0066CC" />
        </linearGradient>
        <linearGradient id="leafGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3BE06E" />
          <stop offset="100%" stopColor="#08A64B" />
        </linearGradient>
        <filter id="softDrop" x="40" y="10" width="180" height="190" filterUnits="userSpaceOnUse">
          <feDropShadow dx="0" dy="10" stdDeviation="8" floodColor="#063B3A" floodOpacity="0.16" />
        </filter>
      </defs>

      {/* Soft ground shadow */}
      <ellipse cx="122" cy="184" rx="76" ry="9" fill="#063B3A" fillOpacity="0.14" />

      {/* Back green leaves peeking out left & right */}
      <g>
        <path d="M74 166C44 152 34 128 38 110C58 118 72 138 74 166Z" fill="url(#leafGrad)" />
        <path d="M72 152C44 148 26 138 22 126C44 122 64 134 72 152Z" fill="#2AD663" />
        <path d="M74 138C56 122 50 100 54 84C72 94 78 116 74 138Z" fill="#17C154" />
        <path d="M170 162C196 148 206 126 202 108C184 116 172 136 170 162Z" fill="url(#leafGrad)" />
        <path d="M170 140C186 122 194 100 188 86C172 96 168 116 170 140Z" fill="#2AD663" />
      </g>

      <g filter="url(#softDrop)">
        {/* Medicine blister strip sticking out top-left */}
        <g transform="rotate(-14 96 58)">
          <rect x="64" y="14" width="60" height="72" rx="9" fill="#F1F5F8" stroke="#CBD8E0" strokeWidth="2" />
          {[0, 1].map((col) =>
            [0, 1, 2].map((row) => (
              <g key={`${col}-${row}`}>
                <circle cx={81 + col * 24} cy={29 + row * 21} r="8" fill="#DDE6EC" stroke="#B6C6D0" strokeWidth="1.2" />
                <circle cx={79 + col * 24} cy={27 + row * 21} r="3" fill="#FFFFFF" fillOpacity="0.8" />
              </g>
            ))
          )}
        </g>

        {/* Blue medicine bottle sticking out top-right */}
        <g>
          <rect x="131" y="10" width="32" height="14" rx="4" fill="#FFFFFF" stroke="#CFDCE3" strokeWidth="1.5" />
          <path d="M126 30C126 25 130 22 135 22H159C164 22 168 25 168 30V78H126V30Z" fill="url(#bottleGrad)" />
          <rect x="133" y="29" width="7" height="44" rx="3.5" fill="#FFFFFF" fillOpacity="0.28" />
        </g>

        {/* White paper bag side face */}
        <path d="M168 72L186 78L178 180L164 184L168 72Z" fill="url(#bagSide)" />

        {/* White paper bag front face */}
        <path d="M72 72H168L164 184H76L72 72Z" fill="url(#bagFront)" stroke="#DAE5EA" strokeWidth="1.2" />

        {/* Green cross + leaf emblem on bag */}
        <g transform="translate(101, 90) scale(0.62)">
          <path
            d="M24 8C24 5.79 25.79 4 28 4H36C38.21 4 40 5.79 40 8V22H54C56.21 22 58 23.79 58 26V34C58 36.21 56.21 38 54 38H40V52C40 54.21 38.21 56 36 56H28C25.79 56 24 54.21 24 52V38H10C7.79 38 6 36.21 6 34V26C6 23.79 7.79 22 10 22H24V8Z"
            fill="#08B451"
          />
          <path d="M20 40C24 27 36 20 48 19C46 31 38 41 25 43C23 43.3 21.3 42.3 20 40Z" fill="#FFFFFF" />
        </g>

        {/* qwikPharma wordmark on bag */}
        <text
          x="120"
          y="153"
          textAnchor="middle"
          fontFamily="Plus Jakarta Sans, sans-serif"
          fontSize="14.5"
          fontWeight="800"
        >
          <tspan fill="#063B3A">qwik</tspan>
          <tspan fill="#08B451">Pharma</tspan>
        </text>
      </g>
    </svg>
  );
}

export function RxClipboardArt() {
  return (
    <svg width="64" height="60" viewBox="0 0 64 60" fill="none" aria-hidden="true">
      <g transform="rotate(-8 28 30)">
        <rect x="10" y="9" width="38" height="46" rx="7" fill="#A5D8F3" />
        <rect x="14" y="13" width="30" height="38" rx="4" fill="#FFFFFF" />
        <rect x="21" y="5" width="16" height="8" rx="3" fill="#0880C8" />
        <text x="19" y="30" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="13" fontWeight="800" fill="#1876C8">
          Rx
        </text>
        <rect x="19" y="35" width="18" height="2.8" rx="1.4" fill="#C7DFEE" />
        <rect x="19" y="41" width="14" height="2.8" rx="1.4" fill="#C7DFEE" />
      </g>
      <circle cx="48" cy="40" r="12" fill="#046C4E" />
      <rect x="42" y="35" width="12" height="9" rx="2" stroke="#FFFFFF" strokeWidth="1.8" />
      <circle cx="48" cy="39.5" r="2.2" fill="#FFFFFF" />
      <rect x="45" y="33" width="6" height="2.2" rx="1" fill="#FFFFFF" />
    </svg>
  );
}

export function StripPhotoArt() {
  return (
    <svg width="78" height="60" viewBox="0 0 78 60" fill="none" aria-hidden="true">
      <g transform="rotate(-8 35 28)">
        <rect x="6" y="12" width="58" height="34" rx="6" fill="#C6E0F5" stroke="#9AC4E8" strokeWidth="1.6" />
        {[0, 1, 2].map((col) =>
          [0, 1].map((row) => (
            <circle
              key={`${col}-${row}`}
              cx={19 + col * 16}
              cy={22 + row * 14}
              r="5.5"
              fill="#F5FAFE"
              stroke="#A3C6E2"
              strokeWidth="1.2"
            />
          ))
        )}
      </g>
      <circle cx="58" cy="40" r="12" fill="#046C4E" />
      <rect x="52" y="35" width="12" height="9" rx="2" stroke="#FFFFFF" strokeWidth="1.8" />
      <circle cx="58" cy="39.5" r="2.2" fill="#FFFFFF" />
      <rect x="55" y="33" width="6" height="2.2" rx="1" fill="#FFFFFF" />
    </svg>
  );
}

export function CategoryIcon({ kind }: { kind: 'medicines' | 'wellness' | 'baby' | 'personal' | 'essentials' }) {
  if (kind === 'medicines') {
    return (
      <svg width="40" height="40" viewBox="0 0 44 44" fill="none">
        <g transform="rotate(-42 22 22)">
          <rect x="7" y="14" width="30" height="16" rx="8" fill="#1FA2FF" />
          <path d="M22 14H29C33.4 14 37 17.6 37 22C37 26.4 33.4 30 29 30H22V14Z" fill="#0B74DA" />
          <rect x="11" y="17" width="12" height="3.2" rx="1.6" fill="#FFFFFF" fillOpacity="0.65" />
        </g>
      </svg>
    );
  }
  if (kind === 'wellness') {
    return (
      <svg width="40" height="40" viewBox="0 0 44 44" fill="none">
        <path
          d="M22 36C22 36 7 27.2 7 16.5C7 11.8 10.6 8 15.2 8C18.1 8 20.6 9.5 22 11.8C23.4 9.5 25.9 8 28.8 8C33.4 8 37 11.8 37 16.5C37 27.2 22 36 22 36Z"
          fill="#0AB352"
        />
        <path d="M12 22H17L19.5 16L23 27L26 20L28 22H32" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (kind === 'baby') {
    return (
      <svg width="40" height="40" viewBox="0 0 44 44" fill="none">
        <circle cx="22" cy="23" r="13" fill="#FFD3B0" />
        <circle cx="9.5" cy="23" r="3" fill="#FFD3B0" />
        <circle cx="34.5" cy="23" r="3" fill="#FFD3B0" />
        <path d="M22 10C18 10 17 14 20 15C22 15.7 25 14 24 11" stroke="#A6653B" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="17.5" cy="22" r="2" fill="#2B1D14" />
        <circle cx="26.5" cy="22" r="2" fill="#2B1D14" />
        <circle cx="14.5" cy="26" r="2.2" fill="#FFA494" fillOpacity="0.6" />
        <circle cx="29.5" cy="26" r="2.2" fill="#FFA494" fillOpacity="0.6" />
        <path d="M18 28C19.5 30 24.5 30 26 28" stroke="#A6553E" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === 'personal') {
    return (
      <svg width="40" height="40" viewBox="0 0 44 44" fill="none">
        <rect x="19" y="6" width="6" height="6" rx="2" fill="#0B74DA" />
        <path d="M15 8H28C29.5 8 30.5 9 30.5 10.5" stroke="#0B74DA" strokeWidth="2.6" strokeLinecap="round" />
        <rect x="13" y="13" width="18" height="24" rx="6" fill="#59B5F8" />
        <rect x="16" y="20" width="12" height="10" rx="2.5" fill="#E6F4FE" />
        <rect x="15" y="16" width="3.5" height="18" rx="1.75" fill="#FFFFFF" fillOpacity="0.45" />
      </svg>
    );
  }
  return (
    <svg width="40" height="40" viewBox="0 0 44 44" fill="none">
      <path d="M10 26C10 26 12 36 22 36C32 36 34 26 34 26H10Z" fill="#098A43" />
      <path d="M22 25C13 24 9 17 11 10C18 11 22 17 22 25Z" fill="#2DD865" />
      <path d="M22 25C31 24 35 17 33 10C26 11 22 17 22 25Z" fill="#13B552" />
      <path d="M22 26V13" stroke="#087C3B" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function ProductArt({ art }: { art: 'ors' | 'firstaid' | 'vitamins' | 'cream' | 'thermometer' | 'baby' }) {
  if (art === 'ors') {
    return (
      <svg width="86" height="86" viewBox="0 0 92 92" fill="none">
        <g transform="rotate(-6 46 46)">
          <rect x="15" y="12" width="62" height="68" rx="7" fill="#B5E2FA" stroke="#7CC8F2" strokeWidth="2" />
          <rect x="20" y="18" width="52" height="56" rx="4" fill="#E4F5FE" />
          <rect x="15" y="12" width="62" height="8" rx="3" fill="#89D0F5" />
          <rect x="15" y="72" width="62" height="8" rx="3" fill="#89D0F5" />
          <text x="46" y="45" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="18" fontWeight="800" fill="#0C6FB5">
            ORS
          </text>
          <text x="46" y="57" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="7" fontWeight="700" fill="#1F88CE">
            Electrolyte Drink
          </text>
        </g>
      </svg>
    );
  }
  if (art === 'firstaid') {
    return (
      <svg width="86" height="86" viewBox="0 0 92 92" fill="none">
        <path d="M35 24V19C35 16.5 37 14.5 39.5 14.5H52.5C55 14.5 57 16.5 57 19V24" stroke="#B71C1C" strokeWidth="4" />
        <rect x="14" y="24" width="64" height="52" rx="10" fill="#F22929" />
        <rect x="14" y="24" width="22" height="52" rx="10" fill="#FF4747" fillOpacity="0.45" />
        <path d="M46 37V63M33 50H59" stroke="#FFFFFF" strokeWidth="8" strokeLinecap="round" />
      </svg>
    );
  }
  if (art === 'cream') {
    return (
      <svg width="86" height="86" viewBox="0 0 92 92" fill="none">
        <rect x="28" y="14" width="36" height="54" rx="10" fill="#FCE7F3" stroke="#F472B6" strokeWidth="2" />
        <rect x="34" y="68" width="24" height="12" rx="3" fill="#DB2777" />
        <circle cx="46" cy="40" r="10" fill="#FFFFFF" />
        <path d="M42 40L45 43L51 37" stroke="#DB2777" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg width="86" height="86" viewBox="0 0 92 92" fill="none">
      <rect x="26" y="20" width="40" height="56" rx="9" fill="#08B451" />
      <rect x="31" y="12" width="30" height="10" rx="3" fill="#FFFFFF" stroke="#BFE8CE" strokeWidth="2" />
      <rect x="32" y="34" width="28" height="26" rx="5" fill="#FFFFFF" />
      <path d="M46 41V53M40 47H52" stroke="#08B451" strokeWidth="3.2" strokeLinecap="round" />
    </svg>
  );
}
