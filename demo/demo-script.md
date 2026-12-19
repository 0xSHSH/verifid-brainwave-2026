# 🎬 VerifID — 2-Minute Demo Video Script

**Format:** Screen recording + voiceover
**Target length:** 1:50 – 2:10
**Tools:** OBS Studio / Loom for recording, your own voice for narration

---

## Pre-Recording Checklist

- [ ] Demo account created (`demo` / pre-loaded with 5-6 minted credentials)
- [ ] Backend running — either in Demo Mode (zero setup) or with the contract deployed to Polygon Amoy testnet
- [ ] At least 2 credentials already minted with visible TX hashes
- [ ] One credential left in "draft" state for the live mint demo
- [ ] Browser zoomed to 100%, dark mode on, no extra tabs/bookmarks bar visible
- [ ] Tab 1: Dashboard (logged in as demo user)
- [ ] Tab 2: `/u/demo` public profile (open in incognito, ready to switch to)
- [ ] Polygonscan tab ready to paste TX hash into
- [ ] Practice run-through at least 3 times before recording

---

## SCRIPT

### [00:00 – 00:15] Hook — The Problem

**Visual:** Screen recording starts on a generic certificate PDF. Open it in Preview/Acrobat.

> "Imagine you're a recruiter, and a candidate sends you this certificate."

**Action:** Quickly open the file in an image editor (or just say it / show a pre-edited "Photoshopped" version side-by-side).

> "Looks real, right? I just edited the placement and date on this in under a minute. This is the problem with every credential today — PDFs, screenshots, LinkedIn posts. Nothing here is actually verifiable. This is VerifID."

**Action:** Cut to VerifID landing page (`/`). Let it sit for 2 seconds — show the hero text "Your Skills. On-Chain. Unbreakable."

---

### [00:15 – 00:35] Student Flow — Adding & Minting a Credential

**Visual:** Logged-in dashboard (`/dashboard`)

> "I'm a student. I log into my VerifID dashboard — here's my credential portfolio so far."

**Action:** Point to the existing minted credentials with green "Verified ✓" badges.

> "I just won first place at Brainwave 2026, so let's add that."

**Action:** Click "Add Credential" → fill in the form quickly:
- Title: `Brainwave 2026 — 1st Place`
- Issuer: `Devpost`
- Date: today's date
- Description: short one-liner

> "Title, issuer, date, a short description — and I can attach my certificate file."

**Action:** Click through Upload step (skip or quickly upload a sample file) → Preview → Save.

> "VerifID generates a SHA-256 hash from this metadata — that hash is what gets written to the blockchain."

---

### [00:35 – 00:55] The Mint — Core Wow Moment

**Visual:** On the "Ready to Mint" screen.

> "Now watch this. I click 'Mint to Blockchain.'"

**Action:** Click the Mint button. Show the loading spinner ("Minting to Polygon...").

> "VerifID is writing this credential's hash to a smart contract on the Polygon network — Amoy testnet for this demo, but the same contract works on mainnet for about a tenth of a cent."

**Action:** Wait for confirmation toast ("Minted! ⛓️ Confirmed on-chain"). Show the TX hash appear on the credential card.

> "Confirmed in just a few seconds. This transaction hash is permanent proof — timestamped, signed, and immutable."

**Action:** Click the external-link icon → Polygonscan opens showing the real transaction.

> "Here's the actual transaction on Polygonscan. Anyone — anywhere — can verify this independently of VerifID's servers."

---

### [00:55 – 01:20] Recruiter Flow — Public Profile & Verification

**Visual:** Switch to the public profile tab (`/u/demo`).

> "Now let's switch hats — I'm a recruiter. The candidate just sent me this link: verifid.app/u/demo. No account needed."

**Action:** Scroll through the public profile — show the AI Trust Score, the list of credentials with green badges.

> "I see their full portfolio — hackathon wins, certifications, projects — each one independently verifiable. There's even an AI-generated Trust Score analyzing the whole profile."

**Action:** Click "Verify All."

> "I'll click 'Verify All.' This queries the Polygon blockchain directly for every credential — "

**Action:** Show the verification results list populate with green checkmarks.

> " — and every single one checks out. Verified, on-chain, in seconds. No emails to the university. No waiting."

---

### [01:20 – 01:45] The Tamper Demo — THE Wow Moment

> "But here's the part that really matters. What happens if someone tries to fake one of these?"

**Action:** (Pre-arranged) Open a second browser tab or admin view showing a credential whose underlying metadata was altered after minting — OR narrate over a prepared "tampered" demo credential that shows a red "Tampered ✗" badge when verified.

> "I've taken this credential and changed its title after it was minted — say, from 'Finalist' to 'Winner.' Now when I click verify..."

**Action:** Click verify on the tampered credential → show the red "✗ Verification Failed" result.

> "...VerifID recomputes the hash from the current data, compares it to what's on-chain, and they don't match. Verification fails — instantly. The hash doesn't lie, and neither does the blockchain."

---

### [01:45 – 02:05] Close

**Visual:** Return to the landing page or public profile, QR code visible.

> "VerifID doesn't ask you to trust us — it asks you to trust mathematics. Every credential is hashed, anchored to Polygon, and verifiable by anyone, forever. Open source, student-built, and ready to scale to millions of credentials at a fraction of a cent each."

**Action:** Show QR code on screen.

> "Scan this, or visit the link, and check it yourself. This is VerifID — your skills, on-chain, unbreakable. Thank you."

**[END — Fade to VerifID logo + GitHub/demo URL card]**

---

## B-Roll / Cutaway Shots (optional, record separately)

- Close-up of the architecture diagram from the pitch deck (Slide 5)
- Smart contract code scrolling in VS Code (`CredentialStore.sol`)
- Terminal showing `npx hardhat run scripts/deploy.js --network amoy` output with the deployed address
- Mobile view of the public profile (responsive design)

---

## Recording Tips

1. **Record in 1080p minimum**, 16:9. Use a clean browser profile with no extensions visible.
2. **Practice the narration separately first** — write it out, time yourself, then record screen + voice together once comfortable.
3. **Pre-load slow operations.** Blockchain confirmations can take a few seconds — either let it play naturally once (it's part of the wow factor) or speed up that segment 2x in post if it drags.
4. **Have a backup tampered credential ready** — don't actually edit live database data on camera; pre-seed a second demo account with one intentionally mismatched credential so the "Tampered ✗" result is guaranteed to show correctly.
5. **Keep cursor movements deliberate** — slow down, pause on important elements (TX hash, green badges, Trust Score) for at least 1-2 seconds so viewers can read them.
6. **Export captions/subtitles** if possible — many judges watch with sound off first.
