import Figure from "./Figure";
import s from "./figure.module.css";

/** Lesson 02: the same label over a dashed line, without and with the paint-order halo. */
export default function HaloDemo() {
  return (
    <Figure title="Text halo" label="A label over a dashed line: on the left the line cuts through the text, on the right a background-coloured stroke knocks the line out.">
      <div className={s.canvas}>
        <svg className={s.svg} viewBox="0 0 480 48" fill="none" aria-hidden="true">
          <path className={s.guide} d="M24 24H216" />
          <text className={`${s.text} ${s.nohalo}`} x={60} y={27}>without halo</text>
          <path className={s.guide} d="M264 24H456" />
          <text className={s.text} x={306} y={27}>with halo</text>
        </svg>
      </div>
    </Figure>
  );
}
