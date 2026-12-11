import type { ReactNode } from 'react';

interface ContentProps {
  children: ReactNode;
}

// Layout-only content region. It does not know about routes or containers.
export default function Content({ children }: ContentProps) {
  return <>{children}</>;
}
