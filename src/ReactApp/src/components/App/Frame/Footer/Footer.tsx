import './Footer.css';

export default function Footer() {
  return (
    <footer className="frame-footer">
      <p>© {new Date().getFullYear()} Demo App</p>
    </footer>
  );
}
