
import React, { useState } from "react";
import { ethers } from "ethers";
import {
  contractAddress,
  contractABI
} from "../contracts/RentalAgreementABI";

const historyABI = [
  ...contractABI,
  "event AgreementCreated(uint256 agreementId, address landlord, address tenant)",
  "event SecurityDepositPaid(uint256 agreementId, address tenant, uint256 amount)",
  "event SecurityDepositRefunded(uint256 agreementId, address tenant, uint256 amount)"
];

function PaymentHistory() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const loadHistory = async () => {
    try {
      setLoading(true);
      setMessage("");

      const provider = new ethers.JsonRpcProvider(
        "http://127.0.0.1:8545"
      );

      const contract = new ethers.Contract(
        contractAddress,
        historyABI,
        provider
      );

      const createdEvents = await contract.queryFilter(
        contract.filters.AgreementCreated(),
        0,
        "latest"
      );

      const paidEvents = await contract.queryFilter(
        contract.filters.SecurityDepositPaid(),
        0,
        "latest"
      );

      const refundedEvents = await contract.queryFilter(
        contract.filters.SecurityDepositRefunded(),
        0,
        "latest"
      );

      const allEvents = [
        ...createdEvents.map(event => ({
          event,
          type: "Agreement Created"
        })),
        ...paidEvents.map(event => ({
          event,
          type: "Security Deposit Paid"
        })),
        ...refundedEvents.map(event => ({
          event,
          type: "Security Deposit Refunded"
        }))
      ];

      allEvents.sort((a, b) =>
        Number(a.event.blockNumber - b.event.blockNumber)
      );

      const history = await Promise.all(
        allEvents.map(async (item) => {
          const event = item.event;
          const block = await provider.getBlock(event.blockNumber);

          return {
            id: event.transactionHash + item.type,
            type: item.type,
            agreementId: event.args.agreementId.toString(),
            account:
              item.type === "Agreement Created"
                ? event.args.tenant
                : event.args.tenant,
            amount:
              item.type === "Security Deposit Paid" ||
              item.type === "Security Deposit Refunded"
                ? event.args.amount.toString()
                : "-",
            date: new Date(
              Number(block.timestamp) * 1000
            ).toLocaleString(),
            transaction: event.transactionHash
          };
        })
      );

      setRecords(history.reverse());

      if (history.length === 0) {
        setMessage("No blockchain transactions found.");
      }

    } catch (error) {
      console.error(error);
      setMessage(
        "Unable to load history. Check Hardhat node connection."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="App">
      <h1>RentChain</h1>
      <h2>Blockchain Transaction History</h2>
      <p>View actual rental agreement and deposit transactions.</p>

      <button onClick={loadHistory} disabled={loading}>
        {loading ? "Loading History..." : "Load Transaction History"}
      </button>

      {message && <p>{message}</p>}

      <h2>Transaction Records</h2>

      {records.map((record) => (
        <div className="login-container" key={record.id}>
          <h3>{record.type}</h3>
          <p>Agreement ID: {record.agreementId}</p>
          <p>Account: {record.account}</p>
          <p>
            Amount: {record.amount === "-" ? "-" : record.amount + " wei"}
          </p>
          <p>Date: {record.date}</p>
          <p>
            Transaction Hash:
            <br />
            <small>{record.transaction}</small>
          </p>
          <p>Status: Confirmed on Blockchain</p>
        </div>
      ))}
    </div>
  );
}

export default PaymentHistory;
