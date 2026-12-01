import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'CourseForge 360 — Interactive Course Authoring & SCORM/xAPI Portal Studio',
  description:
    'Unified interactive course authoring platform, SCORM 1.2/2004/xAPI packager, branching simulation studio, and integrated LMS course player.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased selection:bg-[#FF8400]/20">{children}</body>
    </html>
  );
}
