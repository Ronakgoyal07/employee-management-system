import { useEffect, useState } from "react";

type HealthResponse = {
  success: boolean;
  status: string;
  service: string;
  timestamp: string;
};

type Employee = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  department: string;
  designation: string;
};

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:4000";

function App() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [healthResponse, employeeResponse] = await Promise.all([
          fetch(`${API_BASE_URL}/api/health`),
          fetch(`${API_BASE_URL}/api/employees`)
        ]);

        if (!healthResponse.ok || !employeeResponse.ok) {
          throw new Error("The API returned an unsuccessful response.");
        }

        const healthData: HealthResponse = await healthResponse.json();
        const employeeData: { data: Employee[] } = await employeeResponse.json();

        setHealth(healthData);
        setEmployees(employeeData.data);
      } catch {
        setError("Could not connect to the backend. Make sure the API is running on port 4000.");
      }
    };

    void loadDashboard();
  }, []);

  return (
    <main className="page">
      <header className="topbar">
        <div>
          <p className="eyebrow">EMS · PHASE 1</p>
          <h1>Employee Management System</h1>
          <p className="subtitle">Your starting point for a role-based workforce platform.</p>
        </div>
        <span className={`status ${health ? "online" : "offline"}`}>
          <span className="dot" />
          {health ? "API connected" : "Connecting to API"}
        </span>
      </header>

      {error && <div className="error">{error}</div>}

      <section className="stats">
        <article className="stat-card">
          <span className="stat-label">Sample employees</span>
          <strong>{employees.length}</strong>
          <span className="stat-note">Temporary API data</span>
        </article>
        <article className="stat-card">
          <span className="stat-label">Backend service</span>
          <strong className="service-value">{health?.status ?? "—"}</strong>
          <span className="stat-note">{health?.service ?? "Waiting for response"}</span>
        </article>
        <article className="stat-card">
          <span className="stat-label">Current phase</span>
          <strong>01 / 12</strong>
          <span className="stat-note">Project initialization</span>
        </article>
      </section>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>Employees</h2>
            <p>Sample records served by the Fastify API.</p>
          </div>
          <span className="count">{employees.length} records</span>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Employee</th>
                <th>Email</th>
                <th>Department</th>
                <th>Designation</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((employee) => (
                <tr key={employee.id}>
                  <td className="name">{employee.firstName} {employee.lastName}</td>
                  <td>{employee.email}</td>
                  <td>{employee.department}</td>
                  <td>{employee.designation}</td>
                </tr>
              ))}
              {employees.length === 0 && (
                <tr><td colSpan={4} className="empty">No employee data available.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
      <footer>Employee Management System · Built with React, TypeScript and Fastify</footer>
    </main>
  );
}

export default App;
