import { Routes, Route } from 'react-router-dom';

function HomeShell() {
  return (
    <main className="app-shell">
      <h1>Dharti Agri Rentals</h1>
      <p>Agricultural Equipment Rental Management System — Foundation Shell</p>
    </main>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="*" element={<HomeShell />} />
    </Routes>
  );
}
