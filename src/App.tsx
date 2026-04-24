import './App.css'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { ThemeProvider } from '@toss/tds-mobile'
import SubsidySearch from './SubsidySearch'
import DataInfoPage from './pages/DataInfoPage'
import DataUploader from './DataUploader'

function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<SubsidySearch />} />
          <Route path="/data-info" element={<DataInfoPage />} />
          <Route path="/data-upload" element={<DataUploader />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  )
}

export default App
