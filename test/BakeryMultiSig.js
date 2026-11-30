import { expect } from "chai";
import { network } from "hardhat";

const { ethers } = await network.create();

describe("BakeryMultiSig", function () {
  let wallet, katniss, peeta, haymitch, vendor, outsider, owners;
  const amount = ethers.parseEther("0.001");

  beforeEach(async function () {
    [katniss, peeta, haymitch, vendor, outsider] = await ethers.getSigners();
    owners = [katniss.address, peeta.address, haymitch.address];
    wallet = await ethers.deployContract("BakeryMultiSig", [owners]);
  });

  it("records the three owners and fixes the threshold at two", async function () {
    for (const [index, owner] of owners.entries()) {
      expect(await wallet.owners(index)).to.equal(owner);
      expect(await wallet.isOwner(owner)).to.equal(true);
    }
    expect(await wallet.REQUIRED_CONFIRMATIONS()).to.equal(2n);
  });

  it("rejects duplicate and zero owners", async function () {
    const factory = await ethers.getContractFactory("BakeryMultiSig");
    await expect(factory.deploy([owners[0], owners[0], owners[2]]))
      .to.be.revertedWithCustomError(factory, "DuplicateOwner");
    await expect(factory.deploy([owners[0], ethers.ZeroAddress, owners[2]]))
      .to.be.revertedWithCustomError(factory, "InvalidOwner");
  });

  it("records approvals, honors revocation, then pays once after two approvals", async function () {
    await expect(katniss.sendTransaction({ to: await wallet.getAddress(), value: amount }))
      .to.emit(wallet, "Deposit").withArgs(katniss.address, amount);
    await expect(wallet.submit(vendor.address, amount))
      .to.emit(wallet, "Submitted").withArgs(0n, katniss.address, vendor.address, amount);
    expect(await wallet.paymentCount()).to.equal(1n);
    expect((await wallet.payments(0)).confirmations).to.equal(0n);
    await expect(wallet.confirm(0)).to.emit(wallet, "Confirmed").withArgs(0n, katniss.address);
    await wallet.connect(peeta).confirm(0);
    await expect(wallet.connect(peeta).revoke(0)).to.emit(wallet, "Revoked").withArgs(0n, peeta.address);
    expect(await wallet.confirmed(0, peeta.address)).to.equal(false);
    expect((await wallet.payments(0)).confirmations).to.equal(1n);
    await expect(wallet.execute(0)).to.be.revertedWithCustomError(wallet, "NotEnoughConfirmations");
    await wallet.connect(haymitch).confirm(0);
    const balanceBefore = await ethers.provider.getBalance(vendor.address);
    await expect(wallet.execute(0)).to.emit(wallet, "Executed").withArgs(0n, katniss.address);
    expect(await ethers.provider.getBalance(vendor.address)).to.equal(balanceBefore + amount);
    expect(await ethers.provider.getBalance(await wallet.getAddress())).to.equal(0n);
    expect((await wallet.payments(0)).executed).to.equal(true);
    for (const action of ["confirm", "revoke", "execute"]) {
      await expect(wallet[action](0)).to.be.revertedWithCustomError(wallet, "AlreadyExecuted");
    }
  });

  it("rejects outsiders, invalid proposals, unknown payments and duplicate approvals", async function () {
    await expect(wallet.submit(ethers.ZeroAddress, amount)).to.be.revertedWithCustomError(wallet, "InvalidPayment");
    await expect(wallet.submit(vendor.address, 0)).to.be.revertedWithCustomError(wallet, "InvalidPayment");
    await expect(wallet.confirm(0)).to.be.revertedWithCustomError(wallet, "UnknownPayment");
    await expect(wallet.connect(outsider).submit(vendor.address, amount)).to.be.revertedWithCustomError(wallet, "NotOwner");
    await wallet.submit(vendor.address, amount);
    for (const action of ["confirm", "revoke", "execute"]) {
      await expect(wallet.connect(outsider)[action](0)).to.be.revertedWithCustomError(wallet, "NotOwner");
    }
    await expect(wallet.revoke(0)).to.be.revertedWithCustomError(wallet, "NoConfirmation");
    await wallet.confirm(0);
    await expect(wallet.confirm(0)).to.be.revertedWithCustomError(wallet, "AlreadyConfirmed");
    expect((await wallet.payments(0)).confirmations).to.equal(1n);
  });

  it("keeps an approved payment pending until the wallet has enough ETH", async function () {
    await wallet.submit(vendor.address, amount);
    await wallet.confirm(0);
    await wallet.connect(peeta).confirm(0);
    await expect(wallet.execute(0)).to.be.revertedWithCustomError(wallet, "InsufficientBalance");
    expect((await wallet.payments(0)).executed).to.equal(false);
  });
});
