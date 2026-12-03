
import React, { useState } from "react";
import { ethers } from "ethers";
import {
  contractAddress,
  contractABI
} from "../contracts/RentalAgreementABI";

function SecurityDeposit() {
  const [agreementId, setAgreementId] = useState("1");
  const [agreement, setAgreement] = useState(null);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  const getProvider = () =>
    new ethers.JsonRpcProvider("http://127.0.0.1:8545");

  const loadAgreement = async () => {
    try {
      setLoading(true);
      setStatus("");
      setAgreement(null);

      const provider = getProvider();
      const contract = new ethers.Contract(
        contractAddress,
        contractABI,
        provider
      );

      const count = await contract.agreementCount();

      if (!agreementId || Number(agreementId) < 1 ||
          BigInt(agreementId) > count) {
        setStatus("Agreement ID not found!");
        return;
      }

      const data = await contract.agreements(agreementId);

      setAgreement({
        landlord: data.landlord,
        tenant: data.tenant,
        amount: data.securityDeposit.toString(),
        paid: data.depositPaid,
        refunded: data.depositRefunded,
        active: data.isActive
      });
    } catch (error) {
      console.error(error);
      setStatus("Unable to load agreement.");
    } finally {
      setLoading(false);
    }
  };

  const payDeposit = async () => {
    try {
      setLoading(true);
      setStatus("Processing payment...");

      const provider = getProvider();

      // Hardhat Account 1 = Tenant
      const signer = await provider.getSigner(1);
      const contract = new ethers.Contract(
        contractAddress,
        contractABI,
        signer
      );

      const data = await contract.agreements(agreementId);

      if ((await signer.getAddress()).toLowerCase() !==
          data.tenant.toLowerCase()) {
        throw new Error("Tenant account does not match!");
      }

      const tx = await contract.paySecurityDeposit(
        agreementId,
        { value: data.securityDeposit }
      );

      setStatus("Transaction submitted. Waiting...");

      await tx.wait();

      setStatus("Security deposit paid successfully!");
      await loadAgreement();

    } catch (error) {
      console.error(error);
      setStatus("Payment failed: " +
        (error.shortMessage || error.message));
    } finally {
      setLoading(false);
    }
  };

  const refundDeposit = async () => {
    try {
      setLoading(true);
      setStatus("Processing refund...");

      const provider = getProvider();

      // Hardhat Account 0 = Landlord
      const signer = await provider.getSigner(0);
      const contract = new ethers.Contract(
        contractAddress,
        contractABI,
        signer
      );

      const data = await contract.agreements(agreementId);

      if ((await signer.getAddress()).toLowerCase() !==
          data.landlord.toLowerCase()) {
        throw new Error("Landlord account does not match!");
      }

      const tx = await contract.refundSecurityDeposit(agreementId);

      setStatus("Refund submitted. Waiting...");
      await tx.wait();

      setStatus("Security deposit refunded successfully!");
      await loadAgreement();

    } catch (error) {
      console.error(error);
      setStatus("Refund failed: " +
        (error.shortMessage || error.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="App">
      <h1>RentChain</h1>
      <h2>Security Deposit Management</h2>

      <div className="login-container">
        <input
          type="number"
          min="1"
          value={agreementId}
          onChange={(e) => setAgreementId(e.target.value)}
          placeholder="Agreement ID"
        />

        <button onClick={loadAgreement} disabled={loading}>
          Load Agreement
        </button>
      </div>

      {agreement && (
        <div className="login-container">
          <h3>Deposit Details</h3>
          <p>Agreement ID: {agreementId}</p>
          <p>Landlord: {agreement.landlord}</p>
          <p>Tenant: {agreement.tenant}</p>
          <p>Deposit Amount: {agreement.amount} wei</p>
          <p>Payment Status: {agreement.paid ? "Paid" : "Pending"}</p>
          <p>Refund Status: {agreement.refunded ? "Refunded" : "Not Refunded"}</p>
          <p>Agreement Status: {agreement.active ? "Active" : "Inactive"}</p>

          {!agreement.paid && agreement.active && (
            <button onClick={payDeposit} disabled={loading}>
              Pay Security Deposit
            </button>
          )}

          {agreement.paid && !agreement.refunded && (
            <button onClick={refundDeposit} disabled={loading}>
              Refund Security Deposit
            </button>
          )}
        </div>
      )}

      {status && <p>{status}</p>}

      <p>Local Hardhat testing only. Amount is in wei, not rupees.</p>
    </div>
  );
}

export default SecurityDeposit;
