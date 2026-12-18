/**
 * The Illustration logo, as a horizontal lockup for the nav: the pen nib and its ink drop,
 * then the word written in script, large enough to read.
 * Source artwork (stacked version): public/brand/logo.svg, viewBox 0 0 92 108. The two parts here
 * are cropped from it: the mark to 24 -1 69 78, the word to 6.5 80.2 65.2 15.
 *
 * It reveals itself on every page load, in three beats (styles and timing in globals.css, "Logo"):
 *   1. the nib's outline is traced (stroke-dashoffset on pathLength=1), then it fills in
 *   2. an ink drop falls from the tip
 *   3. the word writes from left to right (a clip-path wipe)
 *
 * The word is one 60 KB filled path, so it isn't inlined in every page: it is a CSS mask
 * (public/brand/logo-word.svg) over a block painted with currentColor, so it follows the theme.
 */
export default function Logo() {
  return (
    <span className="logo" role="img" aria-label="Illustration">
      <svg className="logo-mark" viewBox="24 -1 69 78" aria-hidden="true">
        <path
          className="logo-nib"
          pathLength={1}
          fillRule="evenodd"
          d="M25 52.5L69 1.5C71 -0.5 73 -0.5 75 1.5L91 24.5C92.3333 26.5 92 28.5 90 30.5L47 65.5L55 45.5L68 33.5L65 29.5L43 48.5L35 61.5L25 52.5ZM68 25.5L73 12.5L80 23.5L68 25.5Z"
        />
        <circle className="logo-drop" cx="37" cy="72" r="4" />
      </svg>
      <span className="logo-word" aria-hidden="true" />
    </span>
  );
}
