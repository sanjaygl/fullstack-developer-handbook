import { useState } from 'react';
import SearchIcon from '../../../../icons/SearchIcon';
import ProfileMenu from './ProfileMenu/ProfileMenu';
import './Header.css';

interface HeaderProps {
  onLogout: () => void;
}

// Top bar of the main column: search on the left, profile menu on the right.
// Search is not wired to data yet, so submitting does nothing for now.
export default function Header({ onLogout }: HeaderProps) {
  const [query, setQuery] = useState('');

  return (
    <header className="frame-header">
      <form
        className="frame-search"
        role="search"
        onSubmit={(event) => event.preventDefault()}
      >
        <SearchIcon />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search..."
          aria-label="Search"
        />
      </form>

      <ProfileMenu onLogout={onLogout} />
    </header>
  );
}
