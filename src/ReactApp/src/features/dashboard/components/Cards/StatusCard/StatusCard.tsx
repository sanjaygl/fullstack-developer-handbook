import type { ReactNode } from 'react';
import './StatusCard.css';

interface StatusCardProps {
  title: string;
  children: ReactNode;
}

// Small presentational card. It takes its content as props and does not read the store.
export default function StatusCard({ title, children }: StatusCardProps) {
  return (
    <div className="status-card">
      <h3>{title}</h3>
      {children}
    </div>
  );
}
