
import React, { useState } from "react";
import { ethers } from "ethers";
import { contractAddress, contractABI } from "../contracts/RentalAgreementABI";

function ViewAgreement() {
  const [agreementId, setAgreementId] = useState("1");
  const [agreement, setAgreement] = useState(null);
  const [error, setError] = useState("");

  const handleSearch = async () => {
    try {
      setError("");
      setAgreement(null);

      const provider = new ethers.JsonRpcProvider(
        "http://127.0.0.1:8545"
      );

      const contract = new ethers.Contract(
        contractAddress,
        contractABI,
        provider
      );

      const count = await contract.agreementCount();

      if (
        !agreementId ||
        Number(agreementId) < 1 ||
        BigInt(agreementId) > count
      ) {
        setError("Agreement ID not found!");
        return;
      }

      const data = await contract.agreements(agreementId);

      setAgreement({
        landlord: data.landlord,
        tenant: data.tenant,
        rent: data.rentAmount.toString(),
        deposit: data.securityDeposit.toString(),
        duration: data.duration.toString(),
        active: data.isActive
      });

    } catch (err) {
      console.error(err);
      setError("Unable to fetch agreement. Check blockchain connection.");
    }
  };

  return (
    <div className="App">
      <h1>RentChain</h1>
      <h2>View Rental Agreement</h2>

      <input
        type="number"
        min="1"
        placeholder="Enter Agreement ID"
        value={agreementId}
        onChange={(e) => setAgreementId(e.target.value)}
      />

      <button onClick={handleSearch}>
        View Agreement
      </button>

      {error && <p>{error}</p>}

      {agreement && (
        <div>
          <h3>Agreement Details</h3>
          <p>Landlord: {agreement.landlord}</p>
          <p>Tenant: {agreement.tenant}</p>
          <p>Monthly Rent: ₹{agreement.rent}</p>
          <p>Security Deposit: ₹{agreement.deposit}</p>
          <p>Duration: {agreement.duration} months</p>
          <p>Status: {agreement.active ? "Active" : "Inactive"}</p>
        </div>
      )}
    </div>
  );
}

export default ViewAgreement;
