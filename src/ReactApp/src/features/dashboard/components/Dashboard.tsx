import StatusCard from './Cards/StatusCard/StatusCard';
import './Dashboard.css';

interface DashboardProps {
  chartTotal: number;
  chartError: string | null;
  isRefreshing: boolean;
  onRefresh: () => void;
}

// Page layout only. Data and request state arrive as props from the container.
export default function Dashboard({
  chartTotal,
  chartError,
  isRefreshing,
  onRefresh,
}: DashboardProps) {
  return (
    <div className="dashboard" aria-busy={isRefreshing}>
      <h2>Dashboard</h2>
      <p>Welcome to Demo App.</p>
      <button
        type="button"
        className="dashboard-refresh"
        onClick={onRefresh}
        disabled={isRefreshing}
      >
        {isRefreshing ? 'Refreshing...' : 'Refresh'}
      </button>
      {chartError && (
        <p className="dashboard-error" role="alert">
          Chart refresh failed: {chartError}
        </p>
      )}
      <div className="dashboard-cards">
        <StatusCard title="Chart">
          <p>Total: {chartTotal}</p>
        </StatusCard>
        <StatusCard title="Status">
          <p>Placeholder content.</p>
        </StatusCard>
      </div>
    </div>
  );
}
