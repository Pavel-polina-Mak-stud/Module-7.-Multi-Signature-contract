// SPDX-License-Identifier: MIT
pragma solidity 0.8.34;

/// @notice An ETH treasury with three fixed owners and a two-approval threshold.
contract BakeryMultiSig {
    error InvalidOwner();
    error DuplicateOwner();
    error NotOwner();
    error InvalidPayment();
    error UnknownPayment();
    error AlreadyExecuted();
    error AlreadyConfirmed();
    error NoConfirmation();
    error NotEnoughConfirmations();
    error InsufficientBalance();
    error TransferFailed();

    event Deposit(address indexed sender, uint256 amount);
    event Submitted(uint256 indexed id, address indexed owner, address indexed recipient, uint256 amount);
    event Confirmed(uint256 indexed id, address indexed owner);
    event Revoked(uint256 indexed id, address indexed owner);
    event Executed(uint256 indexed id, address indexed owner);

    struct Payment {
        address payable recipient;
        uint256 amount;
        uint256 confirmations;
        bool executed;
    }

    uint256 public constant REQUIRED_CONFIRMATIONS = 2;
    address[3] public owners;
    mapping(address => bool) public isOwner;
    Payment[] public payments;
    mapping(uint256 => mapping(address => bool)) public confirmed;

    constructor(address[3] memory initialOwners) {
        for (uint256 i; i < initialOwners.length; ++i) {
            address owner = initialOwners[i];
            if (owner == address(0) || owner == address(this)) revert InvalidOwner();
            if (isOwner[owner]) revert DuplicateOwner();
            owners[i] = owner;
            isOwner[owner] = true;
        }
    }

    modifier onlyOwner() {
        if (!isOwner[msg.sender]) revert NotOwner();
        _;
    }

    receive() external payable {
        emit Deposit(msg.sender, msg.value);
    }

    function paymentCount() external view returns (uint256) {
        return payments.length;
    }

    function submit(address payable recipient, uint256 amount) external onlyOwner returns (uint256 id) {
        if (recipient == address(0) || recipient == address(this) || amount == 0) revert InvalidPayment();
        id = payments.length;
        payments.push(Payment(recipient, amount, 0, false));
        emit Submitted(id, msg.sender, recipient, amount);
    }

    function confirm(uint256 id) external onlyOwner {
        Payment storage payment = pendingPayment(id);
        if (confirmed[id][msg.sender]) revert AlreadyConfirmed();
        confirmed[id][msg.sender] = true;
        ++payment.confirmations;
        emit Confirmed(id, msg.sender);
    }

    function revoke(uint256 id) external onlyOwner {
        Payment storage payment = pendingPayment(id);
        if (!confirmed[id][msg.sender]) revert NoConfirmation();
        confirmed[id][msg.sender] = false;
        --payment.confirmations;
        emit Revoked(id, msg.sender);
    }

    function execute(uint256 id) external onlyOwner {
        Payment storage payment = pendingPayment(id);
        if (payment.confirmations < REQUIRED_CONFIRMATIONS) revert NotEnoughConfirmations();
        if (address(this).balance < payment.amount) revert InsufficientBalance();

        // Mark this payment before calling the recipient. A failed transfer rolls back the mark.
        payment.executed = true;
        (bool success, ) = payment.recipient.call{value: payment.amount}("");
        if (!success) revert TransferFailed();

        emit Executed(id, msg.sender);
    }

    function pendingPayment(uint256 id) private view returns (Payment storage payment) {
        if (id >= payments.length) revert UnknownPayment();
        payment = payments[id];
        if (payment.executed) revert AlreadyExecuted();
    }
}
