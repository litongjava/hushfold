# Hushfold

**A private payment can still end up in a public support post.** Hushfold lets a first-time AnomaPay user rehearse asking for help on BNB Smart Chain without sharing a real wallet, payment or screenshot.

[Open the exercise](https://litongjava.github.io/hushfold/) · [Video lesson & quiz / 双语课堂](https://litongjava.github.io/hushfold/lesson.html) · [Narrated pitch](https://litongjava.github.io/hushfold/pitch.mp4) · [English](docs/pitch.vtt) / [中文字幕](docs/pitch.zh.vtt) · [MIT license](LICENSE)

## Try one mistake in 30 seconds

1. Open `docs/index.html` in a modern browser. No installation, server, wallet or network required. In **Private send**, River has included a payment line and a mock dashboard screenshot. Readers can learn three facts: the recipient, the amount and River's shielded balance.
2. Turn off **Payment line**. The count stays at **3**, not 1. The screenshot repeats the recipient and amount. Scroll to **What changed for a reader?** to see which source still reveals each fact.
3. Turn off **Dashboard screenshot**. The count drops to **0**. The network, action and problem remain. **Copy question** copies a general question, not the draft. Nothing is posted.
4. Try **Check my understanding**, then **Deposit** and **Withdrawal**. The address at either edge can be public even when ownership inside the pool is not. A forum post can newly associate a public address with the person posting.

Keyboard: Tab to a field, Space to toggle, Enter to activate a button, Esc to close a dialog. Reset draft affects just the current example; reload to clear progress and first-attempt scores. The copy button selects the question for manual copying if browser clipboard access is unavailable.

## Try the lesson in English or Chinese

Open `docs/lesson.html` for the 1:44 walkthrough and four new questions. Jump between the 11 scenes with the arrows. The language button switches the transcript, questions and explanations without resetting your answers. The recording stays in English. The original three exercises are in English and have a separate score. Both pages work offline when you download the whole `docs` folder.

打开 `docs/lesson.html`，点击「中文」切换字幕、题目和解析。英文旁白演示三个原始案例，另有四道新题。切换语言保留作答记录，刷新即清空。离线使用请保留整个 `docs` 目录。

## Why this is specific to AnomaPay

| Exercise | What the official documentation describes | What the user practices |
|---|---|---|
| Private send | Neither amount nor parties are shown on-chain for an internal shielded transfer. Participants still know about it. | Detect the same facts in both a sentence and a screenshot. |
| Deposit | The entry address is visible. The shielded pool total is public, but ownership inside is private. | Distinguish a pool aggregate from a personal balance and avoid tying a profile to a wallet. |
| Withdrawal | The exit address is visible. | Avoid linking a profile to the exit or disclosing another payment in a screenshot. |

Sources: [AnomaPay introduction](https://docs.anoma.net/anoma-pay-introduction), [Privacy guarantees](https://docs.anoma.net/anoma-pay-privacy-guarantees) and [Transfers](https://docs.anoma.net/transfers). The examples use documented lifecycle labels, not a live transaction or a reproduction of the app. Proving and transaction services can see processing metadata. No anonymity guarantee is implied.

## Model and verification

`docs/model.js` maps each selected source to a set of disclosed facts. The count is the size of the union, not the number of switches. The reverse map explains exactly which sources must be removed. A draft passes only when it has both context fields and no extra facts under the exercise rules. The optional pool total is not treated as an individual holding.

**Fix my draft** restores each missing context field and removes every revealing field. Those changes are necessary because no other switch can remove a source's facts or replace a missing context field. They are sufficient because the remaining fields have no modeled disclosures. Leaving the optional aggregate unchanged therefore gives a minimum-edit result. The question template is constructed separately from the case, never scraped from the preview.

Run `node --test test/model.test.cjs` with a current Node.js release. No dependencies are needed. The tests enumerate all **96** combinations (three cases × five switches with two positions each), check individual source attribution and export boundaries, and compare the repair distance to exhaustive search. The counts are synthetic examples, not measured privacy risk or user outcomes.

## Boundaries

- Independent education project for the BNB Privacy Hackathon, AnomaPay track. Started December 18, 2026. AI assisted with implementation, testing, writing and the video. English narration was synthesized using an authorized voice. Not affiliated with Anoma.
- No SDK integration, live RPC, analytics, persistence, wallet connection, payment, real address input, screenshot upload or automated posting. The exercise runs locally. Clicking an official reference leaves the exercise and needs internet access. If hosted, the host receives ordinary page requests.
- These fictional examples do not inspect real screenshots, sanitize arbitrary text or assess timing and correlation risks. A zero count only means no extra facts in this exercise. Even general context may be sensitive in real life. Never share keys, recovery phrases, payment links or private screenshots.
