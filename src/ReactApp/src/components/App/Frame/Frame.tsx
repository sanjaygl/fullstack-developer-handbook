import type { ReactNode } from 'react';
import Content from './Content/Content';
import Footer from './Footer/Footer';
import Header from './Header/Header';
import SideNav from './SideNav/SideNav';
import './Frame.css';

interface FrameProps {
  isSideNavOpen: boolean;
  onToggleSideNav: () => void;
  onLogout: () => void;
  children: ReactNode;
}

export default function Frame({
  isSideNavOpen,
  onToggleSideNav,
  onLogout,
  children,
}: FrameProps) {
  return (
    <div className="frame">
      <SideNav isOpen={isSideNavOpen} onToggle={onToggleSideNav} />
      <div className="frame-main">
        <Header onLogout={onLogout} />
        <div className="frame-content">
          <Content>{children}</Content>
        </div>
        <Footer />
      </div>
    </div>
  );
}
