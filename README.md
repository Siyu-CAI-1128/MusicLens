# MusicLens

**What does your listening style sound like to a friend?** Take a 12-question quiz, meet your music animal and compare four listening preferences with someone else. No music account or history upload is required for the quiz.

[Try the live quiz](https://musiclens-animal-quiz.saltydrape64.chatgpt.site/) · [中文版](README.zh-CN.md) · [Scoring code](src/lib/quiz.ts)

<img src="src/animals.png" width="420" alt="The sixteen illustrated MusicLens animals, from the Nostalgic Cat to the Curious Red Panda">

## What you can try

| Experience | Availability | How to explore |
| --- | --- | --- |
| English and Chinese quiz | Public web app | Answer 12 questions, save a card or send a match invitation. |
| Listening insights | Local web app | Choose **Explore demo** for synthetic data or import your own Spotify extended history. Compare monthly listening time, top artists and discovery by year. |
| WeChat Mini Program | Local prototype | Import [wechat](wechat) into WeChat Developer Tools. The page logic has automated coverage. Simulator, device and sharing checks are pending. |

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
| `node check-wechat.cjs` | Exercise all 4,096 answer patterns in a simulated page controller. |

## Data and attribution

Keep real listening histories outside the repository. The quiz uses local scoring. The local dashboard also includes an optional development-only assistant. If configured and used, it sends the question and a listening summary to the OpenAI API, which may incur charges. Keep credentials in an ignored local environment file.

MusicLens builds on [My Spotify Data](https://github.com/wekxx/my-spotify-data) by the My Spotify Data contributors. The original app provides Spotify import, rankings and playlist tools. MusicLens adds the bilingual quiz, animal profiles, matching and share cards, a demo and insights dashboard, and a WeChat prototype. The original [MIT license and copyright notice](LICENSE) are retained.
