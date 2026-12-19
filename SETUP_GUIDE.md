# Running VerifID

Use Node.js 22, npm and a local MongoDB instance. Run commands from the repository root in a POSIX shell. No wallet, AI account or cloud storage is required for the demo.

## 1. Prepare a fresh checkout

```sh
npm ci --prefix backend
npm ci --prefix frontend
npm ci --prefix contracts
node -e 'const fs=require("node:fs"); const secret=require("node:crypto").randomBytes(32).toString("hex"); fs.writeFileSync("backend/.env",fs.readFileSync("backend/.env.example","utf8").replace("JWT_SECRET=","JWT_SECRET="+secret),{flag:"wx"})'
```

The last command refuses to overwrite existing settings. If you already have a backend environment file, check its MongoDB URI and JWT secret. Leave PRIVATE_KEY and CONTRACT_ADDRESS empty for the simulation.

If you need a local database, Docker can run one bound to loopback.

```sh
docker run -d --name verifid-db -p 127.0.0.1:27017:27017 -v verifid-data:/data/db mongo:8.0
```

On later runs use `docker start verifid-db`. The named volume retains data.

## 2. Start the API and web client

Run each command in a separate terminal.

```sh
npm start --prefix backend
```

```sh
npm run dev --prefix frontend -- --strictPort
```

Open [the frontend](http://localhost:5173). Check [API health](http://localhost:5000/health) if registration fails. Vite proxies /api to port 5000. A different web origin requires updating FRONTEND_URL in backend/.env before creating records. QR codes contain this origin, so localhost links only work on the same machine.

## 3. Optional services

| Service | Configuration and effect |
| --- | --- |
| Gemini | GEMINI_API_KEY enables suggested tags and profile summaries. This sends credential text to an external provider. Use fictional examples. |
| Cloudinary | Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET together. Otherwise files go to backend/uploads. Both paths produce shareable URLs. |
| Polygon Amoy | Use a separate database for live testnet experiments. Compile with `npm run compile --prefix contracts`. Supply a testnet-only signer, AMOY_RPC_URL and the address of an independently deployed CredentialStore in backend/.env as PRIVATE_KEY, AMOY_RPC_URL and CONTRACT_ADDRESS. Confirm chain ID 80002 before minting. Testnet writes require gas and persist publicly. |

Hardhat reads contracts/.env separately. Never put secrets in VITE variables, screenshots or commits. Restart the backend after changing configuration. Switching modes does not migrate simulated records to Polygon.

## 4. Repeat the checks

```sh
TEST_MONGODB_URI=mongodb://127.0.0.1:27017 npm test --prefix backend
npm test --prefix contracts
npm run build --prefix frontend
```

The integration suite creates and removes a uniquely named test database. Use a local test server. Without TEST_MONGODB_URI, Jest skips those four checks. Hardhat uses its own local network and may download the compiler on first use.
