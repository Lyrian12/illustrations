import s from "./hero.module.css";

/**
 * Hero drawing 01 · Thought: the idea before any precision.
 *
 * A quick pen gesture — one loose S with a small hook, the curve the next three drawings will
 * measure, vectorise and animate. It is drawn, not placed, in the hero's endless 12s cycle
 * (timing in hero.module.css):
 *   1. the pen touches down (a dot)
 *   2. the gesture runs fast and decelerates, overshooting its end (stroke-dashoffset, pathLength=1)
 *   3. a lighter second pass re-traces it slightly off, the way a hand does
 *   4. it holds about 7s, then the ink lifts away from start to end, and the cycle begins again
 * Then the line keeps a faint "boil", the classic hand-drawn tremor: an feTurbulence displacement
 * whose seed steps every 150ms. With reduced motion the filter is off and the drawing is still.
 */
export default function ThoughtSketch() {
  return (
    <svg className={s.drawing} viewBox="0 0 240 240" aria-hidden="true">
      <defs>
        <filter id="thought-boil" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="1" result="noise">
            <animate attributeName="seed" values="1;2;3;4" dur="0.6s" calcMode="discrete" repeatCount="indefinite" />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="2.2" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>

      <g className={s.boil}>
        <circle className={s.touch} cx="44" cy="170" r="2.2" />
        <path
          className={`${s.ink} ${s.pass1}`}
          pathLength={1}
          d="M44 170C60 152 68 120 96 113C126 106 121 147 147 141C173 135 181 97 199 73C202 69 205 66 208 64"
        />
        <path
          className={`${s.ink} ${s.pass2}`}
          pathLength={1}
          d="M49 165C66 149 76 124 101 118C125 112 125 144 149 137C171 131 182 101 196 80"
        />
      </g>
    </svg>
  );
}
