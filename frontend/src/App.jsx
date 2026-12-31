import { BrowserRouter, Routes, Route } from 'react-router-dom';
import MainLayout from './layout/MainLayout';
import Home from './pages/Home';
import Doctors from './pages/Doctors';
import DoctorProfile from './pages/DoctorProfile';
import Appointment from './pages/Appointment';
import Departments from './pages/Departments';
import TrackAppointment from './pages/TrackAppointment';
import FAQ from './pages/FAQ';
import Contact from './pages/Contact';
import Portal from './pages/Portal';

export default function App() {
  return (
    <BrowserRouter>
      <MainLayout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/doctors" element={<Doctors />} />
          <Route path="/doctors/:slug" element={<DoctorProfile />} />
          <Route path="/appointment" element={<Appointment />} />
          <Route path="/departments" element={<Departments />} />
          <Route path="/track" element={<TrackAppointment />} />
          <Route path="/faq" element={<FAQ />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/portal" element={<Portal />} />
        </Routes>
      </MainLayout>
    </BrowserRouter>
  );
}
