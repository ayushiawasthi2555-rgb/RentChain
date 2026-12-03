
const { buildModule } = require("@nomicfoundation/hardhat-ignition/modules");

module.exports = buildModule("RentalAgreementV2Module", (m) => {
  const rentalAgreement = m.contract("RentalAgreement");

  return { rentalAgreement };
});
