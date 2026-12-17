/** Every lesson is an app/lessons/<slug>/page.mdx. This layout gives them prose styling and resets figure numbering. */
export default function LessonsLayout({ children }: { children: React.ReactNode }) {
  return <article className="prose lesson">{children}</article>;
}
