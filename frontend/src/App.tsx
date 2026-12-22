import { BrowserRouter,Routes,Route,Navigate } from "react-router-dom";

import MainLayout from "./layouts/MainLayout";

import Dashboard from "./pages/Dashboard";
import Projects from "./pages/Projects";
import Tasks from "./pages/Tasks";
import Employees from "./pages/Employees";
import Tickets from "./pages/Tickets";
import Reports from "./pages/Reports";


import "./App.css";

function App() {
   

    return (
      <BrowserRouter>
        <Routes>

          <Route element={<MainLayout />}>

            <Route path="/" element={<Navigate to="/dashboard" replace />} />

            <Route path="/dashboard" element={<Dashboard />} />

            <Route path="/projects" element={<Projects />} />

            <Route path="/tasks" element={<Tasks />} />

            <Route path="/employees" element={<Employees />} />

            <Route path="/tickets" element={<Tickets />} />

            <Route path="/reports" element={<Reports />} />

          </Route>

        </Routes>
      </BrowserRouter>
    );
}

export default App;
