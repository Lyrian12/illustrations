import { ImageResponse } from "next/og";

/**
 * Home-screen icon for iOS: the same mark as app/icon.svg, rendered to a 180×180 PNG
 * (iOS doesn't accept SVG here, and rounds the corners itself, so the background is full-bleed).
 */
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#080808" }}>
        <svg width="98" height="110" viewBox="24 -1 69 78">
          <path
            fill="#ffffff"
            fillRule="evenodd"
            d="M25 52.5L69 1.5C71 -0.5 73 -0.5 75 1.5L91 24.5C92.3333 26.5 92 28.5 90 30.5L47 65.5L55 45.5L68 33.5L65 29.5L43 48.5L35 61.5L25 52.5ZM68 25.5L73 12.5L80 23.5L68 25.5Z"
          />
          <circle cx="37" cy="72" r="4" fill="#ffffff" />
        </svg>
      </div>
    ),
    { ...size },
  );
}
