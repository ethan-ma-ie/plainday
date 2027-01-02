# Plainday

**[打開 Plainday](https://ethan-ma-ie.github.io/plainday/)** · 用講的計劃本。[English](README.md)

![今天](docs/today.jpg)

## 為什麼做這個

我想要一本可以直接用講的計劃本，手機和筆電都能用，待辦、專案、記帳、日記和筆記放在同一個地方。做好之後開源，大家都可以免費用、照自己的需要改。

## 功能

- **語音和打字輸入**：「明天下午三點開會，四點去銀行」會排成兩件事，「午餐 120」會記成一筆帳。
- **今天、週、月、年**：時間表、期限、重複、習慣。左右滑或按方向鍵翻頁。
- **自選功能**：第一次打開時選要用的頁面，之後按左邊的「＋」增減，列表大小會跟著調整。
- **節日**：17 個國家和地區：台灣、中國大陸、香港、日本、韓國、新加坡、馬來西亞、印尼、泰國、越南、澳洲、紐西蘭、美國、加拿大、英國、德國、法國。月曆和今天頁會標出國定假日、補假、調休上班日和節日。可以關掉。
- **時區**：預設跟著裝置，並列出同時區的國家讓你選。也可以選城市，或全世界任何一個時區。換時區時，可以選擇還沒到的行程要不要照時差換算。
- **重要日子**：生日、紀念日、重要計劃，可以寫地點和備註，每年重複可選國曆或農曆。通知打開時，前一天和當天會提醒。
- **記帳**：手動輸入、自動分類、每月預算、手機條碼、匯入財政部發票 CSV。
- **專注模式**：自己輸入要做的事，或選現有的待辦，選好顏色，再選倒數或往上計時。全螢幕顯示正在做的事、時間、幾點開始和結束，可以暫停。
- **筆記本**：自己做本子，18 種手繪封面、6 種顏色。
- **每日記錄**：心情、每日三省、完成件數、專注時間、花費。
- **開源 AI**：在電腦的瀏覽器裡執行千問 Qwen3.5，不用帳號和金鑰，計劃內容不會傳出去。可以寫日、週、月、年總結，拆專案步驟，規劃目標，回答計劃的問題。
- **總結**：完成和沒完成的件數、習慣、專注時間、心情、花費由程式計算，沒有 AI 也看得到。可以設定打開時自動寫上週、上個月、去年的總結。
- **日記**：每月心情月曆，可以看以前的月份。
- **外觀**：雪白、米白、灰色、黑色、淡紫色，也可以自己輸入色號。字有三種大小，邊角可以選方正、標準或圓潤。
- **搜尋**：一次找待辦、專案、目標、筆記、日記和花費。電腦按 `Ctrl K`，手機按今天頁的放大鏡。
- **待辦顏色**：每件待辦可以選 6 種顏色，時間表和月曆會跟著變。
- **鍵盤快速鍵**：`N` 新增、`T` 回今天、`1`–`9` 換頁、`Ctrl Z` 復原，按 `?` 看全部。可以關掉。
- **自動備份**：電腦版 Chrome 和 Edge 可以選一個資料夾，計劃有改動就自動存檔。清掉瀏覽器資料後，重選同一個資料夾會讀回計劃。照片不包含。
- **語音按鈕**：在「設定」開關。關掉後，手機下方的麥克風會變成打字用的「＋」。
- **調整今天頁**：開關各個區塊，也可以換順序。
- **自選小工具**（預設全部關閉）：每日頭條、倒數日、喝水、吃藥提醒、購物清單、常用待辦，以及每月自動記帳的固定支出。在第一次的選單或「設定 → 調整今天頁」打開。提醒要開著 Plainday 才會跳。
- **通知**：在「設定」選擇要不要跳通知。

## 新功能

- **0.17.0**：用滑鼠可以直接拖行程，改時間、改日期，拉下緣改長短。輸入時先顯示會加入什麼、排在哪一天。今天頁顯示現在和接下來的行程。做完的排到最下面，可以在「設定」關掉。手機週曆改成精簡清單，專注頁的「開始」固定看得到。在任何一頁打「午餐 120」都會記成花費。
- **0.16.0**：統一設計規則。圓角收成 5 級、陰影 3 種，寫在 [DESIGN.md](DESIGN.md)。「設定 → 外觀」可以選邊角：方正、標準、圓潤。
- **0.15.0**：每日頭條。在「調整今天頁」打開，可以選國際、AI、研究，每類最多六則，每三小時更新一次，按「＋」可以加到待辦。有設定開源 AI 的話，可以寫成中文摘要，再經由同步在手機上看到。
- **0.14.0**：用 15 個常見的介面設計重點逐項檢查後補上：滑鼠停在圖示上（手機長按）會顯示名稱；已設定同步時，在手機往下拉就會同步；視窗填到一半關掉，可以按「繼續編輯」拿回來；日記和每日三省存好時顯示「已儲存」；願景板的照片可以全螢幕播放；打開本子時，上面會顯示位置。
- **0.13.0**：搜尋、待辦顏色、米白外觀、字的大小、鍵盤快速鍵。時間表改成淺底，手機的按鈕放大，最小的字放大到 13px，開關整列都能按。按上一頁會回到原本看的位置，用鍵盤操作時不會跳掉。用 axe-core 檢查過每一頁。
- **0.12.0**：助理不再自己算天數，剩幾天由程式算好，問題裡提到的日期也會算。重新整理月曆、專案、設定和手機的今天頁，待辦加上進度圈，動畫統一節奏。關掉動畫，或系統開了「減少動態效果」時，只留很短的淡入。
- **0.11.0**：多 11 個國家的節日。時區會自動判斷，可以選城市，搬家或出國時可以換算還沒到的行程。
- **0.10.0**：AI 改成在自己電腦上執行的開源模型，拿掉要付費金鑰的 AI 服務，裝置上存過的金鑰會一起刪除。加上週、月、年總結、可以換月份的心情月曆、兩欄的設定頁。修好目標年份被擋住。
- **0.9.1**：同步的欄位寫明要填什麼。
- **0.9.0**：六個地區的國定假日和節日、可以寫地點和備註的重要日子、農曆生日。
- **0.8.0**：新的專注模式。自己輸入要做的事、6 種顏色、倒數或往上計時、暫停，並列出今天專注過的事。
- **0.7.0**：六個自選小工具、調整今天頁、「設定」裡的 GitHub 同步教學。
- **0.6.0**：語音按鈕可以關掉。
- **0.5.0**：備份教學、有備份和沒有備份的清單、備份提醒。
- **0.4.0**：電腦版 Chrome 和 Edge 自動備份到資料夾。
- **0.3.0**：日文、淡紫色、自訂色號、通知開關。

![翻頁](docs/page-turn.jpg)

<p><img src="docs/phone.jpg" width="240" alt="手機：今天"> <img src="docs/phone-money.jpg" width="240" alt="手機：記帳"> <img src="docs/phone-notes.jpg" width="240" alt="手機：筆記本"></p>

## 語言

| | 支援 |
| --- | --- |
| 介面 | 繁體中文、簡體中文、英文、日文 |
| 語音和打字輸入 | 中文（繁、簡）、英文、日文 |

## 可以聯動的對象

| 類別 | 對象 |
| --- | --- |
| AI | 瀏覽器內建：Qwen3.5。透過 Ollama：DeepSeek、NVIDIA Nemotron、千問等開源模型 |
| 行事曆 | Google 日曆、Apple 行事曆和其他支援 .ics 的行事曆 |
| 同步 | 同一個 Wi-Fi 的電腦、GitHub Gist（加密） |
| 電腦狀態 | 處理器、記憶體、硬碟、Claude Code token 用量 |
| 發票 | 財政部電子發票平台的 CSV、紙本發票 QR code（瀏覽器需支援 `BarcodeDetector`） |

### AI 的條件

- 新版的電腦版 Chrome 或 Edge，建議有 4 GB 以上顯示記憶體的獨立顯示卡。第一次要下載模型，之後可以離線使用。
- Windows 筆電有兩張顯示卡時，瀏覽器常會用比較慢的內建顯示卡。到 Windows「設定 → 系統 → 顯示器 → 圖形」加入瀏覽器，選「高效能」，再把瀏覽器全部關掉重開。
- 手機記憶體不夠，不能執行模型。在電腦上寫好的總結，開了同步手機就看得到。
- 模型的內容可能有錯。它只寫文字，不會修改計劃。
- 不支援用 ChatGPT、Claude、Gemini 的帳號登入。

財政部的發票查詢 API 不開放個人申請，所以輸入手機條碼不會自動帶出花費。

## 使用

需要 [Node.js](https://nodejs.org) 20 以上。

```
node server.js --open
```

Windows 可以雙擊 `start.cmd`。

**手機**：執行 `node server.js --open --lan`（Windows：`start-with-phone.cmd`），用同一個 Wi-Fi 的手機打開「設定 → 同步」顯示的網址。透過 `http://` 打開時，瀏覽器會停用麥克風按鈕、安裝和離線功能。

**放到網路上**：Fork 這個專案，到 **Settings → Pages**，把 **Source** 設為 **GitHub Actions**。推送到 `main` 會先測試再發佈。電腦狀態需要 `server.js`。同一個 `使用者名稱.github.io` 底下的網站共用瀏覽器儲存空間。

## 備份

計劃存在瀏覽器裡，清除瀏覽器資料會一起刪掉。

| 裝置 | 做法 |
| --- | --- |
| 電腦（Chrome、Edge） | 「設定 → 備份 → 選擇資料夾」。選一次之後，有改動就自動存檔 |
| iPhone | 「設定 → 備份 → 立即備份」，在分享選單選「儲存到檔案」 |
| Android、其他電腦瀏覽器 | 「設定 → 備份 → 立即備份」，檔案存到「下載」 |
| 手機要自動備份 | 「設定 → 同步」連接 GitHub |

- **有備份**：待辦、行程、習慣、專案、目標、SWOT、日記、心情、筆記、記帳、預算、手機條碼、AI 對話、倒數日、喝水、吃藥、購物清單、常用待辦、固定支出、專注記錄、重要日子。
- **沒有備份**：照片、AI 模型和設定、GitHub token、同步密碼、外觀、語言和通知設定。
- 備份檔沒有加密。

## GitHub 同步教學

每台裝置做一次。GitHub 的 token 和 gist 都免費。

1. 打開 Plainday 的「設定 → 同步」，按「建立 token（只勾 gist）」，登入 GitHub。
2. 到期（Expiration）：建議選 No expiration（無過期），設定一次就好。想更保險可以選 90 days。
3. 權限（Select scopes）：只勾 gist，通常已經勾好了。其他全部留空。
4. 滑到頁面最下面，按綠色的 **Generate token**。
5. 複製 ghp_ 開頭的那串 token。它只會顯示一次。
6. 回到 Plainday 貼上 token，設一組至少 8 個字的加密密碼，按「連接」。
7. 其他裝置填同一個 token 和同一組密碼。

- 計劃存在你自己帳號的 secret gist，上傳前先加密，不會放進這個公開專案。
- 忘記密碼就打不開 GitHub 上的那份。
- token 不要給別人，拿到的人可以改或刪你的 gist。萬一外流，到 GitHub 的 Settings → Developer settings → Personal access tokens 刪掉它。
- 有選期限的話，到期後同步會停，計劃還在裝置上。按「停止同步」，建一個新的 token，再用同一組密碼連接。
- 照片和 AI 模型不會同步。
- 連接後不一定要再做資料夾備份。刪除也會同步，重要的計劃可以在電腦上多開資料夾備份。

## 節日資料

台灣、中國大陸、香港、日本的放假日期有 2026、2027 年，英國到 2029 年，照政府公布的日期；美國照聯邦假日規則計算。之後的年份只有節日，等官方公布再加。農曆照香港天文台的對照表，範圍是 1930 到 2060 年。公司的放假日可能不同。
韓國、新加坡、馬來西亞、印尼、泰國、越南、澳洲、紐西蘭有 2026、2027 年，只列全國放假的日子；加拿大（聯邦）、德國、法國照規則計算。各州、各省自己的假日沒有列，伊斯蘭節日可能差一天。


來源：[行政院人事行政總處](https://www.dgpa.gov.tw/)、[中國政府網](https://www.gov.cn/)、[香港政府 1823](https://www.1823.gov.hk/)、[日本內閣府](https://www8.cao.go.jp/chosei/shukujitsu/gaiyou.html)、[GOV.UK](https://www.gov.uk/bank-holidays)、[OPM](https://www.opm.gov/policy-data-oversight/pay-leave/federal-holidays/)、[香港天文台](https://www.hko.gov.hk/tc/gts/time/conversion.htm)。、[MOM](https://mom.gov.sg/newsroom/press-releases/2026/0618-public-holidays-for-2027)、[Setneg](https://setneg.go.id/baca/index/inilah_skb_3_menteri_libur_nasional_dan_cuti_bersama_2027)、[Lâm Đồng](https://baolamdong.vn/lich-nghi-tet-duong-lich-tet-am-lich-va-cac-ngay-nghi-le-nam-2027-cho-can-bo-cong-chuc-vien-chuc-va-nguoi-lao-dong-481218.html)、[HRO](https://www.humanresourcesonline.net/malaysia-s-2027-public-holidays-full-list-of-federal-and-state-holidays)、[KB](https://kbthink.com/life/daily/2027-calendar-holidays.html)、[Office Holidays](https://www.officeholidays.com/)

## 資料去向

| 資料 | 位置 |
| --- | --- |
| 計劃、記帳、日記 | 瀏覽器。開啟 Wi-Fi 同步時，另存在電腦的 `~/.plainday/planner.json` |
| GitHub 同步 | 你帳號裡的 secret gist，上傳前以 AES-GCM 加密（PBKDF2，600,000 次） |
| GitHub token | 只在瀏覽器，不同步、不備份 |
| AI 對話和總結 | 在自己的裝置上執行，不會傳出去。下載模型時會連到 Hugging Face 和 GitHub |
| 語音 | 瀏覽器的語音辨識。Chrome 傳給 Google，Safari 傳給 Apple |
| 發票檔 | 在裝置上讀取。「自動讀取下載資料夾」預設關閉 |
| 照片 | 只在這台裝置 |
| 電腦狀態 | `monitor/collector.cjs` 讀取，不連網 |

Wi-Fi 同步有配對碼但沒有加密，不要在公共 Wi-Fi 使用。

## 每日頭條的來源

| 類別 | 來源 |
| --- | --- |
| 國際 | [德國之聲](https://www.dw.com/)、[維基百科](https://zh.wikipedia.org/)（CC BY-SA 4.0）。日文介面只用維基百科 |
| AI | [Hacker News](https://news.ycombinator.com/) 近兩天、60 分以上的文章 |
| 研究 | [Hugging Face 每日論文](https://huggingface.co/papers)，以及從 [Europe PMC](https://europepmc.org/) 讀取的 Nature、Science、Cell、NEJM、The Lancet |

瀏覽器會直接向這些網站讀取標題和簡短說明，對方會看到你的 IP。計劃內容不會送出。沒打開這個小工具就不會連線。AI 摘要可能有錯，原文標題會一起顯示。

## 限制

- Plainday 開著時才會跳提醒。
- iPhone 加入主畫面後，語音辨識可能沒有聲音（[WebKit 321436](https://bugs.webkit.org/show_bug.cgi?id=321436)），可以用鍵盤上的麥克風鍵。

## 開發

```
node --test
```

| 路徑 | 內容 |
| --- | --- |
| `js/parse.js`、`js/money.js` | 解析句子、記帳、發票 |
| `js/rules.js` | 重複、期限、重要日子 |
| `js/merge.js`、`js/store.js`、`js/sync.js` | 資料、儲存、同步 |
| `js/ai.js`、`js/brain.js` | 在裝置上執行開源模型 |
| `js/recap.js` | 計算總結的數字 |
| `js/now.js` | 給助理看的現況，剩幾天先算好 |
| `js/find.js` | 搜尋和快速鍵一覽 |
| `vendor/web-llm.js` | [WebLLM](https://github.com/mlc-ai/web-llm) 0.2.89，Apache-2.0 |
| `js/views.js`、`js/pages.js`、`js/tools.js`、`js/app.js` | 頁面、小工具和操作 |
| `js/motion.js`、`js/doodles.js` | 動畫、手繪圖 |
| `js/news.js` | 每日頭條 |
| `js/hints.js` | 圖示說明、下拉同步、儲存標記、看照片 |
| `server.js`、`monitor/` | 本機伺服器、電腦狀態 |

新增語言：複製 `lang/en.js` 翻譯，加到 `js/i18n.js` 的 `LANGS` 和 `sw.js` 的 `FILES`。發佈前，`package.json` 和 `sw.js` 的版本號要一起改。

## 致謝

參考了這些專案的想法，沒有複製程式碼：[Super Productivity](https://github.com/super-productivity/super-productivity)、[tududi](https://github.com/chrisvel/tududi)、[Mindwtr](https://github.com/dwongdev/Mindwtr)、[ccusage](https://github.com/ryoppippi/ccusage)、[chrono](https://github.com/wanasit/chrono)。動畫的節奏參考 [motion-design-skills](https://github.com/iart-ai/motion-design-skills)，操作細節參考 [Web Interface Guidelines](https://github.com/vercel-labs/web-interface-guidelines)，並用 [axe-core](https://github.com/dequelabs/axe-core) 檢查。

[MIT](LICENSE)
