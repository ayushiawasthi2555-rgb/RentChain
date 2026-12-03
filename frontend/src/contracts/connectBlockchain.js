
import { ethers } from "ethers";
import { contractAddress, contractABI } from "./RentalAgreementABI";

export async function connectBlockchain() {
  const provider = new ethers.JsonRpcProvider(
    "http://127.0.0.1:8545"
  );

  const network = await provider.getNetwork();

  if (network.chainId !== 31337n) {
    throw new Error("Hardhat Local Blockchain is not connected");
  }

  const code = await provider.getCode(contractAddress);

  if (code === "0x") {
    throw new Error("Smart contract not found. Please deploy it again.");
  }

  const contract = new ethers.Contract(
    contractAddress,
    contractABI,
    provider
  );

  const totalAgreements = await contract.agreementCount();

  return {
    provider,
    contract,
    totalAgreements: totalAgreements.toString()
  };
}
