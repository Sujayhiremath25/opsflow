import { useEffect,useState } from "react";
import api  from "../services/api";
import type { HealthResponse } from "../types/health";

function BackendStatus() {
    const [health , setHealth] = useState<HealthResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [error , setError] = useState("");

    useEffect(()=>{
        const checkBackend = async () => {
            try {
                const response = await api.get<HealthResponse>("/health/");
                setHealth(response.data);
            } catch (err) {
                setError("Unable to connect to backend");
            } finally {
                setLoading(false);
            }
        };
        checkBackend();
    },[]);

    if (loading){
        return <p>Checking system status...</p>;
    }
    if (error){
        return <p>{error}</p>
    }

    return (
        <div className="backend-status">

            <h3>System Status</h3>

            <p>API: {health?.status}</p>

            <p>Database: {health?.database}</p>

        </div>
    );
}
export default BackendStatus;