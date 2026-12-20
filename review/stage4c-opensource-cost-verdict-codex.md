# Stage 4 最終判定：開源語料案例與成本（Codex gpt-6.3-astra，兩輪修正後）

審查者為與作者不同模型家族的 Codex，唯讀執行；前兩次報告見同目錄。原始執行紀錄不入庫。

## 摘要

**有條件通過。** Stage4b 的 8 項阻擋問題中，6 項已排除，2 項仍未完全修正，均涉及 Vaani 的證據口徑；另有芬蘭經費歸屬及引用缺漏，應於發布前修正。

查核日期為 2026-12-20，全程唯讀。

| 查核項目 | 結果 |
|---|---|
| JSON 紀錄 | 24／24 筆，100% |
| notes.md | 全文 190 行，核對 90 個含引用的正文行及表格列 |
| 引用 ID | 84／84 可查，無重複對應不同網址 |
| 快照 | 82 份可核實，2 份為 JavaScript 驗證頁 |
| 大額紀錄 | 全查，含臺灣決標及未採用的印度金額 |
| 匯率 | 7 種匯率、9 筆非空折算金額均吻合 |

以下 N 為 `research/03-opensource-cost/notes.md` 行號，O 為 `data/oss_cases.json` 紀錄 ID。

## 逐條問題

### 發布前必修

| 位置 | 主張 | 引用 | snapshot 實際內容 | 嚴重度 | 建議修正 |
|---|---|---|---|---|---|
| N145 | 「付費錄音案例（IndicVoices、Vaani）」 | OSS-17、56 | OSS-56 L410–415「we collaborated with three vendors」，L475–495 描述語者招募與錄音，未載語者報酬。O06、N132 已改正。 | 高 | 將 Vaani 移出已確認付費給語者的案例。 |
| O06 L153、N71 | 官網統計「為三者中最新」 | OSS-17、18、56 | OSS-17 L13–22 列「31278.37 hr」「2122.21 hr」，沒有統計更新日期。OSS-18 L17、OSS-56 L17 分別有論文 v3、v2 日期。 | 高 | 保留查閱日，改稱採用官方統計頁的數字，刪除最新判斷。 |
| N177 | 芬蘭科學院資助轉寫「計畫 337073」 | OSS-24、57 | OSS-24 L79–80「funding the transcription of a substantial part」。OSS-57 L1244–1247 同列「337073」與「329267」，未指定轉寫經費來源。 | 中 | 與 O07、N53 同步，刪除單一計畫歸屬。 |
| O05、N63、131、159 | IndicVoices 轉寫率 22%，未交代新增來源的版本差異 | OSS-14、60 | OSS-14 L64 為 7,348／1,639 小時。新增 OSS-60 L90–92 明載「23.7K hours」「11.2K hours have already been transcribed」。 | 中 | 保留論文版 22%，另註資料集頁更新後約 47%，說明比較採用論文版。 |
| N161、163 | IndicVoices 已釋出並允許商用 | OSS-14、55、17 | OSS-55 L1044–1045 為「will be released」。實際發布證據為 OSS-60 L221–222「This dataset is released under the CC BY 4.0」。 | 中 | 兩處補引 OSS-60。事實已可核實，引用尚未同步。 |

### 可接受但須註明限制

| 位置 | 主張 | 引用 | snapshot 實際內容 | 嚴重度 | 建議修正 |
|---|---|---|---|---|---|
| O06 L158、N71 | 轉寫 10%、每區約 1,500 張圖片 | OSS-56 | L414–417 為廠商任務要求。L189 為「around 5-10% manually transcribed」，L429–431 為「1,700 to 2,000 images per district」。 | 中 | 區分廠商要求與實際蒐集量，保留官網推算的 6.8%。 |
| O09 L242、N46、81、95 | 1,285 人、140 萬段、10.1 萬小時、2,500 小時 | OSS-30、45、41、GEN-05 | 分別為「over 1,285」「+1,400,000」「over 101k hours」「more than 2,500 hours」。 | 低 | 統一保留「逾」或「至少」。 |
| N171、181、183、185 | 479 位元組、歷史價格、982 元、日薪推估未逐句附引用 | 缺漏 | INTL-98.html 確為 479 位元組。OSS-21 L182、OSS-57 L123、OSS-55 L635、675 可支持相關推估。 | 低 | 補 INTL-98、GEN-01、GEN-06、OSS-13、21、57、14、55。 |
| O06 對應的 `quote` | 官網 105 語、2,122.21 小時、165 區 | OSS-17 | L18–22 有「105」「2122.21 hr」「165」，但 `references.json` 的引文仍未收錄。 | 低 | 補逐字節錄，完成 C2 引用鏈。 |
| N67、113、136 | 印度追加捐助、AINA 年度預算與宣布投入 | OSS-16、32、33 | OSS-16 L36「The announcement was made by the EkStep Foundation」。AINA 兩份來源仍為新聞。 | 低 | 補原始公告，或記錄未取得原因。 |
| N73、75、121、155 | 「不是建庫，只是整理」「驗證比例與文本品質直接決定可用量」及過長複句 | OSS-27、53 等 | OSS-27 L92–93 只證明人工驗證占 12%，L101–104 另有自動驗證。 | 低 | 刪除過度概括的標題及因果判斷，依案例拆句。 |

## 已抽查且正確的項目

### Stage4b 已排除的六項阻擋問題

| 位置 | ref | 快照原文及核對結果 |
|---|---|---|
| O12、N45、153 | OSS-49、50 | L106「proposed budgets in the range of $10k – 100k」，另一輪 L78「larger projects $100-250k」。已分列徵案條件。 |
| O06、N117 | OSS-17 | L305「now exclusively available on Hugging Face」，L35「we hope to open source through platforms like Bhashini」。 |
| O05、N63 | OSS-55、60 | OSS-60 L65「cc-by-4.0」，L75「accept the conditions to access its files and content」。已取得實際發布證據。 |
| O07、N111、133 | OSS-21、24 | OSS-21 L182「the brunt of the 100,000-euro budget used to pay technology partner Solita」。982 元已列為跨時點比值。 |
| O23、N84 | OSS-46 | L258「nearly 1,000 participants have recorded over 1,000 hours」。已撤除未公開及英語限定。 |
| O05、N63、65、157 | OSS-14、55 | OSS-55 L635「at least 20 minutes」、L671「25-35 minutes」、L674–676「1-4 hours」「half day wages」。已改為兩種推估情境。 |

### 其餘紀錄與大額金額

| 位置 | ref | 核對結果 |
|---|---|---|
| O01–O03、N17–23、127–129 | OSS-01–08、53、TWR-100 | 150 萬、340 萬美元及重複計入警語正確。OSS-53 L1881–1882「20.21」「5.73」。 |
| O04、N34–40、110 | OSS-10–13、INTL-46 | OSS-13 L59「Te Hiku Media, supported by Dragonfly, have received an investment of $13 million」。受款及合作關係正確。 |
| O05–O06、N67、71 | OSS-15–20、55、56 | 36 crore、累計承諾 70 crore 正確。8 crore 未採用。 |
| O07、N53–55 | OSS-21–25、51、52、57 | 3,600／1,600 小時及不同版本成立。Aalto 出版日已改為 2021-11-02。 |
| O08、N29、59、112 | OSS-26–29 | 預算估計 1,400 萬歐元。OSS-28 L1173「never materialised」。SÍM 九個成員及採購關係吻合。 |
| O09–O10、N27–28、135–136 | OSS-30–33 | 英鎊折算 10,997,873 元正確。AINA 年度預算與宣布投入已分開。 |
| O11、N30、137、146 | OSS-34、35、58、GEN-06 | 70／110／200 瑞郎。重算每錄音小時約 5,333／2,793／5,079 元。 |
| O13–O18、N44、77–80 | OSS-36–40、44、53、54、61 | TWB 逾 131 小時、GigaSpeech 發布帳號、LibriSpeech CC BY 4.0、VoxPopuli 來源及 MLS 時數吻合。 |
| O19–O24、N46–47、81–84 | OSS-41–47 | Emilia、YODAS、MMS、Lingua Libre、Euphonia、bloom-speech 主要規模及授權限制可核對。 |
| N90–102、147–149 | GEN-01–05、08、09 | 專業轉寫費率、18% 不一致率、各語言工時倍數及整體資料集估算可核對。 |
| N121、139–141、161、186 | TW-01–04、20、22–24、45、51、54、TWR-45、96 | 8 件決標機關與得標廠商吻合。客語合計 115,400,000 元、馬祖語 25,784,800 元、族語案 18,420,000 元。跨時點限制已列明。 |

### 檢查表結論

| 結果 | 項目 |
|---|---|
| 通過 | A2–A4、B1、B3、C3、D1、D3–D5、E1–E3、F1–F8、G2、G5 |
| 不通過 | A1、A5、C2、G1、G3、H6、H12、H13 |
| 部分未能核實 | B2、C1 |
| 不適用本次範圍 | D2、F9–F10、G4 |
| 其餘文字檢查通過 | H1–H5、H7–H11、H14–H15 |

## 未能檢查的項目與原因

- **OSS-09、OSS-59**：兩份快照均為「Client Challenge」「Please enable JavaScript to proceed」。七年期限及 25 年典藏用途無法獨立核實，現稿已揭露。
- **原始公告及連線失敗紀錄**：部分二手報導、Lacuna RFP 的 404 與 Mozilla 存取限制無法完整重現。
- **承包統計**：依唯讀要求，在記憶體攔截檔案寫入後執行 `--strict`，無警告。另行重算主案與承包統計均為 300,684,017 元。未檢查網站呈現。

**最終判定：有條件通過。發布前須完成第一張問題表的五項修正。**
