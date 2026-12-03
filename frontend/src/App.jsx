
import React from "react";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";

import { connectBlockchain } from "./contracts/connectBlockchain";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Properties from "./pages/Properties";
import Agreement from "./pages/Agreement";
import SecurityDeposit from "./pages/SecurityDeposit";
import PaymentHistory from "./pages/PaymentHistory";
import ViewAgreement from "./pages/ViewAgreement";

import "./App.css";

function Home() {
  const handleBlockchainConnect = async () => {
    try {
      const result = await connectBlockchain();

      alert(
        "Blockchain Connected! Total Agreements: " +
        result.totalAgreements
      );
    } catch (error) {
      console.error(error);
      alert("Blockchain connection failed. Please check Hardhat node.");
    }
  };

  return (
    <div className="App">
      <h1>🏠 RentChain</h1>
      <h2>Blockchain-Based Rental Agreement System</h2>

      <p>Secure, transparent and easy rental agreements.</p>

      <button onClick={handleBlockchainConnect}>
        Connect Blockchain
      </button>

      <h2>Quick Navigation</h2>

      <div className="dashboard-menu">
        <div className="dashboard-card">
          <h3>Login</h3>
          <Link to="/login"><button>Login</button></Link>
        </div>

        <div className="dashboard-card">
          <h3>Register</h3>
          <Link to="/register"><button>Register</button></Link>
        </div>

        <div className="dashboard-card">
          <h3>Dashboard</h3>
          <Link to="/dashboard"><button>Open Dashboard</button></Link>
        </div>

        <div className="dashboard-card">
          <h3>Properties</h3>
          <Link to="/properties"><button>View Properties</button></Link>
        </div>

        <div className="dashboard-card">
          <h3>Rental Agreement</h3>
          <Link to="/agreement"><button>Create Agreement</button></Link>
        </div>

        <div className="dashboard-card">
          <h3>View Agreement</h3>
          <Link to="/view-agreement"><button>View Agreement</button></Link>
        </div>

        <div className="dashboard-card">
          <h3>Security Deposit</h3>
          <Link to="/deposit"><button>Manage Deposit</button></Link>
        </div>

        <div className="dashboard-card">
          <h3>Payment History</h3>
          <Link to="/payments"><button>View Payments</button></Link>
        </div>
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/properties" element={<Properties />} />
        <Route path="/agreement" element={<Agreement />} />
        <Route path="/view-agreement" element={<ViewAgreement />} />
        <Route path="/deposit" element={<SecurityDeposit />} />
        <Route path="/payments" element={<PaymentHistory />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
