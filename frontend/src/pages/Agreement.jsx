
import React, { useState } from "react";
import { ethers } from "ethers";
import { contractAddress, contractABI } from "../contracts/RentalAgreementABI";

function Agreement() {
  const [landlord, setLandlord] = useState("");
  const [tenant, setTenant] = useState("");
  const [property, setProperty] = useState("");
  const [rent, setRent] = useState("");
  const [deposit, setDeposit] = useState("");
  const [duration, setDuration] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAgreement = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      // Validate tenant wallet address
      const tenantAddress = tenant.trim();

      if (!ethers.isAddress(tenantAddress)) {
        throw new Error("Please enter a valid Tenant Wallet Address.");
      }

      const validTenant = ethers.getAddress(tenantAddress);

      const provider = new ethers.JsonRpcProvider(
        "http://127.0.0.1:8545"
      );

      const network = await provider.getNetwork();

      if (network.chainId !== 31337n) {
        throw new Error("Please start Hardhat Local Blockchain.");
      }

      const wallet = new ethers.Wallet(
        "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80",
        provider
      );

      const code = await provider.getCode(contractAddress);

      if (code === "0x") {
        throw new Error("Contract not deployed. Please deploy it again.");
      }

      const contract = new ethers.Contract(
        contractAddress,
        contractABI,
        wallet
      );

      const transaction = await contract.createAgreement(
        validTenant,
        BigInt(rent),
        BigInt(deposit),
        BigInt(duration)
      );

      alert("Transaction submitted! Please wait...");

      await transaction.wait();

      alert(
        "Rental Agreement Saved on Blockchain!\n\n" +
        "Landlord: " + landlord +
        "\nTenant Address: " + validTenant +
        "\nProperty: " + property +
        "\nMonthly Rent: ₹" + rent +
        "\nSecurity Deposit: ₹" + deposit +
        "\nDuration: " + duration + " months" +
        "\nTransaction: " + transaction.hash
      );

    } catch (error) {
      console.error("Agreement Error:", error);
      alert("Agreement failed: " + (error.shortMessage || error.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="App">
      <h1>RentChain</h1>
      <h2>Create Rental Agreement</h2>
      <p>Create a digital rental agreement on blockchain</p>

      <form className="login-container" onSubmit={handleAgreement}>
        <input
          type="text"
          placeholder="Landlord Name"
          value={landlord}
          onChange={(e) => setLandlord(e.target.value)}
          required
        />

        <input
          type="text"
          placeholder="Tenant Wallet Address (0x...)"
          value={tenant}
          onChange={(e) => setTenant(e.target.value)}
          required
        />

        <input
          type="text"
          placeholder="Property Address"
          value={property}
          onChange={(e) => setProperty(e.target.value)}
          required
        />

        <input
          type="number"
          placeholder="Monthly Rent (₹)"
          value={rent}
          onChange={(e) => setRent(e.target.value)}
          min="1"
          required
        />

        <input
          type="number"
          placeholder="Security Deposit (₹)"
          value={deposit}
          onChange={(e) => setDeposit(e.target.value)}
          min="1"
          required
        />

        <input
          type="number"
          placeholder="Duration (months)"
          value={duration}
          onChange={(e) => setDuration(e.target.value)}
          min="1"
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? "Creating Agreement..." : "Create Agreement"}
        </button>
      </form>
    </div>
  );
}

export default Agreement;
