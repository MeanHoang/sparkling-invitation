import { render } from 'preact';
import { Editor } from './components/Editor.jsx';
import { AdminGate } from './components/AdminGate.jsx';
import { GuestPage } from './components/GuestPage.jsx';
import { Lab } from './components/Lab.jsx';
import './styles/base.css';
import './styles/story.css';
import './styles/t-editorial.css';
import './styles/t-sweet.css';
import './styles/t-luxe.css';
import './styles/t-letter.css';
import './styles/t-retro.css';
import './styles/t-pop.css';

const rootElement = document.getElementById('app');
const guestMatch = location.pathname.match(/^\/i\/([A-Za-z0-9_-]+)$/);

if (location.pathname === '/preview') render(<GuestPage isPreview />, rootElement);
else if (location.pathname === '/lab') render(<Lab />, rootElement);
else if (guestMatch) render(<GuestPage invitationId={guestMatch[1]} />, rootElement);
else render(<AdminGate><Editor /></AdminGate>, rootElement);
