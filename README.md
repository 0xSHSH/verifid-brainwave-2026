# VerifID

[![Checks](https://github.com/0xSHSH/verifid-brainwave-2026/actions/workflows/checks.yml/badge.svg)](https://github.com/0xSHSH/verifid-brainwave-2026/actions/workflows/checks.yml)

**Built for Brainwave 2026 · Blockchain + Communication Track**

VerifID helps students share a portfolio of projects, courses and awards. A recruiter can open a profile or scan a QR code and check whether the displayed details still match the record the student created.

**Status** · Working hackathon prototype. The default demo simulates Polygon transactions in MongoDB. The included [pitch deck](pitch-deck/VerifID_Brainwave2026.pptx) and [video scripts](demo/) describe the original pitch. This repository contains no confirmed live Amoy deployment.

[Setup guide](SETUP_GUIDE.md) · [Smart contract](contracts/contracts/CredentialStore.sol) · [Integration tests](backend/__tests__/integration.test.js)

## Walkthrough

### 1. Build a student portfolio

Register, choose **Add Credential**, enter a title, issuer and date, then save a draft. A draft can appear on the public profile before minting. Use fictional data. The example below shows two simulated records and one draft.

![Mira Shah's sample student dashboard with three credentials](docs/images/dashboard.png)

### 2. Share the profile

Mint a record, then choose **View Public Profile**. A visitor can run **Verify All Credentials** without signing in. The result counts only public minted records. The draft in this example stays outside the two checks.

![Public profile showing both minted records matching in demo mode](docs/images/profile.png)

### 3. Inspect one record

Open **Check this record** or scan the credential QR code. The API recomputes the SHA-256 hash from the current fields and checks that the saved hash exists in the selected record store. The single and bulk routes both require these checks to pass.

![Individual metadata match with a simulated blockchain notice](docs/images/verification.png)

## What a match means

| Input | Included in the check |
| --- | --- |
| Student account ID, title, issuer, UTC date and description | Yes. Text is trimmed and lowercased. Dates use day precision. |
| File contents, URL, tags and profile name | No. These are outside the metadata hash. |
| Issuer authorization, student identity or the truth of an award | No. Students enter their own claims. |

A student could enter an incorrect award and still produce a matching record. Confirm high-stakes claims with the issuer. The optional AI score is a profile summary and should never drive a hiring decision.

## Run locally

Use Node.js 22 and MongoDB 8. Follow the [first-run instructions](SETUP_GUIDE.md) to install dependencies and generate a JWT secret. Start these in separate terminals.

```sh
npm start --prefix backend
npm run dev --prefix frontend -- --strictPort
```

Open [localhost:5173](http://localhost:5173) and sign up. No wallet or paid API is needed for the local demo.

## Project layout

| Directory | Responsibility |
| --- | --- |
| [frontend](frontend/) | React, Vite and Tailwind UI for students and visitors |
| [backend](backend/) | Express, JWT authentication, MongoDB, QR codes, file uploads and optional Gemini integration |
| [contracts](contracts/) | Solidity CredentialStore, Hardhat tests and optional Polygon Amoy deployment tooling |
| [pitch-deck](pitch-deck/) | Original Brainwave 2026 presentation |

## Checks and limits

GitHub Actions builds the frontend, runs Jest with MongoDB and tests the contract on a local Hardhat network. The [test commands](SETUP_GUIDE.md#4-repeat-the-checks) cover concurrent mint attempts, changed metadata, QR generation and private profile access.

- Profiles and credentials default to public. The API supports visibility changes. Direct attachment URLs remain accessible to anyone who has them. Keep personal documents out of this demo.
- Simulated records survive restarts in the same database. A database administrator can change them. They provide no independent blockchain evidence.
- Before a production rollout, add issuer authorization, revocation, private file access, attachment integrity checks and reliable transaction recovery. Validate external providers separately.

Released under the [MIT License](LICENSE).


---

If you found this repository useful, you can support [Shanmukh Sharma’s open-source work](https://buymeacoffee.com/shanmukhsharma).

[![Buy me a coffee](https://img.shields.io/badge/Buy_me_a_coffee-FFDD00?style=flat-square&logo=buymeacoffee&logoColor=000000)](https://buymeacoffee.com/shanmukhsharma)
