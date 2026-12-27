import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = ()=> {
    logout();
    navigate("/login",{ replace:true });
  };

  return (
    <aside className="sidebar">
      <h2>OpsFlow</h2>

      
      <p>{user?.role}</p>
      <br />
      <nav>
        <NavLink to="/dashboard">Dashboard</NavLink>
        <NavLink to="/projects">Projects</NavLink>
        <NavLink to="/tasks">My Tasks</NavLink>
        <NavLink to="/tickets">Helpdesk</NavLink>

        {user?.role === "ADMIN" && (
          <>
            <NavLink to="/employees">Employees</NavLink>
            <NavLink to="/reports">Reports</NavLink>
          </>
        )}
      </nav>

      <button onClick={handleLogout}>Logout</button>
    </aside>
  );
}

export default Sidebar;