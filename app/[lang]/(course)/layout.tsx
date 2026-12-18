/** Lessons and catalog: the narrow reading column. The landing page (app/[lang]/page.tsx) sits outside it. */
export default function CourseLayout({ children }: { children: React.ReactNode }) {
  return <main className="page">{children}</main>;
}
