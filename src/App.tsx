import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { PropertySalesPage } from './pages/PropertySalesPage'
import { PropertyAppealPage } from './pages/PropertyAppealPage'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PropertySalesPage />} />
        <Route path="/property-appeal" element={<PropertyAppealPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
