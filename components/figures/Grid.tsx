import s from "./figure.module.css";

/**
 * Teaching overlay: a coordinate grid over a viewBox, with the viewBox edge
 * drawn dashed. Drop it as the first child of any <svg> to see where things sit.
 */
export default function Grid({
  x = 0,
  y = 0,
  width,
  height,
  step = 24,
}: {
  x?: number;
  y?: number;
  width: number;
  height: number;
  step?: number;
}) {
  const xs: number[] = [];
  const ys: number[] = [];
  for (let v = Math.ceil(x / step) * step; v <= x + width; v += step) xs.push(v);
  for (let v = Math.ceil(y / step) * step; v <= y + height; v += step) ys.push(v);

  return (
    <g aria-hidden="true">
      {xs.map((v) => <path key={`x${v}`} className={s.grid} d={`M${v} ${y}V${y + height}`} />)}
      {ys.map((v) => <path key={`y${v}`} className={s.grid} d={`M${x} ${v}H${x + width}`} />)}
      {xs.filter((v, i) => i % 2 === 0 && v < x + width - 16).map((v) => (
        <text key={`tx${v}`} className={s.gridText} x={v + 2} y={y + height - 2}>{v}</text>
      ))}
      {/* any lower, a label would sit on the 0 of the x axis */}
      {ys.filter((v) => v <= y + height - 8).map((v) => (
        <text key={`ty${v}`} className={s.gridText} x={x + 2} y={v - 2}>{v}</text>
      ))}
      <rect className={s.viewport} x={x} y={y} width={width} height={height} />
    </g>
  );
}
