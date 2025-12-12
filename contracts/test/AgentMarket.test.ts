import { expect } from 'chai';
import { ethers } from 'hardhat';
import { AgentMarket } from '../typechain-types';
import { SignerWithAddress } from '@nomicfoundation/hardhat-ethers/signers';

describe('AgentMarket', function () {
  let agentMarket: AgentMarket;
  let owner: SignerWithAddress;
  let buyer: SignerWithAddress;
  let otherAccount: SignerWithAddress;

  const AGENT_ID = 1;
  const AGENT_PRICE = ethers.parseEther('0.001');

  beforeEach(async function () {
    [owner, buyer, otherAccount] = await ethers.getSigners();

    const AgentMarket = await ethers.getContractFactory('AgentMarket');
    agentMarket = await AgentMarket.deploy();
    await agentMarket.waitForDeployment();

    await agentMarket.registerAgent(AGENT_ID, AGENT_PRICE);
  });

  describe('Deployment', function () {
    it('Should set the right owner', async function () {
      expect(await agentMarket.owner()).to.equal(owner.address);
    });

    it('Should start with zero total revenue', async function () {
      expect(await agentMarket.totalRevenue()).to.equal(0);
    });
  });

  describe('Agent Registration', function () {
    it('Should register a new agent', async function () {
      const newAgentId = 2;
      const price = ethers.parseEther('0.002');

      await expect(agentMarket.registerAgent(newAgentId, price))
        .to.emit(agentMarket, 'AgentPriceUpdated')
        .withArgs(newAgentId, 0, price);

      expect(await agentMarket.agentExists(newAgentId)).to.be.true;
      expect(await agentMarket.agentPrices(newAgentId)).to.equal(price);
    });

    it('Should not allow duplicate agent registration', async function () {
      await expect(
        agentMarket.registerAgent(AGENT_ID, AGENT_PRICE)
      ).to.be.revertedWith('Agent already exists');
    });

    it('Should not allow non-owner to register agent', async function () {
      await expect(
        agentMarket.connect(buyer).registerAgent(99, AGENT_PRICE)
      ).to.be.reverted;
    });

    it('Should update agent price', async function () {
      const newPrice = ethers.parseEther('0.003');

      await expect(agentMarket.updateAgentPrice(AGENT_ID, newPrice))
        .to.emit(agentMarket, 'AgentPriceUpdated')
        .withArgs(AGENT_ID, AGENT_PRICE, newPrice);

      expect(await agentMarket.agentPrices(AGENT_ID)).to.equal(newPrice);
    });
  });

  describe('Purchase', function () {
    it('Should allow purchasing an agent', async function () {
      await expect(
        agentMarket.connect(buyer).purchase(AGENT_ID, { value: AGENT_PRICE })
      )
        .to.emit(agentMarket, 'AgentPurchased')
        .withArgs(buyer.address, AGENT_ID, AGENT_PRICE, await time.latest());

      expect(await agentMarket.hasPurchased(buyer.address, AGENT_ID)).to.be.true;
    });

    it('Should revert if payment is insufficient', async function () {
      const insufficientAmount = ethers.parseEther('0.0005');

      await expect(
        agentMarket.connect(buyer).purchase(AGENT_ID, { value: insufficientAmount })
      ).to.be.revertedWith('Insufficient payment');
    });

    it('Should refund excess payment', async function () {
      const excessAmount = ethers.parseEther('0.002');
      const buyerBalanceBefore = await ethers.provider.getBalance(buyer.address);

      const tx = await agentMarket.connect(buyer).purchase(AGENT_ID, { value: excessAmount });
      const receipt = await tx.wait();
      
      const gasUsed = receipt!.gasUsed * receipt!.gasPrice;
      const buyerBalanceAfter = await ethers.provider.getBalance(buyer.address);

      const expectedBalance = buyerBalanceBefore - AGENT_PRICE - gasUsed;
      expect(buyerBalanceAfter).to.be.closeTo(expectedBalance, ethers.parseEther('0.0001'));
    });

    it('Should not allow purchasing non-existent agent', async function () {
      await expect(
        agentMarket.connect(buyer).purchase(999, { value: AGENT_PRICE })
      ).to.be.revertedWith('Agent does not exist');
    });

    it('Should track total revenue', async function () {
      await agentMarket.connect(buyer).purchase(AGENT_ID, { value: AGENT_PRICE });
      expect(await agentMarket.totalRevenue()).to.equal(AGENT_PRICE);
    });
  });

  describe('Withdrawal', function () {
    beforeEach(async function () {
      await agentMarket.connect(buyer).purchase(AGENT_ID, { value: AGENT_PRICE });
    });

    it('Should allow owner to withdraw funds', async function () {
      const recipientBalanceBefore = await ethers.provider.getBalance(otherAccount.address);

      await expect(agentMarket.withdraw(otherAccount.address))
        .to.emit(agentMarket, 'Withdrawal')
        .withArgs(otherAccount.address, AGENT_PRICE);

      const recipientBalanceAfter = await ethers.provider.getBalance(otherAccount.address);
      expect(recipientBalanceAfter).to.equal(recipientBalanceBefore + AGENT_PRICE);
    });

    it('Should not allow non-owner to withdraw', async function () {
      await expect(
        agentMarket.connect(buyer).withdraw(buyer.address)
      ).to.be.reverted;
    });

    it('Should revert withdrawal with zero balance', async function () {
      await agentMarket.withdraw(owner.address);

      await expect(
        agentMarket.withdraw(owner.address)
      ).to.be.revertedWith('No funds to withdraw');
    });
  });

  describe('View Functions', function () {
    it('Should return correct agent price', async function () {
      expect(await agentMarket.getAgentPrice(AGENT_ID)).to.equal(AGENT_PRICE);
    });

    it('Should return contract balance', async function () {
      await agentMarket.connect(buyer).purchase(AGENT_ID, { value: AGENT_PRICE });
      expect(await agentMarket.getBalance()).to.equal(AGENT_PRICE);
    });

    it('Should check if user purchased agent', async function () {
      expect(await agentMarket.hasUserPurchased(buyer.address, AGENT_ID)).to.be.false;

      await agentMarket.connect(buyer).purchase(AGENT_ID, { value: AGENT_PRICE });

      expect(await agentMarket.hasUserPurchased(buyer.address, AGENT_ID)).to.be.true;
    });
  });
});

const time = {
  latest: async () => {
    const block = await ethers.provider.getBlock('latest');
    return block!.timestamp;
  },
};
