# MusicLens

**Would you split up at a festival to catch different sets?** Answer 12 questions, meet your music animal and compare four listening preferences with a friend. No Spotify account or file upload required.

[Try the live quiz](https://musiclens-animal-quiz.saltydrape64.chatgpt.site/) · [中文版](README.zh-CN.md) · [Scoring code](src/lib/quiz.ts)

<img src="src/animals.png" width="340" alt="The sixteen illustrated MusicLens animals, from the Nostalgic Cat to the Curious Red Panda">

## Product decisions

I extended [My Spotify Data](https://github.com/wekxx/my-spotify-data) with two ways to explore listening habits. I used React and TypeScript for the bilingual web experience and reused the scoring logic in a WeChat prototype.

| User question | What I built | How I checked it |
| --- | --- | --- |
| Can I try it without exporting my history? | A [scenario quiz](src/lib/quiz.ts) with 16 illustrated results. | [Automated checks](check-wechat.cjs) cover all 4,096 possible answer sequences. Each animal appears 256 times. |
| What does a 75% match mean? | A [comparison card](src/components/Duet.tsx) that explains which three of four preferences align. Invitations carry only an animal ID. | [Matching tests](src/components/Duet.test.tsx) exercise the comparison flow. |
| Am I discovering new artists? | A [yearly dashboard](src/lib/insights.ts) with monthly listening time and artist rankings. | In the [synthetic dataset](src/lib/insights.test.ts), 3 of 8 artists in 2025 were new. With no prior year, discovery is unavailable. |

**Next usability test** · Ask pairs of listeners to explain their match before sharing it. Check whether they can distinguish shared preferences from identical answers.

## What you can try

| Experience | Availability | How to explore |
| --- | --- | --- |
| English and Chinese quiz | Public web app | Answer 12 questions, save a card or send a match invitation. |
| Listening insights | Local web app | Choose **Explore demo** for synthetic data or import your own Spotify extended history. Compare monthly listening time, top artists and discovery by year. |
| WeChat Mini Program | Local prototype | Import [wechat](wechat) into WeChat Developer Tools. Solo and invited quiz flows and both poster previews passed in the simulator. Device saves and real sharing are pending. |

## How matching works

Three choices vote on each dimension. The majority decides whether you lean toward familiar or new music, sound or lyrics, solo or shared listening, and calm or energetic tracks. Four binary outcomes give 16 animals. This is an entertainment quiz.

An invitation carries only the sender’s animal number. If two people share three of the four traits, their match is 75%. When two people answer on the same device, the web app can instead compare all 12 answers. The two percentages measure different things.

## Run locally

Use Node.js 24 and npm. From the repository root run

```sh
npm ci
npm run dev
```

Open [the dashboard entry page](http://127.0.0.1:4173/) or [the quiz](http://127.0.0.1:4173/?quiz). No API key is required. Shared links and QR codes point to the public quiz.

| Command | Purpose |
| --- | --- |
| `npm test` | Run the web test suite. |
| `npm run lint` | Check code quality. |
| `npm run build` | Type-check and build the full web app into `dist/`. |
| `npm run build:animals` | Build the quiz alone into `dist-animals/`. |
| `node sync-wechat.cjs` | Regenerate quiz and profile modules after editing the TypeScript sources. |
| `node check-wechat.cjs` | Check 4,096 answer patterns, drawing commands for 16 solo and 256 duo cards, and simulated album callbacks. |

## Try the WeChat prototype

Import the `wechat` directory in WeChat Developer Tools. The prototype uses Chinese labels and a guest AppID in the repository. No Spotify export is needed.

**Resume a quiz.** Answer one question, tap **稍后继续**, then reopen the same entry point. The next question should be number 2. Incomplete answers stay on the device, keyed by solo mode or the invited animal ID. Two invitations with the same animal share a draft. Finishing or restarting clears that draft.

**Read the result.** Each preference is decided by a majority of three answers. The comparison counts matching preferences out of four and suggests a listening activity for the pair.

[Run a paired usability test](USABILITY.md) · The web quiz clears answers on refresh. Resume is a Mini Program feature.

| Launch options for `pages/home/home` | Select A for all 12 questions | Expected poster |
| --- | --- | --- |
| Default | Curious Red Panda (好奇的小熊猫) | Tap **生成我的海报** for a single portrait and four traits. |
| Custom compile mode with query `friend=8` | Curious Red Panda and Cheerful Canary (开朗的金丝雀), 75% match | Tap **生成双人海报** for both portraits and their three shared traits. |

Tap a poster to enlarge it. Only **保存到相册** requests an album write. On a device, check that cancelling leaves the preview available and that a successful save creates one 1080 × 1350 PNG. The invitation query lets you check matching without messaging anyone.

## Data and attribution

Keep real listening histories outside the repository. The quiz uses local scoring. The local dashboard also includes an optional development-only assistant. If configured and used, it sends the question and a listening summary to the OpenAI API, which may incur charges. Keep credentials in an ignored local environment file.

MusicLens builds on [My Spotify Data](https://github.com/wekxx/my-spotify-data) by the My Spotify Data contributors. The original app provides Spotify import, rankings and playlist tools. MusicLens adds the bilingual quiz, animal profiles, matching and share cards, a demo and insights dashboard, and a WeChat prototype. The original [MIT license and copyright notice](LICENSE) are retained.
