
export const contractAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3";

export const contractABI = [
  {
    "inputs": [
      { "internalType": "address", "name": "_tenant", "type": "address" },
      { "internalType": "uint256", "name": "_rentAmount", "type": "uint256" },
      { "internalType": "uint256", "name": "_securityDeposit", "type": "uint256" },
      { "internalType": "uint256", "name": "_duration", "type": "uint256" }
    ],
    "name": "createAgreement",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "uint256", "name": "_agreementId", "type": "uint256" }
    ],
    "name": "paySecurityDeposit",
    "outputs": [],
    "stateMutability": "payable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "uint256", "name": "_agreementId", "type": "uint256" }
    ],
    "name": "refundSecurityDeposit",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "agreementCount",
    "outputs": [
      { "internalType": "uint256", "name": "", "type": "uint256" }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "uint256", "name": "", "type": "uint256" }
    ],
    "name": "agreements",
    "outputs": [
      { "internalType": "address", "name": "landlord", "type": "address" },
      { "internalType": "address", "name": "tenant", "type": "address" },
      { "internalType": "uint256", "name": "rentAmount", "type": "uint256" },
      { "internalType": "uint256", "name": "securityDeposit", "type": "uint256" },
      { "internalType": "uint256", "name": "duration", "type": "uint256" },
      { "internalType": "bool", "name": "isActive", "type": "bool" },
      { "internalType": "bool", "name": "depositPaid", "type": "bool" },
      { "internalType": "bool", "name": "depositRefunded", "type": "bool" }
    ],
    "stateMutability": "view",
    "type": "function"
  }
];
