
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ethers } from "ethers";
import {
  contractAddress,
  contractABI
} from "../contracts/RentalAgreementABI";

function Dashboard() {
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    paid: 0,
    refunded: 0
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const provider = new ethers.JsonRpcProvider(
          "http://127.0.0.1:8545"
        );

        const contract = new ethers.Contract(
          contractAddress,
          contractABI,
          provider
        );

        const count = await contract.agreementCount();

        let active = 0;
        let paid = 0;
        let refunded = 0;

        for (let i = 1; i <= Number(count); i++) {
          const data = await contract.agreements(i);

          if (data.isActive) active++;
          if (data.depositPaid) paid++;
          if (data.depositRefunded) refunded++;
        }

        setStats({
          total: Number(count),
          active,
          paid,
          refunded
        });

      } catch (err) {
        console.error(err);
        setError("Unable to connect to blockchain. Check Hardhat node.");
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const cards = [
    {
      title: "Property Listings",
      description: "View and manage rental properties.",
      icon: "🏠",
      link: "/properties",
      button: "View Properties"
    },
    {
      title: "Rental Agreements",
      description: "Create digital rental agreements.",
      icon: "📄",
      link: "/agreement",
      button: "Create Agreement"
    },
    {
      title: "View Agreement",
      description: "Check your agreement details.",
      icon: "📋",
      link: "/view-agreement",
      button: "View Agreement"
    },
    {
      title: "Security Deposit",
      description: "Manage deposit payment and refund.",
      icon: "💰",
      link: "/deposit",
      button: "View Deposit"
    },
    {
      title: "Payment History",
      description: "View confirmed blockchain transactions.",
      icon: "📊",
      link: "/payments",
      button: "View Payments"
    }
  ];

  return (
    <div className="App">
      <h1>RentChain Dashboard</h1>
      <h2>Welcome to your Rental Dashboard</h2>
      <p>Manage your rental agreements securely using blockchain.</p>

      <div className="dashboard-menu">
        <div className="dashboard-card">
          <h3>Total Agreements</h3>
          <h1>{loading ? "..." : stats.total}</h1>
        </div>

        <div className="dashboard-card">
          <h3>Active Agreements</h3>
          <h1>{loading ? "..." : stats.active}</h1>
        </div>

        <div className="dashboard-card">
          <h3>Deposits Paid</h3>
          <h1>{loading ? "..." : stats.paid}</h1>
        </div>

        <div className="dashboard-card">
          <h3>Deposits Refunded</h3>
          <h1>{loading ? "..." : stats.refunded}</h1>
        </div>
      </div>

      {error && <p>{error}</p>}

      <h2>Quick Access</h2>

      <div className="dashboard-menu">
        {cards.map((card) => (
          <div className="dashboard-card" key={card.link}>
            <h3>{card.icon} {card.title}</h3>
            <p>{card.description}</p>
            <Link to={card.link}>
              <button>{card.button}</button>
            </Link>
          </div>
        ))}
      </div>

      <p>
        Blockchain Network: Hardhat Local Test Network
      </p>
    </div>
  );
}

export default Dashboard;
