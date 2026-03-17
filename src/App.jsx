import { BrowserRouter, Routes, Route } from 'react-router-dom';
import MooringDashboard from './components/MooringDashboard';
import SafetyAuditTrail from './components/SafetyAuditTrail';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MooringDashboard />} />
        <Route path="/safety-audit-trail" element={<SafetyAuditTrail />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
