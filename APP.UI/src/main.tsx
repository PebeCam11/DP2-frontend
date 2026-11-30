import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import { GoogleOAuthProvider } from '@react-oauth/google';
import { REACT_APP_CLIENT_ID } from './constants.ts';

ReactDOM.createRoot(document.getElementById('root')!).render(
    <GoogleOAuthProvider clientId={REACT_APP_CLIENT_ID || ''}>
        <App />
    </GoogleOAuthProvider>
)
;
