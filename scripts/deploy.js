const hre = require("hardhat");

async function main() {
  const [deployer, oracle, treasury] = await hre.ethers.getSigners();

  console.log("Deployer:", deployer.address);
  console.log("Oracle:  ", oracle.address);
  console.log("Treasury:", treasury.address);

  // MockToken
  const MockToken = await hre.ethers.getContractFactory("MockToken");
  const token = await MockToken.deploy();
  await token.waitForDeployment();
  console.log("MockToken:", await token.getAddress());

  // TicketProvider
  const TicketProvider = await hre.ethers.getContractFactory("TicketProvider");
  const provider = await TicketProvider.deploy(deployer.address);
  await provider.waitForDeployment();
  console.log("TicketProvider:", await provider.getAddress());

  // CompanyFunding
  const CompanyFunding = await hre.ethers.getContractFactory("CompanyFunding");
  const funding = await CompanyFunding.deploy(
    await token.getAddress(),
    deployer.address
  );
  await funding.waitForDeployment();
  console.log("CompanyFunding:", await funding.getAddress());

  // TicketMarketplace
  const TicketMarketplace = await hre.ethers.getContractFactory("TicketMarketplace");
  const marketplace = await TicketMarketplace.deploy(
    await token.getAddress(),
    deployer.address,
    treasury.address,
    await provider.getAddress()
  );
  await marketplace.waitForDeployment();
  console.log("TicketMarketplace:", await marketplace.getAddress());

  // UserDelayInsurance
  const UserDelayInsurance = await hre.ethers.getContractFactory("UserDelayInsurance");
  const insurance = await UserDelayInsurance.deploy(
    await token.getAddress(),
    deployer.address,
    await provider.getAddress(),
    await funding.getAddress(),
    oracle.address
  );
  await insurance.waitForDeployment();
  console.log("UserDelayInsurance:", await insurance.getAddress());

  // Grant INSURANCE_ROLE
  const role = await funding.INSURANCE_ROLE();
  await funding.grantRole(role, await insurance.getAddress());

  console.log("\n=== ETL CONFIG ===");
  console.log("TOKEN_ADDRESS =", await token.getAddress());
  console.log("TICKET_PROVIDER_ADDRESS =", await provider.getAddress());
  console.log("COMPANY_FUNDING_ADDRESS =", await funding.getAddress());
  console.log("TICKET_MARKETPLACE_ADDRESS =", await marketplace.getAddress());
  console.log("USER_DELAY_INSURANCE_ADDRESS =", await insurance.getAddress());
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
