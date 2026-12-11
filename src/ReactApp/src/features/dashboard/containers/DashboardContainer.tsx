import { useDispatch, useSelector } from 'react-redux';
import Dashboard from '../components/Dashboard';
import {
  selectChartError,
  selectChartIsLoading,
  selectChartTotal,
} from '../../chart/store/chartSelectors';
import { loadChartData } from '../../chart/store/chartActions';
import type { AppDispatch } from '../../../store/index';

// The dashboard container owns chart-derived values and refresh orchestration.
export default function DashboardContainer() {
  const dispatch = useDispatch<AppDispatch>();
  const chartTotal = useSelector(selectChartTotal);
  const chartError = useSelector(selectChartError);
  const isRefreshing = useSelector(selectChartIsLoading);

  const onRefresh = () => {
    dispatch(loadChartData(false));
  };

  return (
    <Dashboard
      chartTotal={chartTotal}
      chartError={chartError}
      isRefreshing={isRefreshing}
      onRefresh={onRefresh}
    />
  );
}
