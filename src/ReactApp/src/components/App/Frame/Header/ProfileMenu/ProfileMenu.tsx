import { useState } from 'react';
import UserIcon from '../../../../../icons/UserIcon';
import './ProfileMenu.css';

interface ProfileMenuProps {
  onLogout: () => void;
}

// Profile button that opens a small menu. Owns its own open/closed state.
export default function ProfileMenu({ onLogout }: ProfileMenuProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="profile-menu">
      <button
        type="button"
        className="profile-menu-button"
        aria-label="Profile menu"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        title="Profile"
        onClick={() => setIsOpen((open) => !open)}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            setIsOpen(false);
          }
        }}
      >
        <UserIcon />
      </button>

      {isOpen && (
        <div className="profile-menu-popover" role="menu">
          <button
            type="button"
            role="menuitem"
            className="profile-menu-item"
            onClick={() => {
              setIsOpen(false);
              onLogout();
            }}
          >
            Log out
          </button>
        </div>
      )}
    </div>
  );
}
