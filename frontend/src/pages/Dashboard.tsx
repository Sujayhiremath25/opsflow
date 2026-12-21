import { redirectDocument } from "react-router-dom";
import StatCard from "../components/StatCard";

function Dashboard(){
    return (
        <div className="dashboard">

            <h2>Overview</h2>

            <div className="stats-container">
                <StatCard title="Total Projects" value={12}/>
                <StatCard title="Active Tasks" value={28}/>
                <StatCard title="Employees" value={15}/>
                <StatCard title="Open Tickets" value={6}/>
            </div>
        </div>
    );
}
export default Dashboard;