import './App.css'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import SubsidySearch from './SubsidySearch'
import DataInfoPage from './pages/DataInfoPage'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<SubsidySearch />} />
        <Route path="/data-info" element={<DataInfoPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
