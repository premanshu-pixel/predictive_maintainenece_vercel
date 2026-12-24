
import { useState } from "react";

import {
  Activity,
  AlertTriangle,
  Gauge,
  Settings,
  Thermometer,
  Zap,
  Clock,
  ShieldCheck,
  Wrench
} from "lucide-react";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from "recharts";

import "./App.css";

// Demonstration chart data
const history = [
  { time: "09:00", risk: 12 },
  { time: "10:00", risk: 18 },
  { time: "11:00", risk: 25 },
  { time: "12:00", risk: 19 },
  { time: "13:00", risk: 34 },
  { time: "14:00", risk: 28 },
  { time: "15:00", risk: 22 }
];

// Machine type encoding
// Verify these values against the encoding used during model training.
const machineTypeMap = {
  H: 0,
  L: 1,
  M: 2
};

function App() {
  const [machine, setMachine] = useState("H");

  const [airTemp, setAirTemp] = useState(300);
  const [processTemp, setProcessTemp] = useState(310);
  const [speed, setSpeed] = useState(1500);
  const [torque, setTorque] = useState(40);
  const [wear, setWear] = useState(100);

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Connect React with FastAPI
  const analyzeMachine = async () => {
    setLoading(true);
    setError("");
    setResult(null);

    const machineData = {
      Type: machineTypeMap[machine],
      air_temperature: airTemp,
      process_temperature: processTemp,
      rotational_speed: speed,
      torque: torque,
      tool_wear: wear
    };

    try {
      const response = await fetch("https://predictive-maintainenece-vercel.onrender.com/predict", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(machineData)
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.detail
            ? JSON.stringify(errorData.detail)
            : "Prediction request failed"
        );
      }

      const data = await response.json();

      setResult(data);

    } catch (err) {
      console.error("API Error:", err);

      setError(
        err.message === "Failed to fetch"
          ? "Cannot connect to backend. Make sure FastAPI is running on port 8000."
          : err.message
      );

    } finally {
      setLoading(false);
    }
  };

  const sensors = [
    {
      name: "Air Temperature",
      value: airTemp,
      unit: "K",
      icon: Thermometer
    },
    {
      name: "Process Temperature",
      value: processTemp,
      unit: "K",
      icon: Activity
    },
    {
      name: "Rotational Speed",
      value: speed,
      unit: "rpm",
      icon: Gauge
    },
    {
      name: "Torque",
      value: torque,
      unit: "Nm",
      icon: Zap
    },
    {
      name: "Tool Wear",
      value: wear,
      unit: "min",
      icon: Settings
    }
  ];

  // Maintenance recommendation based on prediction
  const getRecommendation = () => {
    if (!result) {
      return "Run machine analysis to receive maintenance recommendations.";
    }

    if (result.risk === "HIGH" || result.anomaly_status === "ANOMALY") {
      return "Immediate machine inspection recommended. Check operating conditions and consider preventive maintenance.";
    }

    if (result.risk === "MEDIUM") {
      return "Monitor machine readings regularly and schedule a preventive inspection.";
    }

    return "Machine readings currently indicate low failure risk. Continue routine maintenance and monitoring.";
  };

  return (
    <div className="app">

      {/* Sidebar */}
      <aside className="sidebar">

        <div className="brand">
          <Activity size={27} />

          <div>
            <h2>PredictiveAI</h2>
            <span>MAINTENANCE SYSTEM</span>
          </div>
        </div>

        <div className="menu-title">MAIN MENU</div>

        <div className="nav-item active">
          <Gauge size={19} /> Dashboard
        </div>

        <div className="nav-item">
          <Activity size={19} /> Machine Monitoring
        </div>

        <div className="nav-item">
          <AlertTriangle size={19} /> Anomaly Detection
        </div>

        <div className="nav-item">
          <Wrench size={19} /> Maintenance
        </div>

        <div className="sidebar-bottom">
          <ShieldCheck size={20} />

          <div>
            <strong>System Status</strong>
            <p>Frontend Connected</p>
          </div>
        </div>

      </aside>

      {/* Main Dashboard */}
      <main className="main">

        {/* Header */}
        <header className="topbar">

          <div>
            <h1>Machine Health Dashboard</h1>
            <p>Intelligent Predictive Maintenance System</p>
          </div>

          <div className="status">
            <span className="online-dot"></span>
            System Online
          </div>

        </header>

        {/* Welcome Section */}
        <section className="welcome">

          <div>
            <h2>Machine Overview</h2>
            <p>
              Monitor machine conditions and analyze potential failures.
            </p>
          </div>

          <div className="date">
            <Clock size={16} /> Live dashboard
          </div>

        </section>

        {/* Prediction Metrics */}
        <section className="metrics">

          <div className="metric-card">

            <div className="metric-heading">
              <span>Failure Probability</span>
              <AlertTriangle />
            </div>

            <h2>
              {result
                ? `${result.failure_probability}%`
                : "--"}
            </h2>

            <p>
              {result
                ? "XGBoost prediction"
                : "Awaiting ML prediction"}
            </p>

          </div>

          <div className="metric-card">

            <div className="metric-heading">
              <span>Machine Health Risk</span>
              <ShieldCheck />
            </div>

            <h2 className={
              result?.risk === "HIGH"
                ? "red"
                : result?.risk === "MEDIUM"
                ? "yellow"
                : result?.risk === "LOW"
                ? "green"
                : ""
            }>
              {result ? result.risk : "Not evaluated"}
            </h2>

            <p>
              {result
                ? "Predicted failure risk"
                : "Analyze machine readings"}
            </p>

          </div>

          <div className="metric-card">

            <div className="metric-heading">
              <span>Anomaly Status</span>
              <Activity />
            </div>

            <h2 className={
              result?.anomaly_status === "ANOMALY"
                ? "red"
                : result?.anomaly_status === "NORMAL"
                ? "green"
                : ""
            }>
              {result
                ? result.anomaly_status
                : "Awaiting analysis"}
            </h2>

            <p>
              {result
                ? `Anomaly score: ${result.anomaly_score}`
                : "Isolation Forest"}
            </p>

          </div>

        </section>

        {/* Main Content */}
        <div className="content-grid">

          {/* Machine Configuration */}
          <section className="panel machine-panel">

            <div className="panel-heading">

              <div>
                <h3>Machine Configuration</h3>
                <p>Enter sensor measurements</p>
              </div>

              <Settings />

            </div>

            <label>Machine Type</label>

            <select
              value={machine}
              onChange={e => setMachine(e.target.value)}
            >
              <option value="H">H - High</option>
              <option value="L">L - Low</option>
              <option value="M">M - Medium</option>
            </select>

            <label>Air Temperature (K)</label>

            <input
              type="number"
              value={airTemp}
              onChange={e => setAirTemp(Number(e.target.value))}
            />

            <label>Process Temperature (K)</label>

            <input
              type="number"
              value={processTemp}
              onChange={e => setProcessTemp(Number(e.target.value))}
            />

            <label>Rotational Speed (rpm)</label>

            <input
              type="number"
              value={speed}
              onChange={e => setSpeed(Number(e.target.value))}
            />

            <label>Torque (Nm)</label>

            <input
              type="number"
              value={torque}
              onChange={e => setTorque(Number(e.target.value))}
            />

            <label>Tool Wear (min)</label>

            <input
              type="number"
              value={wear}
              onChange={e => setWear(Number(e.target.value))}
            />

            <button
              className="analyze-btn"
              onClick={analyzeMachine}
              disabled={loading}
            >
              <Activity size={18} />

              {loading ? "Analyzing..." : "Analyze Machine"}
            </button>

            {error && (
              <p className="notice">
                {error}
              </p>
            )}

            {result && (
              <p className="notice">
                Machine analysis completed successfully!
              </p>
            )}

          </section>

          {/* Chart */}
          <section className="panel chart-panel">

            <div className="panel-heading">

              <div>
                <h3>Failure Risk Trend</h3>
                <p>Sample demonstration data</p>
              </div>

              <span className="chart-tag">DEMO</span>

            </div>

            <ResponsiveContainer width="100%" height={270}>

              <LineChart data={history}>

                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#26364d"
                />

                <XAxis
                  dataKey="time"
                  stroke="#94a3b8"
                />

                <YAxis
                  stroke="#94a3b8"
                  unit="%"
                />

                <Tooltip
                  contentStyle={{
                    background: "#17243a",
                    border: "1px solid #304766",
                    borderRadius: "8px"
                  }}
                />

                <Line
                  type="monotone"
                  dataKey="risk"
                  stroke="#38bdf8"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                />

              </LineChart>

            </ResponsiveContainer>

            <div className="chart-footer">
              <span>Historical demonstration values</span>
              <span>Not actual model predictions</span>
            </div>

          </section>

        </div>

        {/* Sensor Monitoring */}
        <section className="panel sensor-panel">

          <div className="panel-heading">

            <div>
              <h3>Sensor Monitoring</h3>
              <p>Current machine input readings</p>
            </div>

            <Activity />

          </div>

          <div className="sensor-grid">

            {sensors.map(sensor => {

              const Icon = sensor.icon;

              return (
                <div className="sensor-card" key={sensor.name}>

                  <Icon size={22} />

                  <p>{sensor.name}</p>

                  <h3>
                    {sensor.value}
                    <small> {sensor.unit}</small>
                  </h3>

                </div>
              );

            })}

          </div>

        </section>

        {/* Maintenance Recommendations */}
        <section className="panel bottom-panel">

          <h3>
            <Wrench size={19} /> Maintenance Recommendations
          </h3>

          <p>{getRecommendation()}</p>

        </section>

        {/* Footer */}
        <footer>
          Intelligent Predictive Maintenance System |
          XGBoost | Isolation Forest | React | FastAPI
        </footer>

      </main>

    </div>
  );
}

export default App;
