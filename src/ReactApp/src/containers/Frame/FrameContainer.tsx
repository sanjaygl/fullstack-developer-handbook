import { useDispatch, useSelector } from 'react-redux';
import { Route, Routes } from 'react-router-dom';
import Frame from '../../components/App/Frame/Frame';
import ChartContainer from '../../features/chart/containers/ChartContainer';
import DashboardContainer from '../../features/dashboard/containers/DashboardContainer';
import EmployeeContainer from '../../features/employee/containers/EmployeeContainer';
import CustomerContainer from '../../features/customer/containers/CustomerContainer';
import { selectIsSideNavOpen } from '../../store/layout/layoutSelectors';
import { toggleSideNav } from '../../store/layout/layoutSlice';
import type { AppDispatch } from '../../store/index';
import AppRoutes from '../../utils/Routes';

interface FrameContainerProps {
  onLogout: () => void;
}

// Owns route-to-container composition and connects the frame to layout state.
export default function FrameContainer({ onLogout }: FrameContainerProps) {
  const dispatch = useDispatch<AppDispatch>();
  const isSideNavOpen = useSelector(selectIsSideNavOpen);

  return (
    <Frame
      isSideNavOpen={isSideNavOpen}
      onToggleSideNav={() => dispatch(toggleSideNav())}
      onLogout={onLogout}
    >
      <Routes>
        <Route path={AppRoutes.Dashboard} element={<DashboardContainer />} />
        <Route path={AppRoutes.Chart} element={<ChartContainer />} />
        <Route path={AppRoutes.Employees} element={<EmployeeContainer />} />
        <Route path={AppRoutes.Customers} element={<CustomerContainer />} />
        <Route path="*" element={<h2>Page not found</h2>} />
      </Routes>
    </Frame>
  );
}
