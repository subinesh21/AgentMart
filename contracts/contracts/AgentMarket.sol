// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract AgentMarket is Ownable, ReentrancyGuard {
    
    event AgentPurchased(
        address indexed buyer,
        uint256 indexed agentId,
        uint256 amount,
        uint256 timestamp
    );

    event AgentPriceUpdated(
        uint256 indexed agentId,
        uint256 oldPrice,
        uint256 newPrice
    );

    event Withdrawal(
        address indexed recipient,
        uint256 amount
    );

    mapping(uint256 => uint256) public agentPrices;
    mapping(uint256 => bool) public agentExists;
    mapping(address => mapping(uint256 => bool)) public hasPurchased;
    
    uint256 public totalAgents;
    uint256 public totalRevenue;
    uint256 public platformFeePercent = 5;

    constructor() Ownable(msg.sender) {
        // msg.sender is passed as the initial owner
    }

    function registerAgent(uint256 agentId, uint256 price) external onlyOwner {
        require(!agentExists[agentId], "Agent already exists");
        require(price > 0, "Price must be greater than 0");

        agentExists[agentId] = true;
        agentPrices[agentId] = price;
        totalAgents++;

        emit AgentPriceUpdated(agentId, 0, price);
    }

    function updateAgentPrice(uint256 agentId, uint256 newPrice) external onlyOwner {
        require(agentExists[agentId], "Agent does not exist");
        require(newPrice > 0, "Price must be greater than 0");

        uint256 oldPrice = agentPrices[agentId];
        agentPrices[agentId] = newPrice;

        emit AgentPriceUpdated(agentId, oldPrice, newPrice);
    }

    function purchase(uint256 agentId) external payable nonReentrant {
        require(agentExists[agentId], "Agent does not exist");
        
        uint256 price = agentPrices[agentId];
        require(msg.value >= price, "Insufficient payment");

        hasPurchased[msg.sender][agentId] = true;
        totalRevenue += msg.value;

        emit AgentPurchased(
            msg.sender,
            agentId,
            msg.value,
            block.timestamp
        );

        if (msg.value > price) {
            uint256 refund = msg.value - price;
            (bool refundSuccess, ) = payable(msg.sender).call{value: refund}("");
            require(refundSuccess, "Refund failed");
        }
    }

    function hasUserPurchased(address user, uint256 agentId) external view returns (bool) {
        return hasPurchased[user][agentId];
    }

    function getAgentPrice(uint256 agentId) external view returns (uint256) {
        require(agentExists[agentId], "Agent does not exist");
        return agentPrices[agentId];
    }

    function setPlatformFee(uint256 newFeePercent) external onlyOwner {
        require(newFeePercent <= 100, "Fee cannot exceed 100%");
        platformFeePercent = newFeePercent;
    }

    function withdraw(address payable recipient) external onlyOwner nonReentrant {
        require(recipient != address(0), "Invalid recipient");
        
        uint256 balance = address(this).balance;
        require(balance > 0, "No funds to withdraw");

        (bool success, ) = recipient.call{value: balance}("");
        require(success, "Withdrawal failed");

        emit Withdrawal(recipient, balance);
    }

    function getBalance() external view returns (uint256) {
        return address(this).balance;
    }

    receive() external payable {}
}
