import{useEffect,useState} from "react";

type HeathResponse = {
  status:string;
  message?: string;
  database: string;
};

function App(){
  const [health , setHealth] = useState<HeathResponse | null>(null);
  const [error , setError] = useState("");

  useEffect(()=>{
    fetch("http://127.0.0.1:8000/api/health/")
    .then((response)=>{
      if (!response.ok){
        throw new Error("Backend or database connection failed");
      }

      return response.json();
    })
    .then((data:HeathResponse)=>setHealth(data))
    .catch((err:Error) => setError(err.message));
  },[]);

  return (
    <div>
      <h1>OpsFlow</h1>
      <h2>System Health</h2>

      {health &&(
        <>
          <p>API:{health.status}</p>
          <p>Database:{health.database}</p>
        </>
      )}

      {error && <p>{error}</p> }
    </div>
  );
}

export default App;