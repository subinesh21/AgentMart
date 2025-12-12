import { expect } from 'chai';
import { ethers } from 'hardhat';
import { AgentMarket } from '../typechain-types';
import { SignerWithAddress } from '@nomicfoundation/hardhat-ethers/signers';

/**
 * Gas usage analysis for AgentMarket contract
 * Run with: REPORT_GAS=true npm run test:gas
 */
describe('AgentMarket - Gas Usage Analysis', function () {
  let agentMarket: AgentMarket;
  let owner: SignerWithAddress;
  let buyer: SignerWithAddress;

  beforeEach(async function () {
    [owner, buyer] = await ethers.getSigners();

    const AgentMarket = await ethers.getContractFactory('AgentMarket');
    agentMarket = await AgentMarket.deploy();
    await agentMarket.waitForDeployment();
  });

  describe('Gas Benchmarks', function () {
    it('Register Agent', async function () {
      const tx = await agentMarket.registerAgent(1, ethers.parseEther('0.001'));
      const receipt = await tx.wait();
      console.log(`      Gas used for registerAgent: ${receipt!.gasUsed.toString()}`);
    });

    it('Update Agent Price', async function () {
      await agentMarket.registerAgent(1, ethers.parseEther('0.001'));
      
      const tx = await agentMarket.updateAgentPrice(1, ethers.parseEther('0.002'));
      const receipt = await tx.wait();
      console.log(`      Gas used for updateAgentPrice: ${receipt!.gasUsed.toString()}`);
    });

    it('Purchase Agent (first time)', async function () {
      await agentMarket.registerAgent(1, ethers.parseEther('0.001'));
      
      const tx = await agentMarket.connect(buyer).purchase(1, { value: ethers.parseEther('0.001') });
      const receipt = await tx.wait();
      console.log(`      Gas used for purchase (first): ${receipt!.gasUsed.toString()}`);
    });

    it('Purchase Agent (second time - same user)', async function () {
      await agentMarket.registerAgent(1, ethers.parseEther('0.001'));
      
      await agentMarket.connect(buyer).purchase(1, { value: ethers.parseEther('0.001') });
      
      const tx = await agentMarket.connect(buyer).purchase(1, { value: ethers.parseEther('0.001') });
      const receipt = await tx.wait();
      console.log(`      Gas used for purchase (repeat): ${receipt!.gasUsed.toString()}`);
    });

    it('Withdraw Funds', async function () {
      await agentMarket.registerAgent(1, ethers.parseEther('0.001'));
      await agentMarket.connect(buyer).purchase(1, { value: ethers.parseEther('0.001') });
      
      const tx = await agentMarket.withdraw(owner.address);
      const receipt = await tx.wait();
      console.log(`      Gas used for withdraw: ${receipt!.gasUsed.toString()}`);
    });

    it('Batch Register (5 agents)', async function () {
      let totalGas = 0n;

      for (let i = 1; i <= 5; i++) {
        const tx = await agentMarket.registerAgent(i, ethers.parseEther('0.001'));
        const receipt = await tx.wait();
        totalGas += receipt!.gasUsed;
      }

      console.log(`      Gas used for 5 agent registrations: ${totalGas.toString()}`);
      console.log(`      Average per agent: ${(totalGas / 5n).toString()}`);
    });

    it('Multiple Purchases (different users)', async function () {
      await agentMarket.registerAgent(1, ethers.parseEther('0.001'));

      const signers = await ethers.getSigners();
      let totalGas = 0n;

      for (let i = 0; i < 5; i++) {
        const tx = await agentMarket.connect(signers[i]).purchase(1, { value: ethers.parseEther('0.001') });
        const receipt = await tx.wait();
        totalGas += receipt!.gasUsed;
      }

      console.log(`      Gas used for 5 purchases: ${totalGas.toString()}`);
      console.log(`      Average per purchase: ${(totalGas / 5n).toString()}`);
    });
  });

  describe('Gas Optimization Suggestions', function () {
    it('Should consider gas savings', function () {
      console.log('\n      💡 Gas Optimization Tips:');
      console.log('      1. Use events sparingly - they cost gas');
      console.log('      2. Consider batch operations for multiple agents');
      console.log('      3. Minimize storage writes (SSTORE is expensive)');
      console.log('      4. Use uint256 instead of smaller uints when possible');
      console.log('      5. Pack storage variables efficiently');
      console.log('      6. Consider EIP-2929 for repeated storage access');
    });
  });
});
