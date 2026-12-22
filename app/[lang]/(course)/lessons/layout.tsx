/** The lessons and their list share the landing page's frame, wider (see "The course" in lessons.css). */
export default function LessonsLayout({ children }: { children: React.ReactNode }) {
  return <div className="course framed">{children}</div>;
}
