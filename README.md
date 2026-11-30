# Task 7 — Shared Bakery Treasury

Katniss, Peeta, and Haymitch opened a bakery and pool their money in a shared treasury. To keep any one of them from blowing the budget on a third oven, every payment needs approval from two of the three owners. An owner can withdraw their approval before the payment goes through. If Haymitch goes on vacation again or loses access to his account, Katniss and Peeta can keep paying the bills without having to pull the money out in a hurry. If two owners lose access, no new payments can go through: this version doesn’t allow owners to be replaced.

Anyone can deposit ETH into the treasury. When proposing a payment, an owner specifies the amount and the supplier’s wallet address. Once two owners approve the proposal, one of the owners takes a separate step to send the payment. If there isn’t enough ETH, the proposal stays open until more funds are deposited. Once the transfer succeeds, the same proposal can’t be paid twice.

## Base Sepolia demonstration

### Treasury contract and deployment

- **Treasury contract.** The address page shows the treasury's balance and transaction history on Base Sepolia. [View the treasury on BaseScan](https://sepolia.basescan.org/address/0x331F6218a5d8e1f7C9Efa654599BE70803B62391)
- **Deployment.** Katniss created the treasury contract. The transaction receipt reports **Success** and identifies the contract that was created. [View the deployment transaction](https://sepolia.basescan.org/tx/0x3ce0a756383bd0ef779ce1b1a7ebf2002e5baf2b472c7c3313c23fc2a7015aa2)

![BaseScan deployment receipt showing Success and the full treasury contract address.](screenshots/deployment-basescan.jpg)

*Deployment screenshot. The Success badge confirms the deployment. The From field shows Katniss's address, and the To field shows the new treasury contract.*

### Request #0 — Flour supplier payment

Katniss requested **0.001 test ETH** for flour. She and Peeta approved the request, then Peeta executed it. [View the supplier's wallet](https://sepolia.basescan.org/address/0x7f6123B94Fa42A37ed15916F5C8f1c835469011D)

| BaseScan record | What it proves |
| --- | --- |
| [Request submitted](https://sepolia.basescan.org/tx/0xa3ee8d8030364daef0fdd0145454e190bc69157cc9e2623302293f6b933b8a65) | Katniss recorded request #0 with the supplier's address and a payment amount of 0.001 test ETH. |
| [First approval](https://sepolia.basescan.org/tx/0x205578b9182b113e9edf2b237bea37edbddc093a6d884b56f2e0f78f8dbeacd1) | Katniss cast the first vote for request #0. One more owner approval was required. |
| [Second approval](https://sepolia.basescan.org/tx/0xa24784f23268cd49dfb6b72c836972e03b518e1403cf9aaea7f62909a890c52e) | Peeta cast the second vote for request #0, meeting the two-owner threshold. |
| [Payment executed](https://sepolia.basescan.org/tx/0x956d89957fb5bc88dbefbb66a561f1e75a336129557e6c3a1b568973a6d55632) | Peeta executed request #0. The treasury sent 0.001 test ETH to the supplier. |

![Bakery app showing request #0 paid with two approvals next to Peeta's connected MetaMask account.](screenshots/request-0-paid-and-request-1-after-revoke.png)

*Bakery app and wallet. The app on the left shows request #0 as Paid, with approvals from Katniss and Peeta. The MetaMask panel on the right shows Peeta as the connected account. Request #1 is Ready to Pay and still awaits execution.*

![BaseScan Internal Txns tab showing the treasury-to-supplier transfer of 0.001 ETH.](screenshots/request-0-transfer-basescan.jpg)

*Transfer screenshot. The Internal Txns row records 0.001 ETH moving from the treasury contract to the flour supplier. This is the transfer made when Peeta executed request #0.* [View the internal transfer](https://sepolia.basescan.org/tx/0x956d89957fb5bc88dbefbb66a561f1e75a336129557e6c3a1b568973a6d55632#internal)

### Request #1 — Revoking an approval

Peeta withdrew his vote on request #1. The approval count fell from three to two. Katniss and Haymitch still met the threshold, so the request remained **Ready to Pay**. [View Peeta's revocation](https://sepolia.basescan.org/tx/0x1ed9538a187a486d79842819f7593b0b96c4e377d4199c808938eccaad2db35d)

| Before revocation | After revocation |
| --- | --- |
| ![Bakery app and MetaMask before the revocation, with all three owners approving request #1.](screenshots/request-1-before-revoke.png) | ![Bakery app and MetaMask after the revocation, with Katniss and Haymitch approving request #1.](screenshots/request-0-paid-and-request-1-after-revoke.png) |
| The bakery app shows three approvals on request #1, and Peeta's MetaMask account is connected. | Peeta's checkmark is gone. Katniss and Haymitch still have two approvals on request #1. |
