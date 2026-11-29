# Adaptive AI NPC

Fight Echo-01 on Nightfall Rooftop. An OpenAI model chooses the rival’s moves from the current fight state. The browser resolves the windups, strikes, parries and damage in real time. [Play the game](https://adaptive-ai-npc.vercel.app/)

## Run locally

Use Node 22.18 or newer.

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Open the local address printed by Vite. For a model duel, enter an OpenAI project API key in `.env.local` under `OPENAI_API_KEY`, then restart the dev server. The default model is `gpt-4.1-mini`. Set `OPENAI_MODEL` to another Responses API model that supports the supplied structured-output schema if needed. Both settings belong on the server. A blank key enables a clearly labeled offline practice drill.

## Deploy on Vercel

Import this repository using the Vite preset, with the repository root as the project root, `npm run build` as the build command and `dist` as the output directory. Vercel serves the Node function in `api/opponent.js` alongside the built client. Set `OPENAI_API_KEY` for the target environment in **Project Settings → Environment Variables** and redeploy. The key is never sent to the browser.

A status check at `GET /api/opponent` reports whether a key is configured. The first duel validates model access. Live play uses the project’s API credits, typically one request per five opponent inputs. The endpoint caps payload size and output tokens, and enforces a per-instance minute limit. For a public deployment, use platform-wide rate limits to enforce a shared traffic allowance across instances.

## Play

The landing page explains how to play. Enter the game menu to start an OpenAI duel, try an offline practice drill, dress your fighter, set AI difficulty, or share a fight record. The wardrobe includes 20 outfits with independently selectable hair, tops, pants, and shoes. Your equipped pieces follow the fighter into every combat pose.

Casual, Contender, and Expert change Echo’s tactics, reaction time, and damage. The selected difficulty applies when a new run begins. A model duel win earns 100, 150, or 225 points respectively, plus one point per remaining HP. Earlier recorded wins receive 100 points each. The fight record also shows win rate and best streak. Records and outfits are saved in the current browser.

Tap a move or use the keyboard.

| Key | Move | Effect |
| --- | --- | --- |
| J | Light strike | Fast 10-damage hit |
| K | Heavy strike | 30 damage, 3.4-second recharge. A jab interrupts the windup. A riposte bypasses the recharge. |
| L | Dodge | Evade an incoming hit |
| U | Parry | Time a guard to stun Echo and open a riposte |
| I | Heal | Two attempts per round. Recover up to 30 HP after an 800 ms windup. Taking a hit during the windup spends the attempt. |
| O | Counter | Reflect a hit after unlocking the stance |
| Esc | Pause / resume | Freeze the current duel |

Each model duel win offers a run perk while upgrades remain. Three consecutive wins permanently unlock Counter. Best streak and Counter unlocks carry forward from existing saves on the same origin. Practice rounds do not affect records.

## How Echo fights

The server sends health, stamina, current actions, threat tier, recent player inputs and any remaining queued moves to the OpenAI Responses API. A structured response contains five legal moves, a stance and a short public callout. Echo executes those moves in order, subject to windup, stun and recovery. The client requests the next plan before the current one runs out. Combat pauses if the queue empties or the connection fails. Retry resumes the same duel.

## Project layout

| Location | Responsibility |
| --- | --- |
| `src/combat/` | Combat timing, model-move execution, player actions, perks and local progression |
| `src/arena/` | Fighters, HUD, move deck, intel and touch layouts |
| `src/app/` | Landing page, menu, wardrobe controls, records and navigation |
| `src/wardrobe/` | Outfit catalog, articulated character drawing and combat poses |
| `server/` | Snapshot validation and the server-side OpenAI request |
| `api/` | Vercel function entry point |
| `public/art/` | Optimized rooftop and fighter artwork |
| `tests/` | Model contract, combat and saved-progress regression checks |

`npm test` runs the regression suite without a key. `npm run lint` checks TypeScript. `npm run build && npm run preview` serves a local production build with the same opponent endpoint.

## Notes from the original rule-based prototype

### Challenges I ran into

One of the hardest mechanics to balance was parrying.

In early versions, players could spam parry and make combat too easy. I wanted parrying to reward good timing instead of becoming a guaranteed defense.

I changed the mechanic so a parry only counts as perfect when it happens within a short timing window. If the timing is wrong, it becomes a weaker block instead. I also added stamina costs, cooldowns, and high-damage ripostes to make successful parries more rewarding.

Another challenge was synchronizing hit-stop and slow-motion effects without disrupting the actual game simulation.

I also spent time balancing the adaptive opponent. I wanted it to punish predictable behavior without making the game feel unfair or impossible to win.

### What I'm proud of

I'm especially proud that I was able to make a relatively simple rule-based system feel responsive and intelligent.

I didn't need to train a massive model to create an opponent that could recognize patterns and change its behavior. Instead, I focused on designing rules that make the player think differently about how they approach combat.

I'm also proud of separating the game simulation from the interface and building a telemetry panel that makes the AI's decisions easier to understand.

### What I learned

This project taught me that simple systems can produce surprisingly interesting behavior when their rules are designed carefully.

I also learned more about game architecture, state updates, timing, and balancing mechanics. Most importantly, I realized that an AI opponent doesn't have to be unbeatable to feel intelligent. Sometimes the most interesting opponent is one that adapts to you but still gives you a chance to outsmart it.

## Development tools

I designed and developed Adaptive AI NPC myself, using Claude and GitHub Copilot as coding assistants. They helped me generate portions of code and work through debugging challenges while I directed the design and development of the game.
