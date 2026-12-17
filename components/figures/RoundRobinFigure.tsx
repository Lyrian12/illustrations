import Figure from "./Figure";
import Grid from "./Grid";
import s from "./figure.module.css";
import type { Lang } from "@/lib/i18n";
import { measure, mod, round, type Pt, type Seg } from "@/lib/geometry";

/*
 * Lesson 07 — Round robin. Inspired by Sam Rose's "Load Balancing" (samwho.dev/load-balancing).
 *
 *   1  layout: lane, balancer, three servers     5  six requests, round robin (i % 3)
 *   2  routes: S-curves to each server           6  servers pulse when a request lands
 *   3  one request moving (animateMotion)        7  still frame, halos (final)
 *   4  same speed on every route
 */
export const ROUND_ROBIN_STEPS = 7;

const VIEW = { x: 0, y: 6, width: 480, height: 148 };
const T = 6; // loop length in seconds: one request per second, six requests
const SPEED = 80; // viewBox units per second — shared by every request
const IN: Pt = { x: 24, y: 80 };
const BAL = { x: 96, y: 68, w: 48, h: 24 };
const EXIT: Pt = { x: BAL.x + BAL.w, y: 80 };
const SERVER = { x: 360, w: 96, h: 24 };
const SERVERS = [
  { name: "server A", y: 40 },
  { name: "server B", y: 80 },
  { name: "server C", y: 120 },
];
const FADE = 0.4; // seconds of fade at each end of a trip

/** One route: straight into the balancer, then an S-curve to the server's left edge. */
function route(y: number) {
  const mid = (EXIT.x + SERVER.x) / 2; // 252: both control points sit halfway across
  const end = { x: SERVER.x, y };
  const segs: Seg[] = [
    { type: "L", to: EXIT },
    { type: "C", c1: { x: mid, y: EXIT.y }, c2: { x: mid, y }, to: end },
  ];
  const { length, at } = measure(IN, segs);
  return {
    d: `M${IN.x} ${IN.y}H${EXIT.x}C${mid} ${EXIT.y} ${mid} ${y} ${end.x} ${end.y}`,
    curve: `M${EXIT.x} ${EXIT.y}C${mid} ${EXIT.y} ${mid} ${y} ${end.x} ${end.y}`,
    controls: [{ x: mid, y: EXIT.y }, { x: mid, y }],
    length,
    at,
    travel: length / SPEED, // seconds — longer routes take longer, at the same speed
  };
}
const ROUTES = SERVERS.map((sv) => route(sv.y));

/**
 * A request: a dot at the origin, moved along the route by <animateMotion>.
 * With `wait`, each loop lasts T seconds: travel for `travel` seconds, then stay hidden.
 */
function Request({ i, r, begin, wait }: { i: number; r: number; begin: number; wait: boolean }) {
  const { d, travel } = ROUTES[r];
  const dur = wait ? T : travel;
  const f = round(travel / dur); // fraction of the loop spent travelling
  const a = round(FADE / dur);
  return (
    <circle data-request={i} className={s.dot} r={3} opacity={0}>
      <animateMotion
        path={d}
        dur={`${round(dur)}s`}
        begin={`${begin}s`}
        repeatCount="indefinite"
        calcMode="linear"
        keyPoints={wait ? "0;1;1" : "0;1"}
        keyTimes={wait ? `0;${f};1` : "0;1"}
      />
      <animate
        attributeName="opacity"
        dur={`${round(dur)}s`}
        begin={`${begin}s`}
        repeatCount="indefinite"
        values={wait ? "0;1;1;0;0" : "0;1;1;0"}
        keyTimes={wait ? `0;${a};${round(f - a)};${f};1` : `0;${a};${round(1 - a)};1`}
      />
    </circle>
  );
}

const TITLES_EN: Record<number, string> = {
  1: "Step 1 · Lane, balancer, servers",
  2: "Step 2 · Routes",
  3: "Step 3 · One request",
  4: "Step 4 · Same speed everywhere",
  5: "Step 5 · Round robin",
  6: "Step 6 · Arrivals",
};

const TITLES_FR: Record<number, string> = {
  1: "Étape 1 · Couloir, répartiteur, serveurs",
  2: "Étape 2 · Les trajets",
  3: "Étape 3 · Une requête",
  4: "Étape 4 · Même vitesse partout",
  5: "Étape 5 · Round robin",
  6: "Étape 6 · Les arrivées",
};

export default function RoundRobinFigure({ step = ROUND_ROBIN_STEPS, lang = "en" }: { step?: number; lang?: Lang }) {
  const tr = (en: string, fr: string) => (lang === "fr" ? fr : en);
  const TITLES = lang === "fr" ? TITLES_FR : TITLES_EN;
  const final = step >= ROUND_ROBIN_STEPS;
  const text = `${s.text} ${final ? "" : s.nohalo}`;

  return (
    <Figure
      title={final ? tr("Round Robin", "Round robin") : TITLES[step]}
      label={final ? tr("Requests leave the balancer one per second and go to servers A, B, C, A, B, C in turn.", "Les requêtes quittent le répartiteur une par seconde et vont tour à tour aux serveurs A, B, C, A, B, C.") : TITLES[step]}
    >
      <div className={s.canvas}>
        <svg className={s.svg} viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.width} ${VIEW.height}`} fill="none" aria-hidden="true">
          {!final && <Grid {...VIEW} />}

          {/* incoming lane + routes (drawn first, under everything) */}
          <text className={text} x={IN.x} y={66}>{tr("requests", "requêtes")}</text>
          <path className={s.guide} d={`M${IN.x} ${IN.y}H${BAL.x}`} />
          {step >= 2 && ROUTES.map((r, i) => <path key={i} className={s.guide} d={r.curve} />)}
          {step === 2 &&
            ROUTES.map((r, i) => (
              <g key={`c${i}`}>
                <path className={s.control} d={`M${EXIT.x} ${EXIT.y}H${r.controls[0].x}M${SERVER.x} ${SERVERS[i].y}H${r.controls[1].x}`} />
                <circle className={s.controlDot} cx={r.controls[0].x} cy={r.controls[0].y} r={1.5} />
                <circle className={s.controlDot} cx={r.controls[1].x} cy={r.controls[1].y} r={1.5} />
              </g>
            ))}

          {/* requests — drawn before the boxes so they slide underneath them */}
          {step >= 3 && (
            <g className={s.moving}>
              {step === 3 && <Request i={0} r={0} begin={0} wait={false} />}
              {step === 4 && [0, 1, 2].map((r) => <Request key={r} i={r} r={r} begin={0} wait />)}
              {step >= 5 && Array.from({ length: T }, (_, i) => <Request key={i} i={i} r={i % 3} begin={-i} wait />)}
            </g>
          )}

          {/* still frame = the animation sampled at t = 0 (dot i has been travelling for i seconds) */}
          {final && (
            <g className={s.still}>
              {Array.from({ length: T }, (_, i) => {
                const r = ROUTES[i % 3];
                if (i === 0 || i >= r.travel) return null;
                const p = r.at(i * SPEED);
                return <circle key={i} className={s.dot} cx={round(p.x)} cy={round(p.y)} r={3} />;
              })}
            </g>
          )}

          {/* balancer */}
          <rect className={`${s.plate} ${s.opaque}`} x={BAL.x} y={BAL.y} width={BAL.w} height={BAL.h} rx={6} />
          <text className={`${text} ${s.mid}`} x={BAL.x + BAL.w / 2} y={BAL.y + BAL.h + 16}>{tr("balancer", "répartiteur")}</text>

          {/* servers */}
          {SERVERS.map((sv, i) => (
            <g key={sv.name}>
              <rect className={`${s.plate} ${s.opaque}`} x={SERVER.x} y={sv.y - SERVER.h / 2} width={SERVER.w} height={SERVER.h} rx={6} />
              <text className={`${s.text} ${s.nohalo}`} x={SERVER.x + 12} y={sv.y + 3.5}>{tr(sv.name, sv.name.replace("server", "serveur"))}</text>
              {step >= 6 && (
                <g className={s.moving}>
                  <rect className={s.pulse} x={SERVER.x} y={sv.y - SERVER.h / 2} width={SERVER.w} height={SERVER.h} rx={6} opacity={0}>
                    {/* server s receives dots s and s+3: one arrival every 3s, i.e. twice per 6s loop */}
                    <animate
                      attributeName="opacity"
                      values="1;0;0"
                      keyTimes="0;0.3;1"
                      dur={`${T / 2}s`}
                      begin={`${round(mod(ROUTES[i].travel - i, T / 2) - T / 2)}s`}
                      repeatCount="indefinite"
                    />
                  </rect>
                </g>
              )}
            </g>
          ))}
        </svg>
      </div>
    </Figure>
  );
}
