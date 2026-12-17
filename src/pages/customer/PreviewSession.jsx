import { Link } from 'react-router-dom';
import ComparePrices from './ComparePrices.jsx';
import './PreviewSession.css';

function PreviewSession() {
  return (
    <>
      <aside className="preview-session-banner" aria-label="Development preview session">
        <div>
          <strong>Development preview</strong>
          <span>No account is signed in and no authentication request was made.</span>
        </div>
        <Link to="/login">Return to login</Link>
      </aside>
      <ComparePrices />
    </>
  );
}

export default PreviewSession;
