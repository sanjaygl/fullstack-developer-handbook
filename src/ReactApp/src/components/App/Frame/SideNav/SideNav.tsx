import { NavLink } from 'react-router-dom';
import AppRoutes from '../../../../utils/Routes';
import DashboardIcon from '../../../../icons/DashboardIcon';
import ChartIcon from '../../../../icons/ChartIcon';
import EmployeeIcon from '../../../../icons/EmployeeIcon';
import UserIcon from '../../../../icons/UserIcon';
import LogoIcon from '../../../../icons/LogoIcon';
import './SideNav.css';

interface SideNavProps {
  isOpen: boolean;
  onToggle: () => void;
}

const items = [
  {
    to: AppRoutes.Dashboard,
    label: 'Dashboard',
    Icon: DashboardIcon,
    exact: true,
  },
  { to: AppRoutes.Chart, label: 'Chart', Icon: ChartIcon, exact: false },
  {
    to: AppRoutes.Employees,
    label: 'Employees',
    Icon: EmployeeIcon,
    exact: false,
  },
  {
    to: AppRoutes.Customers,
    label: 'Customers',
    Icon: UserIcon,
    exact: false,
  },
];

// Full-height sidebar. Expanded it shows the logo, name and toggle; collapsed it shows the mark and toggle.
export default function SideNav({ isOpen, onToggle }: SideNavProps) {
  return (
    <nav
      className={`frame-sidenav${isOpen ? '' : ' is-collapsed'}`}
      aria-label="Main navigation"
    >
      <div className="frame-brand">
        <span className="frame-brand-mark">
          <LogoIcon />
        </span>
        <span className="frame-brand-text">Demo App</span>
        <button
          type="button"
          className="frame-toggle"
          onClick={onToggle}
          aria-label="Toggle navigation"
          aria-expanded={isOpen}
        >
          ☰
        </button>
      </div>

      <ul>
        {items.map(({ to, label, Icon, exact }) => (
          <li key={to}>
            <NavLink
              end={exact}
              to={to}
              // When collapsed there is no visible text, so the label is exposed to
              // assistive tech and shown as a tooltip on hover.
              title={isOpen ? undefined : label}
              aria-label={isOpen ? undefined : label}
            >
              <Icon />
              <span className="frame-sidenav-label">{label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
