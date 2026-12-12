
export function createMascot(): HTMLButtonElement {
  const mascot = document.createElement("button");

  mascot.className = "hb-mascot hb-greeting";
  mascot.type = "button";
  mascot.setAttribute("aria-label", "Open HydroBuddy hydration tracker");
  mascot.setAttribute("aria-expanded", "false");

  mascot.innerHTML = `
    <svg viewBox="0 0 140 150" role="img" aria-hidden="true">
      <defs>
        <linearGradient id="hb-water" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#B5F0FF"/>
          <stop offset="40%" stop-color="#53C9F1"/>
          <stop offset="100%" stop-color="#087BB8"/>
        </linearGradient>

        <linearGradient id="hb-arm" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#76DFFF"/>
          <stop offset="100%" stop-color="#168FC5"/>
        </linearGradient>

        <filter id="hb-glow">
          <feGaussianBlur stdDeviation="3"/>
        </filter>
      </defs>

      <!-- Ground shadow -->
      <ellipse cx="70" cy="140" rx="29" ry="5"
        fill="#62B6D5" opacity=".2" filter="url(#hb-glow)"/>

      <!-- Arms behind body -->
      <g class="hb-arms">
        <path class="hb-arm hb-arm-left"
          d="M35 87 Q17 83 13 101"
          fill="none" stroke="url(#hb-arm)"
          stroke-width="9" stroke-linecap="round"/>

        <path class="hb-arm hb-arm-right"
          d="M105 87 Q123 83 127 101"
          fill="none" stroke="url(#hb-arm)"
          stroke-width="9" stroke-linecap="round"/>

        <circle class="hb-hand hb-hand-left"
          cx="13" cy="101" r="6" fill="#36BCEB"/>

        <circle class="hb-hand hb-hand-right"
          cx="127" cy="101" r="6" fill="#36BCEB"/>
      </g>

      <!-- Main droplet -->
      <path
        d="M70 5 C57 30 25 65 25 96
        C25 122 45 137 70 137
        C95 137 115 122 115 96
        C115 65 83 30 70 5Z"
        fill="url(#hb-water)"
        stroke="#168FC5"
        stroke-width="2"
      />

      <!-- Glossy highlight -->
      <ellipse cx="49" cy="53" rx="10" ry="21"
        fill="white" opacity=".38"
        transform="rotate(-35 49 53)"/>

      <ellipse cx="91" cy="42" rx="4" ry="9"
        fill="white" opacity=".25"/>

      <!-- Eyes -->
      <g class="hb-eyes">
        <g class="hb-eye-left">
          <ellipse cx="54" cy="91" rx="6" ry="8" fill="#123D61"/>
          <circle cx="56" cy="88" r="2" fill="white"/>
        </g>

        <g class="hb-eye-right">
          <ellipse cx="86" cy="91" rx="6" ry="8" fill="#123D61"/>
          <circle cx="88" cy="88" r="2" fill="white"/>
        </g>
      </g>

      <!-- Smile -->
      <path d="M59 108 Q70 119 81 108"
        fill="none"
        stroke="#123D61"
        stroke-width="3"
        stroke-linecap="round"/>

      <!-- Blush -->
      <ellipse cx="39" cy="105" rx="8" ry="5"
        fill="#FF9DAF" opacity=".65"/>

      <ellipse cx="101" cy="105" rx="8" ry="5"
        fill="#FF9DAF" opacity=".65"/>

      <!-- Feet -->
      <ellipse cx="56" cy="135" rx="8" ry="4"
        fill="#168FC5"/>

      <ellipse cx="84" cy="135" rx="8" ry="4"
        fill="#168FC5"/>
    </svg>
  `;

  return mascot;
}
