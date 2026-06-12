import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import Home from "./pages/Home";
import ServiceDetail from "./pages/ServiceDetail";
import CreateService from "./pages/CreateService";
import MyServices from "./pages/MyServices";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/services/:uuid" element={<ServiceDetail />} />
          <Route path="/services/create" element={<CreateService />} />
          <Route path="/my-services" element={<MyServices />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}