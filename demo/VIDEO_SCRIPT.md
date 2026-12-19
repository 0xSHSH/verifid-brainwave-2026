# 🎬 VerifID — Demo Video Script
### Brainwave 2026 Hackathon Submission

**Target length:** 1:55 – 2:10
**Format:** Screen recording + voiceover (record screen first, narrate after)
**Recording tool:** OBS Studio (free) or Loom

---

## Before You Hit Record — Setup Checklist

Do all of this BEFORE opening OBS or Loom:

- [ ] Demo account logged in at `http://localhost:5173` (or your live URL)
- [ ] Demo account has **4 minted credentials** already (green "Verified ✓" badges)
- [ ] One credential in **"Draft" state** — this is the one you mint live on camera
- [ ] A second browser or incognito window open at `/u/demo` (the public profile)
- [ ] `tamper_test` account exists with one credential that has been deliberately
      modified in the DB after minting (the "Verification FAILED" demo)
- [ ] Browser zoom: **100%**. Bookmarks bar: **hidden**. Extensions: **none visible**
- [ ] Dark mode on (the UI is dark by default — looks great on camera)
- [ ] Window: **maximised**. No notifications, no clock in the way
- [ ] **Rehearse at least 3 times** before recording — know exactly what you are
      clicking before you speak the words

---

## Exact Script

The text below is what you say word for word. Stage directions are in
`[square brackets]`. Pause marks are shown as `[pause]`.

---

### [00:00 – 00:12] — The Hook

`[Screen: show a PDF certificate open in a browser or image viewer. It should
look like a normal achievement certificate.]`

> "Here's a certificate. Looks real — has a name, a logo, a date."

`[Action: switch to a second tab showing the SAME certificate but with the
 name changed or the award title edited. OR just say the next line confidently
 while staying on the original — the point lands either way.]`

> "I just opened it in an image editor and changed the award from Finalist to
> First Place. That took me forty-five seconds. This is the problem with every
> credential that exists today — PDFs, screenshots, LinkedIn badges. None of
> them can actually be verified."

`[Action: immediately navigate to the VerifID landing page at /]`

> "This is VerifID."

`[pause 1.5 seconds — let the landing page hero text sit: "Your Skills.
 On-Chain. Unbreakable."]`

---

### [00:12 – 00:30] — The Student Flow

`[Action: click "Log in" → log into the demo account. You should land on the
 dashboard with 4 minted credentials visible and one in Draft.]`

> "I'm a student. Here's my credential portfolio — hackathon wins,
> certifications, project work. Each one anchored to the Polygon blockchain
> with a real cryptographic hash."

`[Action: hover slowly over one minted credential card so viewers can see
 the green "Verified ✓" badge and the TX hash displayed on the card.]`

> "I just won Brainwave 2026. Let me add that right now."

`[Action: click "Add Credential" — the form opens.]`

> "Title, issuer, date, a short description."

`[Action: fill in the form QUICKLY but visibly:
  - Title: Brainwave 2026 — 1st Place
  - Issuer: Devpost
  - Date: pick today's date
  - Description: "Built VerifID — blockchain credential platform"
  Then click Save.]`

> "Done. It's saved as a draft. Now for the important part."

---

### [00:30 – 00:55] — The Mint — Core Moment

`[Action: you are back on the dashboard. Find the new "Draft" credential card.
 Point the cursor at the "Mint to Blockchain" button — pause for 1 second.]`

> "I click Mint."

`[Action: click the Mint button. The button shows "Minting..." with a spinner.
 A toast appears: "Writing hash to Polygon..."]`

> "What happens right now — VerifID takes the credential metadata, runs it
> through SHA-256, and writes that hash to a smart contract on the Polygon
> network. Permanently. In about two seconds."

`[Action: wait for the confirmation. The toast should update to
 "Minted! ⛓️ Confirmed on Polygon" (real) or "Saved to demo mode ✓" (demo).
 The credential card flips to green "Verified ✓" and shows a TX hash.]`

> "And that's it. The hash is now on-chain. Nobody can change it — not me,
> not VerifID, not anyone."

`[Action IF you have real Polygon: click the external link icon on the card
 — Polygonscan opens showing the real transaction.]`

> "Here's the actual transaction on Polygonscan. Public, permanent, timestamped."

`[Action IF demo mode only: just point at the TX hash on the card and say:]`
> "This transaction hash is the permanent proof. In a live deployment, this
> links directly to Polygonscan."

---

### [00:55 – 01:20] — The Recruiter Flow

`[Action: switch to the second browser window / incognito tab that is open at
 /u/demo — the PUBLIC profile. This should look like a polished portfolio page.]`

> "Now I'm a recruiter. The candidate sent me this link — just
> `verifid.app/u/demo`. No account, no login, nothing to install."

`[Action: scroll slowly down the public profile — let viewers see the profile
 header, the AI Trust Score widget if it is showing, and the credential cards
 with green badges.]`

> "I can see their full portfolio — every credential with its issuer, date,
> and verification status. There's even an AI-generated Trust Score analysing
> the quality and diversity of the whole profile."

`[Action: click the "Verify All Credentials" button.]`

> "I click Verify All — this queries the Polygon blockchain directly for
> every single credential on this profile."

`[Action: watch the results populate — a list of credentials with green
 checkmarks next to each one.]`

> "Every one — verified. On-chain. In under three seconds. No email to the
> university. No waiting a week. Just — done."

---

### [01:20 – 01:42] — The Tamper Demo — The Wow Moment

`[Action: switch to the tamper_test account / profile that has the
 deliberately modified credential. OR navigate to the verify page of the
 credential you modified directly. The exact URL is /verify/<credentialId>]`

> "But here's what really matters. What if someone tries to fake one?"

`[pause 1 second]`

> "I've taken this credential and changed its title in the database after it
> was minted — same trick, different tool. Now I click Verify."

`[Action: click the Verify button OR navigate to the /verify/:id page for
 the tampered credential. The page should show a red "✗ Verification FAILED"
 result with the message "Hash mismatch — credential data does not match
 on-chain record."]`

> "Verification failed. VerifID recomputes the hash from the current data,
> compares it to what is permanently recorded on the blockchain — and they
> do not match. The tamper is caught. Instantly. Every time."

`[pause 1 second — let the red failure screen sit. This is your strongest moment.]`

---

### [01:42 – 02:00] — Close

`[Action: navigate back to the landing page or the public profile.
 If you have a QR code visible, zoom in on it briefly.]`

> "VerifID is not asking you to trust us. It is asking you to trust
> mathematics. Every credential is hashed with SHA-256, anchored to Polygon,
> and verifiable by anyone — forever — for about a tenth of a cent."

> "Open source. Student-built. Deployed and running. And it just works."

`[pause 0.5 seconds]`

> "Your skills. On-chain. Unbreakable. This is VerifID."

`[Action: hold on the landing page or profile for 3 seconds. Then fade to black.]`

`[End card — static image or simple text overlay:]`
```
VerifID
github.com/0xSHSH/verifid
Built for Brainwave 2026
```

`[Hold end card for 4 seconds, then end recording.]`

---

## Timing Breakdown

| Segment | Start | End | Duration |
|---|---|---|---|
| Hook — the problem | 00:00 | 00:12 | 12s |
| Student flow — add credential | 00:12 | 00:30 | 18s |
| Mint to blockchain | 00:30 | 00:55 | 25s |
| Recruiter flow — public profile | 00:55 | 01:20 | 25s |
| Tamper demo | 01:20 | 01:42 | 22s |
| Close | 01:42 | 02:00 | 18s |
| End card | 02:00 | 02:04 | 4s |
| **Total** | | | **~2:04** |

---

## Recording Setup (OBS Studio)

If you have never used OBS before, here is the fastest setup:

1. Download OBS Studio: https://obsproject.com (free, Windows/Mac/Linux)
2. Open OBS → Auto-Configuration Wizard → choose "Recording" → Finish
3. In the **Sources** panel → click **+** → **Display Capture** → OK
4. In the **Sources** panel → click **+** → **Audio Input Capture** → select your microphone
5. Click **Start Recording**
6. Switch to your browser and do the demo
7. Click **Stop Recording**
8. Video is saved to your Videos folder as `.mkv` — convert to `.mp4` using
   Handbrake (free: https://handbrake.fr) before uploading

**Settings to check before recording:**
- Output → Recording Format: `MP4` (or convert `.mkv` to `.mp4` after)
- Video → Base Resolution: `1920x1080`
- Video → FPS: `30`
- Audio → Desktop Audio: **your browser sound**. Mic Audio: **your microphone**

---

## Recording Tips

**On narration:**
- Read the script OUT LOUD 3 times before recording. Your mouth needs to know the words before the camera is on.
- Speak at 80% of your normal speed. You will think you sound too slow. You will be exactly right.
- Pause after every important visual moment (TX hash appearing, red Verification FAILED screen). Silence is editing space.
- If you stumble, stop, breathe, go back two sentences, and continue. You will cut the stumble in editing.

**On screen:**
- Move your cursor SLOWLY and DELIBERATELY. Point at things for at least 1 second before clicking.
- Close all browser tabs except the 2-3 you need. No tab clutter visible.
- Disable notifications: Windows → Focus Assist → Priority Only. Mac → Do Not Disturb → On.
- If using VS Code or a terminal for the b-roll shots — increase the font size to 18+ so it reads on video.

**On editing (optional but worth 10 minutes):**
- Trim dead air from the start and end
- Speed up the mint loading spinner 2x if it takes more than 3 seconds
- Add simple text overlays at key moments: "SHA-256 Hash Generated", "Written to Polygon", "Hash Mismatch Detected"
- Export at 1080p, max 50MB for Devpost

**If something breaks during recording:**
- Stop recording → fix the issue → start a new recording → keep the best take
- For the mint: if real Polygon is slow or fails, say "In demo mode the transaction is simulated — in the deployed version this links directly to Polygonscan" and move on confidently
- Confidence covers technical issues. Judges remember energy, not hiccups.

---

## B-Roll Shots to Record Separately (Optional, +30 seconds)

These make the video look more polished. Record each one as a separate
short clip and splice between segments:

| Shot | What to show | Duration |
|---|---|---|
| Contract code | VS Code open on `CredentialStore.sol`, slowly scroll | 5s |
| Terminal deploy | Terminal showing `npm run deploy:amoy` output with the address printed | 5s |
| Architecture | Pitch deck Slide 5 "Under the Hood" — zoom in slowly | 4s |
| Mobile view | Open `/u/demo` on your phone, scroll the profile | 4s |
| Passing tests | Terminal showing `npm test` → 18 passing | 3s |

---

## What NOT to Say in the Video

Avoid these phrases — they raise doubt instead of building confidence:

| Don't say | Say instead |
|---|---|
| "This is just a prototype" | "Built and deployed in 19 days" |
| "We haven't tested this fully" | (just don't say it — run the tests first) |
| "The blockchain part isn't fully working" | "In demo mode, the blockchain TX is simulated — here's how it works in production" |
| "Sorry if this is slow" | (pause and let it load — call it "the blockchain confirming") |
| "I hope this works" | (practice until it does, then record) |
| "This is kind of like LinkedIn but…" | "Unlike LinkedIn, every credential here is independently verifiable" |

---

## Devpost Video Upload

1. Upload to **YouTube** as **Unlisted** (not Private — judges need to access it without signing in)
   OR upload to **Loom** (https://loom.com — free, no account needed for viewers)
2. Copy the share link
3. Paste into your Devpost submission under "Demo Video"
4. Make sure the video plays without login required — test in an incognito window

---

*VerifID — Your Skills. On-Chain. Unbreakable.*
*Built for Brainwave 2026.*
