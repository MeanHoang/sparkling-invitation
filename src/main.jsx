import { render } from 'preact';
import { Editor } from './components/Editor.jsx';
import { GuestPage } from './components/GuestPage.jsx';
import './styles.css';

const rootElement = document.getElementById('app');
const guestMatch = location.pathname.match(/^\/i\/([A-Za-z0-9_-]+)$/);

if (location.pathname === '/preview') render(<GuestPage isPreview />, rootElement);
else if (guestMatch) render(<GuestPage invitationId={guestMatch[1]} />, rootElement);
else render(<Editor />, rootElement);
