import { BarChart, type BarChartItem } from '@demo/platform-ui';
import './ChartCard.css';

interface ChartCardProps {
  title: string;
  isLoading: boolean;
  total: number;
  bars: BarChartItem[];
  error: string | null;
  onLoad: (shouldFail: boolean) => void;
}

// Chart display and load buttons. Props only; the bar chart comes from the platform UI library.
export default function ChartCard({
  title,
  isLoading,
  total,
  bars,
  error,
  onLoad,
}: ChartCardProps) {
  return (
    <div className="chart-card">
      <h2>{title}</h2>
      {isLoading ? (
        <p className="chart-status">Loading...</p>
      ) : (
        <>
          <p className="chart-status">Total: {total}</p>
          <BarChart data={bars} title="Count by day" />
        </>
      )}
      {error && (
        <p role="alert" className="chart-error">
          Error: {error}
        </p>
      )}
      <div className="chart-actions">
        <button
          type="button"
          className="chart-button"
          disabled={isLoading}
          onClick={() => onLoad(false)}
        >
          Load data
        </button>
        <button
          type="button"
          className="chart-button chart-button-secondary"
          disabled={isLoading}
          onClick={() => onLoad(true)}
        >
          Load with error
        </button>
      </div>
    </div>
  );
}
