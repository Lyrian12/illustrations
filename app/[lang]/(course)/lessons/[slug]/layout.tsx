/** Every lesson gets prose styling and its own figure numbering. */
export default function LessonsLayout({ children }: { children: React.ReactNode }) {
  return <article className="prose lesson">{children}</article>;
}
