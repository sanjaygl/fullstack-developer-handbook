import { useDispatch, useSelector } from 'react-redux';
import ChartCard from '../components/ChartCard';
import {
  selectChartBars,
  selectChartIsLoading,
  selectChartTotal,
  selectChartError,
} from '../store/chartSelectors';
import { loadChartData } from '../store/chartActions';
import type { AppDispatch } from '../../../store/index';

// Reads the chart state and passes the chart bars, total and loading flags to ChartCard.
export default function ChartContainer() {
  const dispatch = useDispatch<AppDispatch>();
  const isLoading = useSelector(selectChartIsLoading);
  const total = useSelector(selectChartTotal);
  const error = useSelector(selectChartError);
  const bars = useSelector(selectChartBars);

  return (
    <ChartCard
      title="Chart"
      isLoading={isLoading}
      total={total}
      bars={bars}
      error={error}
      onLoad={(shouldFail) => dispatch(loadChartData(shouldFail))}
    />
  );
}
