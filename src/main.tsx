import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { TDSMobileAITProvider } from '@toss/tds-mobile-ait'
import { ThemeProvider } from '@toss/tds-mobile'

// Toss 앱 환경인지 확인
const isInTossApp = window.location.protocol !== 'http:' && window.location.protocol !== 'https:';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      {isInTossApp ? (
        <TDSMobileAITProvider>
          <App />
        </TDSMobileAITProvider>
      ) : (
        <App />
      )}
    </ThemeProvider>
  </StrictMode>,
)