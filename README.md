# Plainday

**[Open Plainday](https://ethan-ma-ie.github.io/plainday/)** · A planner you can talk to. [繁體中文](README.zh-TW.md)

![Today](docs/today.jpg)

## Why

I wanted a planner I could speak to, on both my phone and laptop, with to-dos, projects, spending, a journal and notes in one place. It is open source, so anyone can use it for free and change it.

## Features

- **Speech and typing**: “Meeting tomorrow at 3pm, bank at 4pm” becomes two to-dos. “Lunch 12” becomes an expense.
- **Day, week, month, year**: timeline, deadlines, repeats, habits. Swipe or use the arrow keys to turn the page.
- **Choose your pages**: pick them on first open, change them with “+” in the sidebar. The list resizes to fit.
- **Holidays**: 17 countries and regions: Taiwan, mainland China, Hong Kong, Japan, South Korea, Singapore, Malaysia, Indonesia, Thailand, Vietnam, Australia, New Zealand, the US, Canada, the UK, Germany and France. Public holidays, substitute days, make-up working days and festivals appear in the calendar and on Today. Can be turned off.
- **Time zones**: follows the device by default and suggests the countries that share its time. Pick a city, or any time zone in the world. When the time zone changes, choose whether upcoming events are adjusted for the difference.
- **Important dates**: birthdays, anniversaries and plans with a place and notes, repeating yearly by the solar or lunar calendar. With notifications on, you’re reminded the day before and on the day.
- **Money**: manual entry, automatic categories, monthly budget, and Taiwan e-invoice barcode and CSV import.
- **Focus mode**: write what you’ll work on or pick a to-do, choose a color, then count down or count up. The full-screen timer shows the task, time, and start and end times, and can be paused.
- **Notebooks**: make your own, with 18 hand-drawn covers and 6 colors.
- **Daily log**: mood, three questions, to-dos done, focus time, spending.
- **Open-source AI**: runs Qwen3.5 in your computer’s browser. No account or key, and your plan is not sent anywhere. It writes day, week, month and year summaries, splits projects into steps, drafts goal plans and answers questions about your plan.
- **Summaries**: finished and unfinished tasks, habits, focus time, mood and spending are counted by the app, so they show even without AI. You can have last week’s, month’s and year’s summary written when you open Plainday.
- **Journal**: a monthly mood calendar, with past months.
- **Looks**: white, paper, gray, black, lilac, or any color code, in three text sizes, with square, standard or round corners.
- **Search**: to-dos, projects, goals, notes, journal and spending in one place. Press `Ctrl K` on a computer, or the magnifier on Today on a phone.
- **To-do colors**: pick one of 6 colors for each to-do; the timeline and calendar follow.
- **Keyboard shortcuts**: `N` new, `T` today, `1`–`9` pages, `Ctrl Z` undo, `?` for the full list. Can be turned off.
- **Automatic backup**: in Chrome or Edge on a computer, choose a folder and every change is saved there. After clearing browser data, choose the same folder to load your plan again. Photos are not included.
- **Voice button**: turn it on or off in Settings. When off, the phone’s microphone button becomes a “+” for typing.
- **Arrange Today**: turn sections on or off and change their order.
- **Optional tools** (all off by default): countdowns, water, medicine reminders, shopping list, task sets, and fixed monthly costs that are recorded automatically. Turn them on in the first menu or in Settings → Arrange Today. Reminders need Plainday to be open.
- **Notifications**: turn them on or off in Settings.

## What’s new

- **0.17.0**: With a mouse, drag items on the timeline or between days, and pull the lower edge to change the length. The input bar shows what will be added before you send it. Today shows what is on now or next. Finished items move to the bottom (can be turned off in Settings). The week view on phones is a compact list, and the focus page keeps Start in view. "Lunch 120" is now saved as spending from any page.
- **0.16.0**: One set of design rules, written down in [DESIGN.md](DESIGN.md): five corner sizes and three shadows. Choose square, standard or round corners under Settings → Look.
- **0.15.0**: Daily headlines. Turn them on under “Arrange Today”, choose world, AI and research, up to six items each, refreshed every three hours. “+” adds one to your to-dos. With an open model set up, they can be summarized in your language, and the summaries sync to your phone.
- **0.14.0**: Gaps found by checking the app against 15 common interface patterns. Icons show their name on hover (long press on phones). With sync set up, pull down on a phone to sync. Closing a half-filled form offers “Keep editing”. Text you type into a day shows “Saved” once it is stored. Vision board photos open full screen and can play. An open notebook shows where you are.
- **0.13.0**: Search, to-do colors, a paper look, text sizes and keyboard shortcuts. A lighter timeline, larger buttons on phones, no text below 13px, and switches you can tap anywhere on the row. Going back returns to where you were, and keyboard focus is kept. Every page was checked with axe-core.
- **0.12.0**: The assistant no longer counts days itself: days left are worked out by the app, including for dates in your question. Cleaner layout for the calendar, projects, settings and the phone’s Today page, a progress ring for today’s tasks, and one consistent set of animations. With animations off or “reduce motion” on, only short fades remain.
- **0.11.0**: Holidays for 11 more countries. Time zones: detected automatically, chosen by city, with optional conversion of upcoming events when you move or travel.
- **0.10.0**: AI now runs on your own computer with open-source models. Services that need a paid key are gone, and keys stored on the device are deleted. Also new: week, month and year summaries, a mood calendar you can page through, and a two-column settings page. Fixed the cut-off year on Goals.
- **0.9.1**: The sync form explains what to enter in each field.
- **0.9.0**: Public holidays and festivals for six regions, important dates with a place and notes, lunar birthdays.
- **0.8.0**: New focus mode: your own task name, 6 colors, countdown or count up, pause, and a list of today’s sessions.
- **0.7.0**: Six optional tools, Arrange Today, and a step-by-step GitHub sync guide in Settings.
- **0.6.0**: Voice button can be turned off.
- **0.5.0**: Backup guide, lists of what is and isn’t backed up, backup reminders.
- **0.4.0**: Automatic backup to a folder in Chrome and Edge on computers.
- **0.3.0**: Japanese, lilac, custom color codes, notification switch.

![Turning a page](docs/page-turn.jpg)

<p><img src="docs/phone.jpg" width="240" alt="Phone: Today"> <img src="docs/phone-money.jpg" width="240" alt="Phone: Money"> <img src="docs/phone-notes.jpg" width="240" alt="Phone: Notebooks"></p>

## Languages

| | Supported |
| --- | --- |
| Interface | English, Traditional Chinese, Simplified Chinese, Japanese |
| Speech and typing | English, Chinese, Japanese |

## Works with

| Type | Services |
| --- | --- |
| AI | In the browser: Qwen3.5. Through Ollama: open-source models such as DeepSeek, NVIDIA Nemotron and Qwen |
| Calendars | Google Calendar, Apple Calendar and others that read .ics |
| Sync | Your computer on the same Wi-Fi, GitHub Gist (encrypted) |
| Computer status | Processor, memory, disk, Claude Code tokens |
| Invoices | CSV from Taiwan’s e-invoice platform, QR codes on paper invoices (browser needs `BarcodeDetector`) |

### What the AI needs

- An up-to-date Chrome or Edge on a computer, ideally with a separate graphics card with at least 4 GB of memory. The model is downloaded once and then works offline.
- On Windows laptops with two graphics cards, browsers often use the slower built-in one. In Windows Settings → System → Display → Graphics, add your browser, choose High performance, then close every browser window and open it again.
- Phones don’t have enough memory to run the models. Summaries written on a computer show up on the phone with sync on.
- The model can get things wrong. It only writes text and never changes your plan.
- Signing in with a ChatGPT, Claude or Gemini account is not supported.

Taiwan’s e-invoice query API is not open to individuals, so entering a mobile barcode does not fetch your spending.

## Run it

You need [Node.js](https://nodejs.org) 20 or later.

```
node server.js --open
```

On Windows you can double-click `start.cmd`.

**Phone**: run `node server.js --open --lan` (Windows: `start-with-phone.cmd`), then open the link under Settings → Sync on a phone on the same Wi-Fi. Over `http://`, browsers turn off the microphone button, installing and offline use.

**Online**: fork this repository, open **Settings → Pages** and set **Source** to **GitHub Actions**. Each push to `main` is tested, then published. Computer status needs `server.js`. Sites under the same `username.github.io` address share browser storage.

## Backup

Your plan is stored in the browser. Clearing browser data deletes it.

| Device | How |
| --- | --- |
| Computer (Chrome, Edge) | Settings → Backup → Choose folder. Do this once; later changes are saved automatically |
| iPhone | Settings → Backup → Back up now, then “Save to Files” in the share menu |
| Android, other desktop browsers | Settings → Backup → Back up now. The file is saved in Downloads |
| Automatic backup on a phone | Connect GitHub under Settings → Sync |

- **Backed up**: tasks, events, habits, projects, goals, SWOT, journal, mood, notes, spending, budget, invoice barcode, AI chats, countdowns, water, medicine, shopping list, task sets, fixed costs, focus records, important dates.
- **Not backed up**: photos, AI models and settings, GitHub token, sync password, and look, language and notification settings.
- Backup files are not encrypted.

## Sync with GitHub

Do this once on each device. GitHub tokens and gists are free.

1. In Plainday, open Settings → Sync, click “Create a token (gist only)” and sign in to GitHub.
2. Expiration: choose “No expiration”, so you only set this up once. For extra safety, choose 90 days.
3. Select scopes: only “gist” should be checked. It usually is already. Leave everything else empty.
4. Scroll to the bottom and click the green “**Generate token**” button.
5. Copy the token that starts with ghp_. It is shown only once.
6. Back in Plainday, paste the token, set an encryption password of at least 8 characters, and click “Connect”.
7. On your other devices, enter the same token and the same password.

- Your plan is stored in a secret gist in your own account, encrypted before upload. It never goes into this public project.
- Without the password, the copy on GitHub can’t be opened.
- Don’t share the token. Anyone who has it can change or delete your gists. If it leaks, delete it on GitHub under Settings → Developer settings → Personal access tokens.
- If you chose an expiration date, syncing stops when it passes and your plan stays on your devices. Choose “Stop syncing”, create a new token and connect with the same password.
- Photos and AI models are not synced.
- A folder backup is then optional. Deletions sync too, so keep one on a computer for important plans.

## Holiday data

Days off for Taiwan, mainland China, Hong Kong and Japan cover 2026 and 2027, and the UK (England and Wales) to 2029, as published by each government. US federal holidays are calculated from the rules. Later years show festivals only until official dates are added. Lunar dates follow the Hong Kong Observatory tables for 1930 to 2060. Company holidays may differ.
South Korea, Singapore, Malaysia, Indonesia, Thailand, Vietnam, Australia and New Zealand cover 2026 and 2027, nationwide holidays only. Canada (federal), Germany and France are calculated from the rules. State and provincial holidays are not included, and Islamic holidays may move by a day.


Sources: [DGPA Taiwan](https://www.dgpa.gov.tw/), [gov.cn](https://www.gov.cn/), [Hong Kong 1823](https://www.1823.gov.hk/), [Cabinet Office Japan](https://www8.cao.go.jp/chosei/shukujitsu/gaiyou.html), [GOV.UK](https://www.gov.uk/bank-holidays), [OPM](https://www.opm.gov/policy-data-oversight/pay-leave/federal-holidays/), [Hong Kong Observatory](https://www.hko.gov.hk/en/gts/time/conversion.htm)., [MOM](https://mom.gov.sg/newsroom/press-releases/2026/0618-public-holidays-for-2027), [Setneg](https://setneg.go.id/baca/index/inilah_skb_3_menteri_libur_nasional_dan_cuti_bersama_2027), [Lâm Đồng](https://baolamdong.vn/lich-nghi-tet-duong-lich-tet-am-lich-va-cac-ngay-nghi-le-nam-2027-cho-can-bo-cong-chuc-vien-chuc-va-nguoi-lao-dong-481218.html), [HRO](https://www.humanresourcesonline.net/malaysia-s-2027-public-holidays-full-list-of-federal-and-state-holidays), [KB](https://kbthink.com/life/daily/2027-calendar-holidays.html), [Office Holidays](https://www.officeholidays.com/)

## Where data goes

| Data | Location |
| --- | --- |
| Plan, spending, journal | Your browser. With Wi-Fi sync, also `~/.plainday/planner.json` on your computer |
| GitHub sync | A secret gist in your account, encrypted with AES-GCM before upload (PBKDF2, 600,000 rounds) |
| GitHub token | Your browser only. Not synced or backed up |
| AI chats and summaries | Processed on your device and not sent anywhere. Downloading a model connects to Hugging Face and GitHub |
| Speech | Your browser’s speech recognition. Chrome sends audio to Google, Safari to Apple |
| Invoice files | Read on the device. Reading the Downloads folder is off by default |
| Photos | This device only |
| Computer status | Read by `monitor/collector.cjs`, which makes no network requests |

Wi-Fi sync uses a pairing code and is not encrypted. Do not use it on public Wi-Fi.

## Headline sources

| Topic | Source |
| --- | --- |
| World | [DW](https://www.dw.com/) and [Wikipedia](https://en.wikipedia.org/) (CC BY-SA 4.0). Japanese uses Wikipedia only |
| AI | [Hacker News](https://news.ycombinator.com/) stories from the last two days with 60+ points |
| Research | [Hugging Face Papers](https://huggingface.co/papers), plus Nature, Science, Cell, NEJM and The Lancet through [Europe PMC](https://europepmc.org/) |

Your browser loads titles and short descriptions directly from these sites, so they can see your IP address. Your plans are not sent. Nothing is loaded unless the widget is on. AI summaries can be wrong, so the original title is always shown.

## Limits

- Reminders appear only while Plainday is open.
- On iPhone, speech recognition can be silent after adding to the Home Screen ([WebKit 321436](https://bugs.webkit.org/show_bug.cgi?id=321436)). Use the keyboard’s microphone key.

## Develop

```
node --test
```

| Path | Contents |
| --- | --- |
| `js/parse.js`, `js/money.js` | Sentences, spending, invoices |
| `js/rules.js` | Repeats, deadlines, important dates |
| `js/merge.js`, `js/store.js`, `js/sync.js` | Records, storage, sync |
| `js/ai.js`, `js/brain.js` | Runs open-source models on the device |
| `js/recap.js` | Counts the numbers in summaries |
| `js/now.js` | The plan summary the assistant reads, with days left worked out |
| `js/find.js` | Search and the shortcut list |
| `vendor/web-llm.js` | [WebLLM](https://github.com/mlc-ai/web-llm) 0.2.89, Apache-2.0 |
| `js/views.js`, `js/pages.js`, `js/tools.js`, `js/app.js` | Pages, optional tools, events |
| `js/motion.js`, `js/doodles.js` | Motion, drawings |
| `js/news.js` | Daily headlines |
| `js/hints.js` | Icon names, pull to sync, saved mark, photo viewer |
| `server.js`, `monitor/` | Local server, computer status |

To add a language, translate a copy of `lang/en.js`, then add it to `LANGS` in `js/i18n.js` and `FILES` in `sw.js`. Before a release, raise the version in both `package.json` and `sw.js`.

## Thanks

These projects shaped the ideas. No code was copied: [Super Productivity](https://github.com/super-productivity/super-productivity), [tududi](https://github.com/chrisvel/tududi), [Mindwtr](https://github.com/dwongdev/Mindwtr), [ccusage](https://github.com/ryoppippi/ccusage), [chrono](https://github.com/wanasit/chrono). Animation timing follows the advice in [motion-design-skills](https://github.com/iart-ai/motion-design-skills), interaction details follow the [Web Interface Guidelines](https://github.com/vercel-labs/web-interface-guidelines), and pages are checked with [axe-core](https://github.com/dequelabs/axe-core).

[MIT](LICENSE)
