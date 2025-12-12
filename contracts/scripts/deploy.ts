import { ethers } from 'hardhat';
import fs from 'fs';
import path from 'path';

async function main() {
  console.log('🚀 Deploying AgentMarket contract...');

  const [deployer] = await ethers.getSigners();
  console.log('Deploying with account:', deployer.address);

  const balance = await ethers.provider.getBalance(deployer.address);
  console.log('Account balance:', ethers.formatEther(balance), 'ETH');

  const AgentMarket = await ethers.getContractFactory('AgentMarket');
  const agentMarket = await AgentMarket.deploy();
  
  await agentMarket.waitForDeployment();
  const address = await agentMarket.getAddress();

  console.log('✅ AgentMarket deployed to:', address);

  console.log('\n📝 Registering sample agents...');
  
  const sampleAgents = [
    { id: 1, price: ethers.parseEther('0.001') },
    { id: 2, price: ethers.parseEther('0.002') },
    { id: 3, price: ethers.parseEther('0.0015') },
  ];

  for (const agent of sampleAgents) {
    const tx = await agentMarket.registerAgent(agent.id, agent.price);
    await tx.wait();
    console.log(`  ✓ Agent ${agent.id} registered with price ${ethers.formatEther(agent.price)} ETH`);
  }

  const contractsDir = path.join(__dirname, '../abi');
  if (!fs.existsSync(contractsDir)) {
    fs.mkdirSync(contractsDir, { recursive: true });
  }

  const artifact = await ethers.artifacts.readArtifact('AgentMarket');
  
  const contractData = {
    address: address,
    abi: artifact.abi,
    network: (await ethers.provider.getNetwork()).name,
    chainId: (await ethers.provider.getNetwork()).chainId.toString(),
    deployer: deployer.address,
    deployedAt: new Date().toISOString(),
  };

  fs.writeFileSync(
    path.join(contractsDir, 'AgentMarket.json'),
    JSON.stringify(contractData, null, 2)
  );

  console.log('\n💾 Contract ABI saved to contracts/abi/AgentMarket.json');
  
  console.log('\n📋 Add this to your .env file:');
  console.log(`CONTRACT_ADDRESS=${address}`);
  console.log(`NETWORK=${(await ethers.provider.getNetwork()).name}`);

  console.log('\n🔍 To verify on Etherscan, run:');
  console.log(`npx hardhat verify --network ${(await ethers.provider.getNetwork()).name} ${address}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
