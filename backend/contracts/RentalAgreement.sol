
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract RentalAgreement {

    struct Agreement {
        address landlord;
        address tenant;
        uint256 rentAmount;
        uint256 securityDeposit;
        uint256 duration;
        bool isActive;
        bool depositPaid;
        bool depositRefunded;
    }

    uint256 public agreementCount;

    mapping(uint256 => Agreement) public agreements;

    event AgreementCreated(
        uint256 agreementId,
        address landlord,
        address tenant
    );

    event SecurityDepositPaid(
        uint256 agreementId,
        address tenant,
        uint256 amount
    );

    event SecurityDepositRefunded(
        uint256 agreementId,
        address tenant,
        uint256 amount
    );

    function createAgreement(
        address _tenant,
        uint256 _rentAmount,
        uint256 _securityDeposit,
        uint256 _duration
    ) public {

        require(_tenant != address(0), "Invalid tenant");
        require(_tenant != msg.sender, "Invalid tenant");
        require(_rentAmount > 0, "Rent must be greater than zero");
        require(_securityDeposit > 0, "Deposit must be greater than zero");
        require(_duration > 0, "Duration must be greater than zero");

        agreementCount++;

        agreements[agreementCount] = Agreement(
            msg.sender,
            _tenant,
            _rentAmount,
            _securityDeposit,
            _duration,
            true,
            false,
            false
        );

        emit AgreementCreated(
            agreementCount,
            msg.sender,
            _tenant
        );
    }

    function paySecurityDeposit(uint256 _agreementId)
        public
        payable
    {
        Agreement storage agreement = agreements[_agreementId];

        require(_agreementId > 0 && _agreementId <= agreementCount, "Agreement not found");
        require(msg.sender == agreement.tenant, "Only tenant can pay");
        require(agreement.isActive, "Agreement inactive");
        require(!agreement.depositPaid, "Deposit already paid");
        require(msg.value == agreement.securityDeposit, "Incorrect deposit amount");

        agreement.depositPaid = true;

        emit SecurityDepositPaid(
            _agreementId,
            msg.sender,
            msg.value
        );
    }

    function refundSecurityDeposit(uint256 _agreementId) public {
        Agreement storage agreement = agreements[_agreementId];

        require(_agreementId > 0 && _agreementId <= agreementCount, "Agreement not found");
        require(msg.sender == agreement.landlord, "Only landlord can refund");
        require(agreement.depositPaid, "Deposit not paid");
        require(!agreement.depositRefunded, "Already refunded");

        agreement.depositRefunded = true;
        agreement.isActive = false;

        (bool success, ) = payable(agreement.tenant).call{
            value: agreement.securityDeposit
        }("");

        require(success, "Refund transfer failed");

        emit SecurityDepositRefunded(
            _agreementId,
            agreement.tenant,
            agreement.securityDeposit
        );
    }
}
