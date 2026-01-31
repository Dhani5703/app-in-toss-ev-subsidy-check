import './App.css'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import SubsidySearch from './SubsidySearch'
import DataInfoPage from './pages/DataInfoPage'
// import DataUploader from './DataUploader'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route 
          path="/" 
          element={
            <>
              {/* <DataUploader /> */}
              <SubsidySearch />
            </>
          } 
        />
        <Route path="/data-info" element={<DataInfoPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
