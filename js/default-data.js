// Generic Corporate Demo Data — Safe for showing any client (no private/personal data)
window.ENT_STORAGE_KEY = "ent_cms_demo_site_v1";

window.ENT_DEFAULT_SITE = {
  version: 1,
  siteName: "晨曜數位顧問",
  brandTag: "LUMEN STUDIO",
  theme: {
    id: "indigo",
    font: "sans",
    radius: "md",
    motion: "rise",
    motionSpeed: "normal",
    motionStagger: true,
    scrollProgress: true,
    menuSide: "left",
    menuStyle: "classic",
    menuShowDesktop: true
  },
  notice: {
    enabled: true,
    text: "2026 企業數位轉型與 AI 導入顧問方案開放預約中 — 本站為互動式 Demo，右下角可自由切換整站配色。"
  },
  footer: {
    tagline: "專注於企業品牌官網、視覺化 CMS 系統與雲端自動化流程，讓技術真正為團隊省下時間。",
    address: "臺中市西屯區市政路 888 號 12F",
    phone: "(04) 2255-8800",
    email: "hello@lumenstudio.example",
    copyright: "© 2026 晨曜數位顧問 Lumen Studio. Interactive Demo."
  },
  pages: [
    {
      id: "page-home",
      title: "首頁",
      slug: "home",
      showInNav: true,
      sections: [
        {
          id: "sec-hero",
          type: "hero",
          bg: "white",
          hidden: false,
          eyebrow: "ENTERPRISE WEB & VISUAL CMS",
          title: "打造兼具品牌質感與\n自主維護能力的企業官網",
          subtitle: "從品牌視覺設計、響應式前端體驗，到免寫程式的視覺化 CMS 後台與即時數據分析，一站式協助團隊快速上線。",
          primaryLabel: "探索核心服務",
          primaryUrl: "#page:services",
          secondaryLabel: "進入 CMS 後台試用",
          secondaryUrl: "cms.html",
          pills: ["自由切換企業配色", "畫布直接點選打字", "橫幅輪播元件", "裝置與人次分離分析"]
        },
        {
          id: "sec-slider",
          type: "bannerSlider",
          bg: "white",
          hidden: false,
          heading: "",
          mode: "slide",
          fullBleed: true,
          height: 360,
          autoplay: true,
          interval: 4.5,
          transition: 0.6,
          pauseOnHover: true,
          showArrows: true,
          showDots: true,
          items: [
            {
              id: "sl-1",
              tone: "accent",
              eyebrow: "CASE STUDY 01",
              title: "企業品牌官網 × 視覺化 CMS 雙軌架構",
              subtitle: "行銷人員直接點選文字框就能更新公告、活動與頁面配色，不需等待工程排程。",
              buttonLabel: "立即試玩 CMS",
              url: "cms.html"
            },
            {
              id: "sl-2",
              tone: "dark",
              eyebrow: "CASE STUDY 02",
              title: "跨裝置即時分析：區分不重複裝置與人次",
              subtitle: "掌握目前在線裝置數、分頁熱度與近 7 日成長趨勢，決策有數據依據。",
              buttonLabel: "查看解決方案",
              url: "#page:services"
            },
            {
              id: "sl-3",
              tone: "secondary",
              eyebrow: "CASE STUDY 03",
              title: "雲端部署與自動化工作流整合",
              subtitle: "串接表單、通知推播與版本快照還原，讓網站維護既安全又省心。",
              buttonLabel: "預約免費諮詢",
              url: "#page:contact"
            }
          ]
        },
        {
          id: "sec-stats",
          type: "stats",
          bg: "soft",
          hidden: false,
          eyebrow: "PERFORMANCE & TRUST",
          heading: "以穩定交付建立長期信任",
          subtitle: "累積跨產業網站建置與系統自動化經驗，協助組織降低維護成本。",
          items: [
            { id: "st-1", value: "120+", label: "上線專案", desc: "品牌官網、入口網與系統" },
            { id: "st-2", value: "98%", label: "客戶滿意度", desc: "透明時程與完整交付教學" },
            { id: "st-3", value: "6 大", label: "主題配色系", desc: "亦支援自由選色盤自動配色" },
            { id: "st-4", value: "24h", label: "技術回應", desc: "雲端監控與即時問題排除" }
          ]
        },
        {
          id: "sec-services",
          type: "cards",
          bg: "white",
          hidden: false,
          eyebrow: "CORE CAPABILITIES",
          heading: "核心服務與解決方案",
          subtitle: "依據團隊規模與實際營運情境，彈性組合最適合的模組。",
          columns: 3,
          items: [
            {
              id: "cd-1",
              icon: "layers",
              badge: "網站建置",
              title: "企業級響應式官網",
              body: "以清晰設計系統打造桌機、平板與手機一致的品牌體驗，內建 SEO 結構與高速載入。",
              url: "#page:services",
              linkText: "了解詳情"
            },
            {
              id: "cd-2",
              icon: "palette",
              badge: "視覺化後台",
              title: "免寫程式 CMS 與自由配色",
              body: "點選畫布文字即可直接編輯排版，拖曳調整區塊順序，並隨時切換整站企業色系。",
              url: "cms.html",
              linkText: "試用後台"
            },
            {
              id: "cd-3",
              icon: "chart",
              badge: "數據洞察",
              title: "即時分析與自動化串接",
              body: "清楚區分不重複裝置與瀏覽人次，即時查看在線人數並可串接表單與推播排程。",
              url: "#page:about",
              linkText: "查看特色"
            }
          ]
        },
        {
          id: "sec-story",
          type: "mediaText",
          bg: "warm",
          hidden: false,
          layout: "image-right",
          tone: "accent",
          eyebrow: "BRAND ARCHITECTURE",
          heading: "一套架構，滿足不同產業的品牌色系與版型需求",
          body: "無論是科技顧問、教育機構、建築設計或非營利組織，都能透過同一套模組化 CMS 快速建立專屬視覺。\n\n右側工具列與浮動編輯框讓非技術人員也能直覺調整文字、顏色、底色與輪播圖片，大幅縮短專案上線時間。",
          buttonLabel: "預約專案演示",
          buttonUrl: "#page:contact"
        },
        {
          id: "sec-steps",
          type: "steps",
          bg: "white",
          hidden: false,
          eyebrow: "WORKFLOW PROCESS",
          heading: "清楚透明的合作流程",
          subtitle: "四個明確階段，讓需求、設計、開發與交付都安心可控。",
          items: [
            { id: "sp-1", num: "01", title: "需求訪談", desc: "釐清品牌定位、目標受眾、必備頁面與整合需求。" },
            { id: "sp-2", num: "02", title: "視覺與架構提案", desc: "確認配色主題、頁面資訊架構與明確的開發時程。" },
            { id: "sp-3", num: "03", title: "開發與互動預覽", desc: "分階段提供線上 Demo 網址，即時微調細節與手機體驗。" },
            { id: "sp-4", num: "04", title: "部署上線與教學", desc: "完成雲端部署與 CMS 操作教學，團隊可自主維護。" }
          ]
        },
        {
          id: "sec-testi",
          type: "testimonials",
          bg: "soft",
          hidden: false,
          eyebrow: "CLIENT TESTIMONIALS",
          heading: "合作夥伴的真實回饋",
          subtitle: "來自不同產業團隊的上線後體驗分享。",
          items: [
            {
              id: "tm-1",
              quote: "以前換一張首頁輪播圖都要等工程師幫忙，現在行銷同事打開 CMS 點幾下就發佈完成了，效率差非常多。",
              author: "林經理",
              role: "製造業品牌行銷部"
            },
            {
              id: "tm-2",
              quote: "配色系統很彈性，我們提案時直接現場拉色盤切換給主管看，一次就定案，完全不用來回改設計稿。",
              author: "陳總監",
              role: "空間設計整合團隊"
            },
            {
              id: "tm-3",
              quote: "即時數據分析把裝置跟人次分得很清楚，活動推播後立刻看得出有多少真實訪客正在瀏覽報名頁。",
              author: "張主任",
              role: "教育機構數位營運組"
            }
          ]
        },
        {
          id: "sec-cta",
          type: "cta",
          bg: "white",
          hidden: false,
          eyebrow: "READY TO START",
          title: "想親自體驗視覺化編輯與即時換色嗎？",
          subtitle: "無需註冊或登入，直接進入 CMS 後台沙盒即可測試拖曳區塊、富文本編輯與網站分析。",
          primaryLabel: "開啟 CMS 後台沙盒",
          primaryUrl: "cms.html",
          secondaryLabel: "聯絡我們",
          secondaryUrl: "#page:contact"
        }
      ]
    },
    {
      id: "page-services",
      title: "服務項目",
      slug: "services",
      showInNav: true,
      sections: [
        {
          id: "sec-srv-text",
          type: "text",
          bg: "soft",
          hidden: false,
          align: "center",
          eyebrow: "SERVICES",
          heading: "從品牌網站到營運自動化的完整方案",
          body: "每一項服務皆以「好維護、高穩定、視覺一致」為核心原則。點一下此文字區塊即可在 CMS 中直接打字修改！"
        },
        {
          id: "sec-srv-cards",
          type: "cards",
          bg: "white",
          hidden: false,
          eyebrow: "PACKAGES",
          heading: "方案模組一覽",
          subtitle: "可依需求單獨導入或整套整合。",
          columns: 3,
          items: [
            { id: "sc-1", icon: "globe", badge: "基礎型", title: "形象官網標準版", body: "含首頁、關於我們、服務項目、聯絡頁面與響應式設計，約 1～2 週交付。", url: "#page:contact", linkText: "詢問報價" },
            { id: "sc-2", icon: "layers", badge: "推薦", title: "官網＋視覺化 CMS", body: "整合自由配色系統、直接點選打字編輯框、橫幅輪播與版本快照還原。", url: "cms.html", linkText: "立即體驗" },
            { id: "sc-3", icon: "bolt", badge: "進階型", title: "數據分析與自動化", body: "加上即時在線裝置統計、表單串接、跨平台推播排程與客製權限控管。", url: "#page:contact", linkText: "預約討論" }
          ]
        },
        {
          id: "sec-srv-faq",
          type: "faq",
          bg: "soft",
          hidden: false,
          eyebrow: "FAQ",
          heading: "常見問題",
          items: [
            { id: "fq-1", q: "沒有工程背景也能自己更新網站嗎？", a: "可以！我們的 CMS 支援直接在畫布上點選打字、更換顏色與背景、拖曳區塊順序，會操作簡報就能輕鬆上手。" },
            { id: "fq-2", q: "網站顏色之後想換品牌主色怎麼辦？", a: "只要在「主題配色」面板挑選預設色系或用色盤拉選任意顏色，整站按鈕、標題裝飾、標籤與數據圖表都會自動配色。" },
            { id: "fq-3", q: "這份 Demo 的編輯內容會影響正式網站嗎？", a: "不會！這個 Demo 是純前端沙盒模式，所有編輯與數據都儲存在你自己的瀏覽器中，可放心測試並隨時一鍵重置。" }
          ]
        }
      ]
    },
    {
      id: "page-about",
      title: "關於我們",
      slug: "about",
      showInNav: true,
      sections: [
        {
          id: "sec-ab-story",
          type: "mediaText",
          bg: "white",
          hidden: false,
          layout: "image-left",
          tone: "secondary",
          eyebrow: "ABOUT US",
          heading: "讓每個團隊都能擁有好懂、好用、有質感的數位門面",
          body: "晨曜數位顧問成立於臺中，致力於以清楚的資訊架構與模組化工具，協助中小企業、專業顧問與公益組織打造長期可維護的官方網站。",
          buttonLabel: "瀏覽服務項目",
          buttonUrl: "#page:services"
        },
        {
          id: "sec-ab-stats",
          type: "stats",
          bg: "soft",
          hidden: false,
          eyebrow: "MILESTONES",
          heading: "穩健成長的團隊指標",
          subtitle: "",
          items: [
            { id: "as-1", value: "8 年+", label: "數位專案經驗", desc: "網頁設計與系統開發" },
            { id: "as-2", value: "120+", label: "交付專案數", desc: "涵蓋企業與教育機構" },
            { id: "as-3", value: "99.9%", label: "雲端穩定率", desc: "CDN 加速與自動備份" },
            { id: "as-4", value: "4.9/5", label: "客戶評分", desc: "交付後持續支援" }
          ]
        }
      ]
    },
    {
      id: "page-contact",
      title: "聯絡諮詢",
      slug: "contact",
      showInNav: true,
      sections: [
        {
          id: "sec-ct-text",
          type: "text",
          bg: "soft",
          hidden: false,
          align: "center",
          eyebrow: "CONTACT",
          heading: "與我們聯繫，啟動下一個數位專案",
          body: "歡迎透過電話或 Email 與我們討論您的品牌網站、視覺化 CMS 後台或數據分析需求。以下為 Demo 示範資訊，可在 CMS 後台自由修改。"
        },
        {
          id: "sec-ct-cards",
          type: "cards",
          bg: "white",
          hidden: false,
          eyebrow: "CHANNELS",
          heading: "聯繫方式",
          columns: 3,
          items: [
            { id: "cc-1", icon: "mail", badge: "Email", title: "hello@lumenstudio.example", body: "工作日 24 小時內回覆專案諮詢與報價需求。", url: "mailto:hello@lumenstudio.example", linkText: "寄送郵件" },
            { id: "cc-2", icon: "phone", badge: "電話", title: "(04) 2255-8800", body: "週一至週五 09:00 – 18:00 專人服務。", url: "tel:0422558800", linkText: "撥打電話" },
            { id: "cc-3", icon: "map", badge: "據點", title: "臺中市西屯區市政路 888 號", body: "歡迎提前預約實體會議或線上 Demo 簡報。", url: "cms.html", linkText: "開啟 CMS 演示" }
          ]
        }
      ]
    }
  ]
};
