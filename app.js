(() => {
  "use strict";

  const QUOTES = [
    { symbol: "2330", name: "台積電", market: "TW", currency: "TWD", exchange: "上市・電子", price: 1045, change: 1.28, volume: "24,382 張", history: [27, 32, 30, 43, 39, 51, 49, 66, 61, 76, 72, 88] },
    { symbol: "0050", name: "元大台灣50", market: "TW", currency: "TWD", exchange: "上市・ETF", price: 192.3, change: 0.63, volume: "18,120 張", history: [30, 34, 31, 41, 42, 50, 48, 56, 60, 68, 72, 80] },
    { symbol: "2317", name: "鴻海", market: "TW", currency: "TWD", exchange: "上市・電子", price: 178, change: 2.30, volume: "15,604 張", history: [24, 35, 31, 44, 40, 54, 58, 54, 67, 71, 81, 91] },
    { symbol: "2454", name: "聯發科", market: "TW", currency: "TWD", exchange: "上市・電子", price: 1320, change: -0.75, volume: "3,961 張", history: [80, 72, 76, 63, 67, 55, 59, 47, 53, 42, 38, 31] },
    { symbol: "2881", name: "富邦金", market: "TW", currency: "TWD", exchange: "上市・金融", price: 89.1, change: 0.91, volume: "8,516 張", history: [29, 35, 34, 39, 48, 44, 55, 52, 63, 67, 70, 83] },
    { symbol: "AAPL", name: "Apple", market: "US", currency: "USD", exchange: "NASDAQ・Technology", price: 235.42, change: 0.86, volume: "42.8M 股", history: [31, 34, 29, 44, 40, 49, 54, 50, 62, 67, 74, 84] },
    { symbol: "NVDA", name: "NVIDIA", market: "US", currency: "USD", exchange: "NASDAQ・Technology", price: 138.85, change: 2.14, volume: "126.1M 股", history: [24, 29, 36, 33, 45, 54, 51, 67, 63, 75, 81, 94] },
    { symbol: "MSFT", name: "Microsoft", market: "US", currency: "USD", exchange: "NASDAQ・Technology", price: 428.76, change: -0.42, volume: "18.3M 股", history: [83, 77, 75, 69, 75, 62, 66, 55, 59, 44, 41, 35] },
    { symbol: "TSLA", name: "Tesla", market: "US", currency: "USD", exchange: "NASDAQ・Automotive", price: 352.56, change: 1.73, volume: "88.4M 股", history: [25, 35, 30, 42, 46, 51, 47, 63, 70, 67, 79, 92] },
    { symbol: "SPY", name: "SPDR S&P 500 ETF", market: "US", currency: "USD", exchange: "NYSE Arca・ETF", price: 602.18, change: 0.38, volume: "36.5M 股", history: [30, 33, 37, 35, 45, 48, 46, 56, 58, 67, 72, 78] }
  ];
  const STORAGE_KEY = "papertrade.twus.v1";
  const DEFAULT_STATE = {
    cash: { TWD: 1000000, USD: 25000 },
    positions: {},
    orders: [],
    favorites: ["2330", "0050", "NVDA", "AAPL"],
    learning: { completed: [] }
  };
  const NAV_ITEMS = [
    ["overview", "總覽", "<rect x='3' y='3' width='7' height='7' rx='1.5'/><rect x='14' y='3' width='7' height='5' rx='1.5'/><rect x='14' y='12' width='7' height='9' rx='1.5'/><rect x='3' y='13' width='7' height='8' rx='1.5'/>"] ,
    ["learn", "學習中心", "<path d='M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21V5.5Z'/><path d='M4 6h13'/><path d='M8 10h8M8 14h6'/>"] ,
    ["market", "市場行情", "<path d='M3 3v18h18'/><path d='m7 14 4-4 4 3 6-7'/"],
    ["watchlist", "自選清單", "<path d='m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z'/"],
    ["trade", "模擬下單", "<path d='M7 7h14'/><path d='m17 3 4 4-4 4'/><path d='M17 17H3'/><path d='m7 13-4 4 4 4'/"],
    ["holdings", "我的持倉", "<path d='M4 19V5'/><path d='M4 19h17'/><path d='m7 15 4-5 3 2 5-7'/"],
    ["history", "委託紀錄", "<path d='M8 6h13'/><path d='M8 12h13'/><path d='M8 18h13'/><path d='M3 6h.01'/><path d='M3 12h.01'/><path d='M3 18h.01'/"]
  ];
  const GLOSSARY_TERMS = [
    { category: "basics", zh: "股票", en: "Stock", zhDefinition: "持有股票代表持有公司的一小部分。股價會波動，並不保證獲利。", enDefinition: "A stock represents a small ownership share in a company. Its price can move, and gains are not guaranteed.", zhExample: "買進 1 股台積電，代表持有公司很小的一部分。", enExample: "Buying one share of Apple means owning a very small part of the company." },
    { category: "basics", zh: "股票代號", en: "Ticker symbol", zhDefinition: "用來辨認市場商品的簡短代碼。臺股常用數字，美股常用英文字母。", enDefinition: "A short code used to identify an asset. Taiwan tickers often use numbers; U.S. tickers often use letters.", zhExample: "台積電代號 2330；Apple 代號 AAPL。", enExample: "TSMC's Taiwan ticker is 2330; Apple's U.S. ticker is AAPL." },
    { category: "basics", zh: "ETF", en: "ETF", zhDefinition: "在交易所買賣的基金，可能持有多家公司或其他資產，內容依商品而異。", enDefinition: "A fund traded on an exchange. It may hold many companies or other assets; contents vary by fund.", zhExample: "買進 ETF 前，要先查看它追蹤什麼、持有哪些標的與收取哪些費用。", enExample: "Before buying an ETF, check what it tracks, what it holds, and what fees apply." },
    { category: "basics", zh: "指數", en: "Index", zhDefinition: "用一套規則追蹤一組市場或資產的指標，本身通常不是可直接買進的股票。", enDefinition: "A measure that tracks a group of assets using defined rules. An index itself is usually not a stock you can buy directly.", zhExample: "追蹤指數的 ETF，會依基金規則持有相關資產。", enExample: "An index-tracking ETF holds assets according to the fund's rules." },
    { category: "charts", zh: "股價", en: "Share price", zhDefinition: "市場買賣形成的單股價格，會隨供需和市場資訊變化。", enDefinition: "The market price for one share. It changes with supply, demand, and market information.", zhExample: "股價上漲不代表未來一定繼續上漲。", enExample: "A rising share price does not mean it will keep rising." },
    { category: "charts", zh: "漲跌幅", en: "Percentage change", zhDefinition: "價格相對於比較基準上漲或下跌的百分比。先確認畫面比較的是哪一段期間。", enDefinition: "The percentage a price has risen or fallen relative to a reference point. Check which time period is being compared.", zhExample: "+2% 表示相對比較基準上漲 2%，不表示之後仍會上漲。", enExample: "+2% means the price is up 2% against its reference point; it does not predict what happens next." },
    { category: "charts", zh: "成交量", en: "Trading volume", zhDefinition: "一段時間內成交的股數或張數，用來觀察交易活躍程度。", enDefinition: "The number of shares or lots traded during a period. It shows trading activity, not future direction.", zhExample: "成交量變大代表交易較活躍，不等於股價一定會漲。", enExample: "Higher volume means more trading activity; it does not mean the price must rise." },
    { category: "charts", zh: "K 線", en: "Candlestick", zhDefinition: "用開盤、收盤、最高與最低價畫成的圖形；每根代表一段時間。", enDefinition: "A chart shape showing open, close, high, and low prices for one time period.", zhExample: "閱讀 K 線時，同時看實體、影線和圖表的時間區間。", enExample: "When reading a candle, check its body, wicks, and the chart's time interval." },
    { category: "orders", zh: "委託", en: "Order", zhDefinition: "透過券商送出的買進或賣出指示，包含標的、數量和委託方式。", enDefinition: "An instruction to buy or sell through a broker, including the asset, quantity, and order type.", zhExample: "送出前再次確認買賣方向、股票代號、股數和預估金額。", enExample: "Before submitting, review the side, ticker, share quantity, and estimated amount." },
    { category: "orders", zh: "市價單", en: "Market order", zhDefinition: "以市場可成交價格尋找成交機會；成交價格可能不同於送單時看到的價格。", enDefinition: "Seeks a fill at available market prices. The final price may differ from the one shown when you submit.", zhExample: "市價單重視成交機會，但無法預先固定最後成交價。", enExample: "A market order prioritizes a chance to fill, but does not set the final price in advance." },
    { category: "orders", zh: "限價單", en: "Limit order", zhDefinition: "自行設定可接受的最高買進價或最低賣出價；價格條件未達到時可能不成交。", enDefinition: "Sets the highest price you will pay or the lowest you will accept. It may not fill if the price is not reached.", zhExample: "買進限價單可以控制最高出價，但不保證成交。", enExample: "A buy limit controls your maximum price, but does not guarantee a fill." },
    { category: "orders", zh: "成交", en: "Fill", zhDefinition: "買賣委託全部或部分完成交易。限價單可能維持未成交狀態。", enDefinition: "When all or part of an order is executed. A limit order may remain unfilled.", zhExample: "查詢委託紀錄，可以分辨已成交和等待中的委託。", enExample: "Check order history to distinguish filled orders from pending ones." },
    { category: "risk", zh: "波動", en: "Volatility", zhDefinition: "價格在一段時間內上下變動的幅度。波動較大時，盈虧變化也可能較大。", enDefinition: "How much a price moves up and down over time. Larger swings can mean larger gains or losses.", zhExample: "短期漲跌不代表商品適合你的風險承受度。", enExample: "Short-term price moves do not tell you whether an asset fits your risk tolerance." },
    { category: "risk", zh: "分散投資", en: "Diversification", zhDefinition: "把資金分配到不同公司、產業或資產，降低單一標的事件的影響，但不能消除風險。", enDefinition: "Spreading investments across companies, industries, or assets can reduce the impact of one holding, but cannot remove risk.", zhExample: "持有多家公司可以降低單一公司事件的影響，市場下跌時仍可能虧損。", enExample: "Owning several companies can reduce single-company risk, but a market decline can still cause losses." },
    { category: "risk", zh: "投資報酬", en: "Investment return", zhDefinition: "投資價值和期間內現金流的變化；可能是正報酬，也可能是負報酬。", enDefinition: "The change in an investment's value and cash flows over time. Returns can be positive or negative.", zhExample: "先看清楚期間與費用，再比較報酬數字。", enExample: "Check the time period and fees before comparing return figures." },
    { category: "risk", zh: "可用資金", en: "Available cash", zhDefinition: "帳戶中尚可用來下單的現金。掛單或已買進的部位可能影響可用餘額。", enDefinition: "Cash still available for orders. Pending orders and completed purchases may reduce it.", zhExample: "下單後查看帳戶餘額，確認待成交保留資金。", enExample: "After placing an order, review the balance and any cash reserved for pending orders." },
    { category: "markets", zh: "交易幣別", en: "Trading currency", zhDefinition: "商品交易和帳戶記帳使用的貨幣。跨市場投資可能還有換匯成本與匯率風險。", enDefinition: "The currency used to trade and record an asset. Cross-market investing may add conversion costs and exchange-rate risk.", zhExample: "臺股常以 TWD 計價，美股常以 USD 計價。", enExample: "Taiwan stocks are commonly priced in TWD; U.S. stocks are commonly priced in USD." },
    { category: "markets", zh: "持倉", en: "Position", zhDefinition: "帳戶目前持有的商品與數量。持倉市值會隨價格改變。", enDefinition: "The assets and quantities currently held in an account. Position value changes with market prices.", zhExample: "買進成交後，到持倉頁查看股數與示意市值。", enExample: "After a buy fills, check the holdings page for share quantity and illustrative value." },
    { category: "markets", zh: "交易時段", en: "Trading session", zhDefinition: "交易所允許一般交易的時間；不同市場的日程與時區不同。", enDefinition: "The hours when an exchange allows regular trading. Schedules and time zones differ by market.", zhExample: "下單前確認市場是否開市，以及券商提供哪些委託時段。", enExample: "Before ordering, check whether the market is open and what order sessions your broker supports." }
  ];
  const LESSONS = [
    { id: "shares", title: "股票是什麼？", subtitle: "從一股開始理解公司所有權", duration: "4 分鐘", icon: "◉", lead: "買進一家公司的一股，代表你持有這家公司很小的一部分。股價會上下變動，獲利和虧損都有可能。", sections: [{ title: "股價不是保證收益", text: "股票價格由市場買賣形成。公司營運、投資人預期與整體市場都可能影響價格；過去上漲不代表未來一定上漲。" }, { title: "先學會看，再決定買不買", text: "先辨認公司名稱、股票代號、價格和交易幣別。臺股常見數字代號；美股常以英文字母代號表示。" }], question: "買進一股股票，最接近下列哪個意思？", options: ["把錢存進銀行並保證利息", "持有公司的一小部分", "借錢給券商"], answer: 1, explanation: "答對了。一股代表公司所有權的一小部分，但股價可能上漲也可能下跌。" },
    { id: "research", title: "股票、ETF 與挑選標的", subtitle: "先知道自己買的是什麼", duration: "5 分鐘", icon: "▦", lead: "投資前先了解買進的是一家公司，還是包含多個標的的基金。商品名稱不同，持有內容、風險和費用也不同。", sections: [{ title: "個股代表單一公司", text: "買進個股前，可以先了解公司提供什麼產品或服務、主要營收來源、競爭者和可能面臨的風險。看懂公司不代表能預測股價。" }, { title: "ETF 通常持有一籃子資產", text: "ETF 可能追蹤一個市場指數、產業或其他策略。分散在多個標的能降低單一公司事件的影響，但仍會受整體市場波動。" }, { title: "閱讀商品資料再下單", text: "查看商品說明、持有內容、管理方式與相關費用。不要只因為近期漲幅或網路熱門討論就買進。" }], question: "ETF 和單一公司股票常見的差異是什麼？", options: ["ETF 的價格不會下跌", "ETF 常包含多個標的，但仍有市場風險", "持有 ETF 就等於保證分散獲利"], answer: 1, explanation: "正確。ETF 常包含一籃子標的，但價格仍會波動，分散也不代表保證獲利。" },
    { id: "charts", title: "看懂股價圖與 K 線", subtitle: "讀出價格、方向與成交量", duration: "6 分鐘", icon: "▥", lead: "圖表把一段時間的價格變化畫出來。先看趨勢，再看單根 K 線和成交量；不要只憑一根線或一根 K 線做決定。", sections: [{ title: "折線圖看一段時間的方向", text: "折線連起不同時點的價格，容易觀察一段期間整體往上、往下或來回震盪。" }, { title: "一根 K 線記錄四個價格", text: "K 線包含開盤、收盤、最高和最低價。中間實體表示開盤與收盤的區間，上下影線延伸到最高與最低價。" }, { title: "成交量看交易活躍程度", text: "成交量表示一段時間內成交的股數或張數。量大代表交易較活躍，不等於價格一定會漲。" }], question: "K 線上下延伸的影線主要表示什麼？", options: ["公司的營收", "當天的成交股數", "這段時間內最高與最低的價格範圍"], answer: 2, explanation: "正確。影線顯示最高或最低價超出實體的部分；實體連結開盤價與收盤價。" },
    { id: "orders", title: "買進、賣出與委託方式", subtitle: "市價單和限價單怎麼選", duration: "5 分鐘", icon: "↔", lead: "下單前先選方向、標的、委託方式和股數。送出前再看一次價格、預估金額與交易幣別。", sections: [{ title: "市價單：優先尋找成交", text: "市價委託會以市場當時可成交的價格尋找成交機會，最後成交價可能與畫面看到的價格不同。" }, { title: "限價單：自己設定價格", text: "買進限價是願意支付的最高價格；賣出限價是願意接受的最低價格。價格條件沒有達到時，委託可能不會成交。" }, { title: "送出前做一次檢查", text: "確認買或賣、股票代號、委託方式、股數、預估金額和 TWD／USD 幣別。" }], question: "限價買進委託的主要作用是什麼？", options: ["保證立刻成交", "設定自己願意支付的最高價格", "保證不會虧損"], answer: 1, explanation: "答對了。限價能控制委託價格，但不保證成交，也不保證獲利。" },
    { id: "risk", title: "風險、分散與資金規劃", subtitle: "先想清楚能承受多少波動", duration: "5 分鐘", icon: "⌁", lead: "投資前先安排生活預備金，再決定可用於投資的金額。不要把所有資金集中在單一標的，也不要把分散誤當成沒有風險。", sections: [{ title: "分散可以降低單一標的影響", text: "持有不同公司或產業，能降低單一公司事件對整體部位的影響；但整體市場下跌時，分散投資仍可能虧損。" }, { title: "先算投入後還剩多少", text: "預估金額＝委託價格 × 股數。練習時可先用小股數熟悉流程，並保留足夠可用資金。" }, { title: "不懂的商品先不要急著買", text: "看懂商品、費用和可能風險後再做決定。槓桿、融資和選擇權等商品風險較高，初學時可先不碰。" }], question: "分散投資通常能做什麼？", options: ["保證每年獲利", "降低單一公司事件對整體部位的影響", "讓市場下跌時不會虧損"], answer: 1, explanation: "正確。分散有助於降低集中在單一公司的風險，但無法消除整體市場風險。" },
    { id: "practice", title: "完成第一次模擬下單", subtitle: "用小股數走一遍買進流程", duration: "7 分鐘", icon: "✓", lead: "現在用模擬帳戶練習：選市場和股票、選委託方式、輸入股數、檢查預估金額，最後確認委託。", sections: [{ title: "練習時留意這些欄位", text: "股票代號用來確認商品；委託方式決定成交條件；股數會直接影響預估金額。每一步都可以返回修改。" }, { title: "成交後查看持倉和紀錄", text: "已成交的模擬委託會增加持倉或可用資金；未成交的限價委託會保留在委託紀錄中，可以模擬成交或取消。" }], question: "按下送出前，哪一項最值得再核對一次？", options: ["只有股票名稱", "只有當日漲跌幅", "買賣方向、代號、股數和預估金額"], answer: 2, explanation: "很好。核對交易方向、標的和金額能減少下錯單的機會。這裡仍是模擬交易。" },
    { id: "currency", title: "臺股、美股與交易成本", subtitle: "幣別、費用和市場差異", duration: "4 分鐘", icon: "＄", lead: "臺股練習帳戶使用新臺幣，美股練習帳戶使用美元。跨市場投資還要理解換匯、交易時間和各自的費用規則。", sections: [{ title: "分清楚 TWD 和 USD", text: "本練習 App 將臺幣和美元資產分開顯示，不做匯率換算。實際跨境交易時，匯率變動可能影響以本國貨幣計算的報酬。" }, { title: "費用會影響結果", text: "券商手續費、交易相關稅費和換匯成本會因市場、商品與券商規則不同而變動。本練習版未計入費用，實際交易前要查詢券商最新費率。" }, { title: "留意市場規則", text: "各市場交易時段、股數單位和委託規則可能不同。下單前確認商品與券商畫面的說明。" }], question: "本模擬 App 的美元資金會自動換算成臺幣嗎？", options: ["會，並使用即時匯率", "不會，臺幣和美元分開顯示", "只有下單時才會換算"], answer: 1, explanation: "正確。本版本把兩種幣別分開練習，也沒有連線取得即時匯率。" }
  ];
  const LESSONS_EN = [
    { id: "shares", title: "What Is a Stock?", subtitle: "Start with one share to understand ownership", duration: "4 min", icon: "◉", lead: "Buying one share means owning a very small part of a company. Stock prices can rise or fall, so both gains and losses are possible.", sections: [{ title: "A stock price does not guarantee a return", text: "Market buying and selling set stock prices. A company's business, investor expectations, and the broader market can all affect its price. A past gain does not guarantee future gains." }, { title: "Learn to read the basics first", text: "Start by identifying a company's name, ticker symbol, price, and trading currency. Taiwan stocks commonly use numbers; U.S. stocks commonly use letters." }], question: "What does buying one share most closely mean?", options: ["Depositing money in a bank with guaranteed interest", "Owning a small part of a company", "Lending money to a brokerage"], answer: 1, explanation: "Correct. One share represents a small ownership stake, but its price can rise or fall." },
    { id: "research", title: "Stocks, ETFs, and Choosing What to Buy", subtitle: "Know what you are buying first", duration: "5 min", icon: "▦", lead: "Before investing, learn whether you are buying one company or a fund that holds multiple investments. Their contents, risks, and fees can differ.", sections: [{ title: "An individual stock represents one company", text: "Before buying a stock, learn what the company sells, where its revenue comes from, who its competitors are, and what risks it faces. Understanding a company does not let you predict its stock price." }, { title: "An ETF often holds a basket of assets", text: "An ETF may track a market index, an industry, or another strategy. Holding multiple investments can reduce the impact of one company's problems, but the fund can still move with the broader market." }, { title: "Read the product details before placing an order", text: "Review what the fund holds, how it is managed, and what fees apply. Do not buy only because of recent gains or online buzz." }], question: "What is a common difference between an ETF and one company's stock?", options: ["An ETF cannot lose value", "An ETF often holds multiple investments but still has market risk", "An ETF guarantees diversified gains"], answer: 1, explanation: "Correct. An ETF often holds a basket of assets, but its price can still move. Diversification does not guarantee a gain." },
    { id: "charts", title: "Reading Price Charts and Candlesticks", subtitle: "Understand price direction and volume", duration: "6 min", icon: "▥", lead: "Charts show how prices change over time. Start with the trend, then look at individual candlesticks and trading volume. Do not make a decision from one line or candle alone.", sections: [{ title: "A line chart shows direction over time", text: "A line connects prices from different points in time, making it easier to see whether the overall movement is up, down, or sideways." }, { title: "One candlestick records four prices", text: "A candlestick shows the open, close, high, and low. Its body shows the open-to-close range; its wicks extend to the high and low." }, { title: "Volume shows how actively an asset traded", text: "Trading volume is the number of shares or lots traded during a period. Higher volume means more trading activity; it does not mean the price must rise." }], question: "What do the wicks of a candlestick mainly show?", options: ["Company revenue", "The number of shares traded that day", "The high-to-low price range for the period"], answer: 2, explanation: "Correct. The wicks show prices above or below the candle body. The body connects the opening and closing prices." },
    { id: "orders", title: "Buying, Selling, and Order Types", subtitle: "When to use market or limit orders", duration: "5 min", icon: "↔", lead: "Before placing an order, choose a side, symbol, order type, and share quantity. Then review the price, estimated amount, and currency.", sections: [{ title: "Market order: seek an immediate fill", text: "A market order seeks a fill at the prices currently available. The final execution price may differ from the price shown on screen." }, { title: "Limit order: set your own price", text: "A buy limit is the most you are willing to pay; a sell limit is the least you are willing to accept. If the price condition is not met, the order may not fill." }, { title: "Review the order before submitting", text: "Check buy or sell, ticker symbol, order type, share quantity, estimated amount, and whether the currency is TWD or USD." }], question: "What does a buy limit order mainly do?", options: ["Guarantees an immediate fill", "Sets the highest price you are willing to pay", "Guarantees that you will not lose money"], answer: 1, explanation: "Correct. A limit controls the order price, but it does not guarantee a fill or a profit." },
    { id: "risk", title: "Risk, Diversification, and Planning", subtitle: "Decide how much volatility you can handle", duration: "5 min", icon: "⌁", lead: "Set aside an emergency fund before deciding how much you can invest. Avoid putting everything into one asset, and remember that diversification does not remove all risk.", sections: [{ title: "Diversification can reduce single-company risk", text: "Holding different companies or industries can reduce the effect of one company's problems on your portfolio. But diversified investments can still lose value when the overall market falls." }, { title: "Estimate what you will have left", text: "Estimated order amount = order price × share quantity. Practice with a small number of shares and keep enough cash available." }, { title: "Do not rush into products you do not understand", text: "Understand the product, fees, and possible risks first. Leveraged products, margin, and options carry higher risks and can be left for later." }], question: "What can diversification usually do?", options: ["Guarantee a profit every year", "Reduce the impact of one company's problems on your portfolio", "Prevent losses when the market falls"], answer: 1, explanation: "Correct. Diversification can reduce concentration in one company, but it cannot remove broad market risk." },
    { id: "practice", title: "Place Your First Practice Order", subtitle: "Walk through a buy order with a small quantity", duration: "7 min", icon: "✓", lead: "Practice with the paper account: choose a market and stock, select an order type, enter a quantity, review the estimated amount, and confirm the order.", sections: [{ title: "Review these fields while practicing", text: "The ticker identifies the asset; the order type sets the fill condition; and the quantity affects the estimated amount. You can go back and change each step." }, { title: "Check your holdings and history after a fill", text: "A filled practice order updates your holdings or cash balance. An unfilled limit order stays in Order History, where you can simulate a fill or cancel it." }], question: "What should you double-check before submitting?", options: ["Only the company name", "Only today's percentage change", "Buy or sell, ticker, quantity, and estimated amount"], answer: 2, explanation: "Good. Checking the side, asset, and amount can help prevent order-entry mistakes. This is still a practice trade." },
    { id: "currency", title: "Taiwan and U.S. Markets, Currencies, and Costs", subtitle: "Learn the market and currency differences", duration: "4 min", icon: "＄", lead: "The Taiwan practice account uses New Taiwan dollars; the U.S. practice account uses U.S. dollars. Cross-market investing also involves currency conversion, trading hours, and market-specific fees.", sections: [{ title: "Keep TWD and USD separate", text: "This practice app displays TWD and USD assets separately and does not convert between them. In real cross-border investing, exchange-rate changes can affect returns measured in your home currency." }, { title: "Costs affect results", text: "Brokerage commissions, transaction taxes, and currency-conversion costs vary by market, product, and broker. This practice version does not include fees; check your broker's current fee schedule before investing." }, { title: "Check each market's rules", text: "Trading hours, share quantities, and order rules can differ across markets. Review the asset details and your broker's order screen before placing a trade." }], question: "Does this practice app automatically convert U.S. dollars to TWD?", options: ["Yes, at the live exchange rate", "No, TWD and USD are displayed separately", "Only when you place an order"], answer: 1, explanation: "Correct. This version keeps the two currencies separate and does not fetch live exchange rates." }
  ];
  const EN_TEXT = {
    "總覽": "Overview", "學習中心": "Learning", "市場行情": "Markets", "自選清單": "Watchlist", "模擬下單": "Practice Order", "我的持倉": "Portfolio", "委託紀錄": "Order History",
    "學習與市場": "LEARN & MARKETS", "交易練習": "PAPER TRADING", "安全練習模式": "Safe Practice Mode", "所有委託與資產均為本機模擬資料，不會連接真實券商。": "All orders and assets are simulated on this device. No brokerage account is connected.", "重設練習帳戶": "Reset practice account", "新手練習版": "Beginner Practice", "從零開始學習": "Learn from the beginning", "教學示意・非即時報價": "Illustrative data · Not real-time", "安裝 App": "Install app", "已加入裝置": "has been installed",
    "臺股": "Taiwan stocks", "美股": "U.S. stocks", "臺幣": "New Taiwan dollars", "美元": "U.S. dollars", "台積電": "TSMC", "元大台灣50": "Yuanta Taiwan 50", "鴻海": "Hon Hai Precision", "聯發科": "MediaTek", "富邦金": "Fubon Financial", "上市・電子": "TWSE · Electronics", "上市・ETF": "TWSE · ETF", "上市・金融": "TWSE · Financials", "NASDAQ・Technology": "NASDAQ · Technology", "NASDAQ・Automotive": "NASDAQ · Automotive", "NYSE Arca・ETF": "NYSE Arca · ETF", "24,382 張": "24,382 lots", "18,120 張": "18,120 lots", "15,604 張": "15,604 lots", "3,961 張": "3,961 lots", "8,516 張": "8,516 lots", "42.8M 股": "42.8M shares", "126.1M 股": "126.1M shares", "18.3M 股": "18.3M shares", "88.4M 股": "88.4M shares", "36.5M 股": "36.5M shares",
    "早安，今天想練習什麼？": "Good morning. What would you like to practice today?", "在模擬環境熟悉報價、委託與持倉管理。以下價格為示意資料。": "Practice reading quotes, placing orders, and managing holdings in a simulated environment. Prices below are illustrative.", "我的自選": "My Watchlist", "追蹤關注標的，一鍵進入練習下單": "Track assets and start a practice order in one tap", "查看全部　→": "View all →", "自選清單目前是空的": "Your watchlist is empty", "報價為教學示意，不是即時行情": "Illustrative quotes · Not real-time", "共 ": "Total: ", "檔": "assets", "練習帳戶概況": "Practice Account Summary", "幣別分開計算，不做匯率換算": "Currencies are kept separate; no conversion", "帳戶": "account", "可用 ": "Available ", "持倉 ": "Holdings ", "今日 ": "Today ", "市場焦點": "Market Highlights", "從熱門標的開始練習": "Start with popular assets", "全部行情　→": "All markets →", "臺幣帳戶資產": "TWD account value", "美元帳戶資產": "USD account value", "PAPERTRADE / 練習帳戶": "PAPERTRADE / PRACTICE ACCOUNT", "練習資產": "Practice Assets",
    "＋ 開始下單": "+ Start an order", "開始下單": "Start an order", "把想觀察的標的加入清單，集中進行練習。": "Add assets you want to follow and practice from one list.", "臺灣與美國熱門標的。報價是內建示意資料，不會即時更新。": "Popular Taiwan and U.S. assets. Quotes are built-in examples and do not update in real time.", "行情以靜態範例展示，非即時或歷史正式行情。": "Static illustrative quotes, not live or official historical market data.", "這個市場尚無自選標的。可以先到市場行情加入關注。": "No watchlist assets in this market yet. Add some from Markets.", "找不到符合條件的股票，試試代號或名稱。": "No matching assets. Try a ticker or name.", "搜尋代號或名稱": "Search ticker or name", "商品": "Asset", "成交價": "Last price", "成交量": "Volume", "漲跌幅": "Change", "下單": "Trade", "移除自選": "Remove from watchlist", "加入自選": "Add to watchlist", "查看 ": "View ", " 圖表": " chart", "臺股色彩": "Taiwan colors", "美股色彩": "U.S. colors", "折線圖": "Line chart", "K 線圖": "Candlestick chart", "較早": "Earlier", "較近": "More recent", "折線連起每個時點的價格": "The line connects prices over time", "K 線展示開盤、收盤、最高與最低價": "Candles show open, close, high, and low", "下方柱體為示意成交量": "Bars below show illustrative volume", "模擬圖，不代表真實走勢": "Illustrative chart · Not real market history", "報價與走勢為教學示意": "Illustrative quote and price movement", "價格走勢示意圖": "illustrative price chart", "K 線與成交量示意圖": "illustrative candlestick and volume chart", "模擬資產變化示意圖": "illustrative practice account value chart", "TWD・臺北市場": "TWD · Taiwan market", "USD・美國市場": "USD · U.S. market",
    "BEGINNER PATH / 新手學習路線": "BEGINNER PATH", "從零開始，學會看懂股票與下單": "Learn to understand stocks and orders from the ground up", "用白話圖解、短課程和模擬練習，一步一步建立投資基本概念。": "Build investing basics step by step with plain-language lessons, diagrams, and practice.", "零基礎也能開始": "A fresh start for beginners", "先看懂，再練習。": "Understand first. Practice next.", "從股票代表什麼開始，學會讀股價圖、分辨委託方式，再用練習帳戶走一次買賣流程。": "Learn what a stock represents, read price charts, compare order types, and walk through a trade in a practice account.", "重新複習課程": "Review the lessons", "繼續學習：": "Continue learning: ", "你的學習進度": "Your learning progress", " 課": " lessons", "% 完成": "% complete", "基礎課程已完成": "Beginner lessons complete", "下一課：": "Next lesson: ", "只用練習資金，不會連接真實券商": "Practice funds only. No real brokerage account is connected.", "LEARNING PATH / 學習地圖": "LEARNING PATH", "七堂課，建立投資入門概念": "Seven lessons to build investing basics", "每課約 4–7 分鐘": "About 4–7 minutes per lesson", "✓ 已完成": "✓ Complete", "第 ": "Lesson ", "開始學習 →": "Start lesson →", "再看一次 ↗": "Review ↗", "課程是投資教育與模擬練習，不是個人化投資建議。股票價格會波動，投入資金前先理解商品與風險。": "Lessons are for education and practice, not personalized investment advice. Stock prices can fluctuate; understand an asset and its risks before investing.",
    "一家公司由許多股份組成": "A company is made up of many shares", "一股代表其中很小的一份": "One share represents a small part", "所有權示意": "Illustration of ownership", "你持有的一股": "One share you own", "其他股份": "Other shares", "示意圖，不代表實際持股比例": "Illustration only; not an actual ownership percentage", "兩種常見投資標的": "Two common types of investments", "買進前先確認商品內容與風險": "Understand the asset and its risks before buying", "概念圖": "Concept illustration", "公司": "Company", "個股": "Individual stock", "持有單一公司的股份，報酬與風險和這家公司及市場有關。": "Represents ownership in one company; returns and risks depend on the company and market.", "公司營運": "Company business", "產業風險": "Industry risk", "或": "OR", "一檔商品可能包含多家公司或其他資產，內容依商品而不同。": "One fund may hold multiple companies or other assets; holdings vary by fund.", "看持有內容": "Review holdings", "看管理費用": "Review fees", "ETF 的持有標的也可能集中在少數公司或產業；先閱讀商品說明。": "An ETF may still be concentrated in a few companies or industries. Read its details first.",
    "折線圖：觀察價格方向": "Line chart: see price direction", "示意資料": "Illustrative data", "每根 K 線記錄四個價格": "Each candlestick records four prices", "實體看開盤與收盤；影線延伸到高點與低點": "The body shows open and close; wicks extend to the high and low", "每根 K 線代表一段時間": "Each candlestick represents a time period", "下方柱體：成交量": "Bars below: trading volume", "影線：最高／最低價": "Wicks: high / low", "實體：開盤／收盤價": "Body: open / close", "柱體：成交量": "Bars: trading volume", "常見慣例：臺股上漲常用紅色、美股上漲常用綠色；不同 App 可自訂顏色，先看圖例。": "A common convention uses red for gains in Taiwan and green for gains in the U.S. Apps may use other colors, so check the legend.", "兩種常見委託方式": "Two common order types", "成交速度與價格控制各有不同": "They differ in fill speed and price control", "市價單": "Market order", "按市場當時可成交的價格，優先尋找成交機會。": "Seeks a fill at prices currently available in the market.", "成交機會": "Chance of a fill", "較優先": "Higher priority", "成交價格": "Execution price", "不預先固定": "Not fixed in advance", "限價單": "Limit order", "自己設定願意買進或賣出的價格，條件不到可能不成交。": "Set the price you are willing to buy or sell at; the order may not fill if the price is not reached.", "價格控制": "Price control", "可設定": "Set by you", "不保證": "Not guaranteed", "分散投資示意": "Diversification illustration", "不同部位分散在多家公司或類別": "Holdings spread across companies or categories", "不代表報酬": "Not a return forecast", "多個": "Multiple", "部位": "holdings", "產業 A": "Industry A", "產業 B": "Industry B", "產業 C": "Industry C", "保留資金": "Cash reserve", "可用投資資金": "Available investment funds", "先保留生活預備金": "Set aside an emergency fund first", "→ 再規劃每筆金額": "→ Then plan each investment", "一次模擬下單的五個步驟": "Five steps for a practice order", "每一步都先看清楚再繼續": "Review each step before continuing", "選市場": "Choose a market", "選標的": "Choose an asset", "核對股票代號和名稱": "Check the ticker and name", "選委託": "Choose an order type", "市價或自行設定限價": "Market or your own limit price", "輸入股數": "Enter share quantity", "查看預估委託金額": "Review the estimated order amount", "確認委託": "Review the order", "成交後到持倉查看": "Check your holdings after the fill", "兩種帳戶幣別分開記錄": "Two account currencies are tracked separately", "本練習版不做匯率換算": "This practice version does not convert currencies", "臺股練習帳戶": "Taiwan practice account", "用新臺幣看可用資金與持倉": "See available funds and holdings in TWD", "＋／匯率變動 →": "+ / exchange-rate changes →", "美股練習帳戶": "U.S. practice account", "用美元看可用資金與持倉": "See available funds and holdings in USD", "跨市場實際投資可能有換匯成本與匯率風險；請查看券商的最新費用說明。": "Cross-market investing may involve conversion costs and exchange-rate risk. Check your broker's current fee schedule.",
    "返回學習路線": "Back to learning path", "LESSON ": "LESSON ", "QUICK CHECK / 小測驗": "QUICK CHECK", "再想一想。 ": "Try again. ", "答對了。": "Correct. ", "正確。": "Correct. ", "很好。": "Well done. ", "選一個答案，答對後會記錄這堂課的進度。": "Choose an answer. A correct answer will save your progress.", "回到課程列表": "Back to lessons", "開始模擬下單　→": "Start a practice order →", "下一課": "Next lesson", "繼續下一課": "Continue to next lesson", "查看學習進度　→": "View learning progress →", "新手小提醒": "Beginner tip", "先理解商品和風險，再決定是否投入真實資金。這裡的價格與圖表都是練習用示意。": "Understand an asset and its risks before investing real money. Prices and charts here are for practice only.", "你的課程進度": "Your lesson progress", "課已完成": " lessons complete", " · 本課已完成": " · This lesson complete",
    "PRACTICE / ORDER TICKET": "PRACTICE / ORDER TICKET", "一步一步核對標的、委託方式、股數和金額；每個欄位都有入門提示。": "Review the asset, order type, share quantity, and amount step by step. Each field includes a beginner tip.", "委託內容": "Order details", "模擬委託": "Practice order", "買入": "Buy", "賣出": "Sell", "市場與商品": "Market and asset", "先核對代號、公司名稱與幣別": "Check the ticker, company name, and currency", "臺股・TWD": "Taiwan · TWD", "美股・USD": "U.S. · USD", "股票代號用來辨認商品；臺股金額以新臺幣計，美股金額以美元計。": "The ticker identifies the asset. Taiwan orders use TWD; U.S. orders use USD.", "委託方式": "Order type", "市價": "Market", "限價": "Limit", "市價單按市場價格尋找成交；限價單自己設定價格，但可能等不到成交。": "A market order seeks a fill at available prices. A limit order lets you set the price but may not fill.", "委託價格": "Limit price", "每股 TWD": "TWD per share", "每股 USD": "USD per share", "股數": "Shares", "可用 ": "Available ", "股數 × 每股價格 ≈ 預估委託金額。練習先從小股數開始。": "Shares × price per share ≈ estimated order amount. Start with a small quantity.", "預估委託價格": "Estimated order price", "委託股數": "Order quantity", "預估委託金額": "Estimated order amount", "確認買入": "Confirm buy", "確認賣出": "Confirm sell", "練習版未計入券商手續費、交易稅、匯率與市場規則差異；股數以整股數量記錄。報價不代表即時價格。": "This practice version excludes broker fees, transaction taxes, currency conversion, and market-rule differences. Orders use whole shares. Quotes are not real-time.", "練習帳戶 · 可用資金": "practice account · available funds", "下單與資產都以原幣別分開計算": "Orders and assets are kept in their original currencies", "模擬持倉市值": "Practice holdings value", "待成交保留資金": "Funds reserved for open orders", "目前持有 ": "Current holdings: ", "練習下單流程": "Practice order flow", "先熟悉委託資訊，再自行評估風險": "Learn the order details, then consider the risks", "選擇市場與標的": "Choose a market and asset", "留意臺股與美股的交易幣別不同。": "Note that Taiwan and U.S. trades use different currencies.", "輸入委託方式與股數": "Enter the order type and quantity", "市價單按示意價格成交；限價單可掛單等待。": "Market orders fill at the illustrative price; limit orders can wait for their price.", "確認預估金額": "Review the estimated amount", "送出後只會記錄在這台裝置的練習帳戶。": "The order is saved only in this device's practice account.",
    "市值 · ": "value · ", "參考價格 ": "Reference price ", "賣出練習": "Practice sell", "還沒有模擬持倉。從市場行情選擇標的，開始一次練習委託。": "No practice holdings yet. Choose an asset in Markets to place a practice order.", "PORTFOLIO / 練習資產": "PORTFOLIO / PRACTICE ASSETS", "查看模擬成交後的部位。顯示金額不含交易費用、稅項或匯率換算。": "Review positions after practice fills. Values exclude transaction fees, taxes, and currency conversion.", "持倉明細": "Position details", "持倉數量以已成交的模擬委託計算": "Quantities are based on filled practice orders", " 個部位": " positions", "市價委託": "Market order", "限價委託": "Limit order",
    "委託中": "Open", "已取消": "Cancelled", "已成交": "Filled", "模擬成交": "Simulate fill", "取消": "Cancel", "委託類型": "Order type", "委託紀錄": "Order History", "ORDERS / 練習紀錄": "ORDERS / PRACTICE HISTORY", "查看成交、掛單與取消狀態。掛單可在此模擬成交或取消。": "Review filled, open, and cancelled orders. Simulate a fill or cancel an open order here.", "限價掛單說明": "About open limit orders", "未達示意條件的限價委託會保持待成交。你可以在此手動模擬成交或取消委託。": "A limit order stays open until its illustrative price condition is met. You can simulate a fill or cancel it here.", "所有委託": "All orders", " 筆，最新的委託顯示在最上方": " orders, newest first", " 筆待處理": " open", "委託標的": "Asset", "委託價": "Order price", "狀態": "Status", "目前沒有委託紀錄。開始下單練習後，紀錄會顯示在這裡。": "No order history yet. Practice orders will appear here.",
    "確認買入委託": "Confirm buy order", "確認賣出委託": "Confirm sell order", "請核對商品、股數與預估金額": "Review the asset, quantity, and estimated amount", "委託方向": "Side", "委託價格": "Order price", "交易幣別": "Currency", "模擬環境：這筆委託只會改變本機練習帳戶，不會送到券商或交易所。": "Practice mode: this order only updates the local practice account. It is not sent to a broker or exchange.", "返回修改": "Go back and edit", "請輸入 1 至 1,000,000 之間的整數股數。": "Enter a whole-share quantity from 1 to 1,000,000.", "請輸入有效的限價。": "Enter a valid limit price.", "可用資金不足。此單估計需要 ": "Not enough available funds. This order is estimated to require ", "可賣出股數不足，目前可賣 ": "Not enough shares to sell. Available to sell: ", " 股。": " shares.", "PaperTrade 已加入裝置": "PaperTrade has been installed", "已加入自選": "added to Watchlist", "已從自選移除": "removed from Watchlist", "模擬委託已成交": "Practice order filled", "限價單已掛出，資金已保留": "Limit order opened; funds reserved", "掛單已取消，可用資金已返還": "Order cancelled; funds returned", "已按委託價模擬成交": "Practice fill recorded at the limit price", "持倉股數不足，請先檢查其他掛單": "Not enough shares held. Check other open orders first.", "練習帳戶已重設": "Practice account reset", "要清除本機練習紀錄，並將資金重設為 NT$1,000,000 與 US$25,000 嗎？": "Clear this device's practice history and reset funds to NT$1,000,000 and US$25,000?"
  };
  Object.assign(EN_TEXT, { "市價單": "Market order", "限價單": "Limit order" });
  const EN_TEXT_ENTRIES = Object.entries(EN_TEXT).sort((a, b) => b[0].length - a[0].length);
  let language = localStorage.getItem("papertrade.language") === "en" ? "en" : "zh";
  function isEnglish() { return language === "en"; }
  function displayLessons() { return isEnglish() ? LESSONS_EN : LESSONS; }
  function localizeText(value) {
    if (!isEnglish()) return value;
    return EN_TEXT_ENTRIES.reduce((text, [zh, en]) => text.split(zh).join(en), String(value));
  }
  function localizeMarkup(markup) {
    const localized = localizeText(markup);
    return isEnglish() ? localized.replace(/>股</g, ">shares<") : localized;
  }
  let state = loadState();
  let currentView = "learn";
  let currentMarket = "TW";
  let searchTerm = "";
  let glossarySearch = "";
  let glossaryCategory = "all";
  let selectedChartSymbol = "2330";
  let chartMode = "line";
  let currentLessonId = "shares";
  const lessonFeedback = {};
  let orderDraft = { symbol: "2330", side: "buy", type: "market", quantity: 1, limitPrice: "" };
  let deferredInstallPrompt = null;
  let toastTimer = null;

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (!saved) return structuredClone(DEFAULT_STATE);
      return {
        cash: { ...DEFAULT_STATE.cash, ...(saved.cash || {}) },
        positions: saved.positions || {},
        orders: Array.isArray(saved.orders) ? saved.orders : [],
        favorites: Array.isArray(saved.favorites) ? saved.favorites : [...DEFAULT_STATE.favorites],
        learning: { completed: Array.isArray(saved.learning?.completed) ? saved.learning.completed : [] }
      };
    } catch (_) { return structuredClone(DEFAULT_STATE); }
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function money(value, currency, compact = false) {
    const digits = currency === "TWD" ? 0 : 2;
    const formatted = new Intl.NumberFormat(isEnglish() ? "en-US" : "zh-TW", {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
      notation: compact && Math.abs(value) >= 1000000 ? "compact" : "standard"
    }).format(value);
    return `${currency === "TWD" ? "NT$" : "US$"}${formatted}`;
  }

  function number(value, digits = 0) {
    return new Intl.NumberFormat(isEnglish() ? "en-US" : "zh-TW", { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value);
  }

  function quoteOf(symbol) { return QUOTES.find((q) => q.symbol === symbol) || QUOTES[0]; }
  function activeQuotes() { return QUOTES.filter((q) => q.market === currentMarket); }
  function held(symbol) { return Number(state.positions[symbol] || 0); }
  function reservedShares(symbol) {
    return state.orders.filter((o) => o.symbol === symbol && o.side === "sell" && o.status === "pending").reduce((sum, o) => sum + o.quantity, 0);
  }
  function freeShares(symbol) { return Math.max(0, held(symbol) - reservedShares(symbol)); }
  function reservedCash(currency) {
    return state.orders.filter((o) => o.currency === currency && o.side === "buy" && o.status === "pending").reduce((sum, o) => sum + o.limitPrice * o.quantity, 0);
  }
  function positionsValue(currency) {
    return Object.entries(state.positions).reduce((sum, [symbol, qty]) => {
      const q = quoteOf(symbol);
      return q.currency === currency ? sum + qty * q.price : sum;
    }, 0);
  }
  function equity(currency) { return Number(state.cash[currency] || 0) + reservedCash(currency) + positionsValue(currency); }
  function dayPnl(currency) {
    return Object.entries(state.positions).reduce((sum, [symbol, qty]) => {
      const q = quoteOf(symbol);
      return q.currency === currency ? sum + qty * q.price * q.change / (100 + q.change) : sum;
    }, 0);
  }
  function toneClass(q) {
    if (q.change >= 0) return q.market === "TW" ? "rise-tw" : "rise-us";
    return q.market === "TW" ? "fall-tw" : "fall-us";
  }
  function currencyLabel(currency) { return currency === "TWD" ? "臺幣" : "美元"; }
  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
  }
  function iconSvg(body) { return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`; }
  function navButton(item, mobile = false) {
    const isActive = currentView === item[0] || (item[0] === "learn" && currentView === "lesson");
    return `<button class="nav-item ${isActive ? "active" : ""}" data-action="navigate" data-view="${item[0]}" aria-label="${item[1]}">${iconSvg(item[2])}<span>${item[1]}</span></button>`;
  }
  function chartPath(values, width = 720, height = 150) {
    const pad = 8;
    const min = Math.min(...values);
    const max = Math.max(...values);
    const span = Math.max(1, max - min);
    const points = values.map((v, i) => `${pad + i * (width - pad * 2) / (values.length - 1)},${height - pad - (v - min) * (height - pad * 2) / span}`);
    return { line: `M${points.join(" L")}`, area: `M${pad},${height - pad} L${points.join(" L")} L${width - pad},${height - pad} Z` };
  }
  function portfolioChart() {
    const paths = chartPath([33, 37, 35, 43, 41, 47, 45, 51, 49, 59, 61, 66, 63, 73, 71, 79, 84, 81, 92]);
    return `<svg class="asset-chart" viewBox="0 0 720 150" preserveAspectRatio="none" role="img" aria-label="模擬資產變化示意圖"><defs><linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#59c2a2" stop-opacity=".22"/><stop offset="1" stop-color="#59c2a2" stop-opacity="0"/></linearGradient></defs><path class="chart-grid" d="M0 35H720 M0 75H720 M0 115H720"/><path class="chart-fill" d="${paths.area}"/><path class="chart-line" d="${paths.line}"/></svg>`;
  }
  function miniChart(q) {
    const p = chartPath(q.history, 100, 38);
    const stroke = q.change >= 0 ? (q.market === "TW" ? "#dd6960" : "#35a781") : (q.market === "TW" ? "#34a27f" : "#dd6960");
    return `<svg class="metric-mini" viewBox="0 0 100 38" aria-hidden="true"><path d="${p.line}" fill="none" stroke="${stroke}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }
  function lineChart(q, compact = false) {
    const height = compact ? 155 : 190;
    const p = chartPath(q.history, 720, height);
    return `<svg class="learning-line-chart" viewBox="0 0 720 ${height}" preserveAspectRatio="none" role="img" aria-label="${escapeHtml(q.symbol)} 價格走勢示意圖"><defs><linearGradient id="lineFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#58b99a" stop-opacity=".2"/><stop offset="1" stop-color="#58b99a" stop-opacity="0"/></linearGradient></defs><path class="chart-grid" d="M0 35H720 M0 75H720 M0 115H720 M0 155H720"/><path d="${p.area}" fill="url(#lineFill)"/><path class="chart-line" d="${p.line}"/></svg>`;
  }
  function candlestickChart(q, compact = false) {
    const width = 720;
    const height = compact ? 190 : 225;
    const values = q.history;
    const lowBase = Math.min(...values) - 9;
    const highBase = Math.max(...values) + 9;
    const y = (value) => 14 + (highBase - value) / (highBase - lowBase) * (height - 70);
    const up = q.market === "TW" ? "#d95d55" : "#259d78";
    const down = q.market === "TW" ? "#259d78" : "#d95d55";
    const bars = values.map((value, index) => {
      const open = index === 0 ? value - 3 : values[index - 1];
      const close = value;
      const high = Math.max(open, close) + 3 + (index % 3);
      const low = Math.min(open, close) - 3 - ((index + 1) % 3);
      const x = 34 + index * 57;
      const color = close >= open ? up : down;
      const top = Math.min(y(open), y(close));
      const bodyHeight = Math.max(4, Math.abs(y(open) - y(close)));
      const volumeHeight = 9 + (values[index] % 22);
      return `<g><line x1="${x + 12}" y1="${y(high)}" x2="${x + 12}" y2="${y(low)}" stroke="${color}" stroke-width="2"/><rect x="${x + 4}" y="${top}" width="16" height="${bodyHeight}" rx="2" fill="${color}"/><rect x="${x + 3}" y="${height - volumeHeight - 5}" width="18" height="${volumeHeight}" rx="2" fill="${color}" opacity=".28"/></g>`;
    }).join("");
    return `<svg class="learning-candle-chart" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" role="img" aria-label="${escapeHtml(q.symbol)} K 線與成交量示意圖"><path class="chart-grid" d="M0 35H720 M0 75H720 M0 115H720 M0 155H720"/><path d="M0 ${height - 40}H720" stroke="#dfe6ed" stroke-width="1" stroke-dasharray="4 5"/>${bars}</svg>`;
  }
  function quoteIdentity(q, selectable = false) {
    const tag = selectable ? "button" : "div";
    return `<${tag} class="quote-identity ${selectable ? "quote-select" : ""}" ${selectable ? `data-action="select-chart" data-symbol="${q.symbol}" aria-label="查看 ${escapeHtml(q.symbol)} 圖表"` : ""}><div class="ticker-avatar">${escapeHtml(q.symbol.slice(0, 4))}</div><div style="min-width:0"><div class="ticker-main">${escapeHtml(q.symbol)}</div><div class="ticker-sub">${escapeHtml(q.name)}</div></div></${tag}>`;
  }
  function quoteRow(q, table = false) {
    const actions = table
      ? `<div class="quote-actions"><button class="favorite-btn ${state.favorites.includes(q.symbol) ? "is-favorite" : ""}" data-action="favorite" data-symbol="${q.symbol}" aria-label="${state.favorites.includes(q.symbol) ? "移除自選" : "加入自選"}">${state.favorites.includes(q.symbol) ? "★" : "☆"}</button><button class="quote-action" data-action="trade-symbol" data-symbol="${q.symbol}">下單</button></div>`
      : `<button class="quote-action" data-action="trade-symbol" data-symbol="${q.symbol}">下單</button>`;
    return `<div class="${table ? "market-row" : "quote-row"}">${quoteIdentity(q, table)}<div class="quote-price">${money(q.price, q.currency)}</div>${table ? `<div class="quote-price">${escapeHtml(q.volume)}</div>` : ""}<div class="quote-delta ${toneClass(q)}">${q.change > 0 ? "+" : ""}${number(q.change, 2)}%</div>${actions}</div>`;
  }
  function quoteTable(qs) {
    if (!qs.length) return `<div class="market-empty">找不到符合條件的股票，試試代號或名稱。</div>`;
    return `<div class="table-head"><span>商品</span><span>成交價</span><span>成交量</span><span>漲跌幅</span><span></span></div>${qs.map((q) => quoteRow(q, true)).join("")}`;
  }
  function pageHeading(kicker, title, description, action = true) {
    return `<div class="welcome-row"><div><div class="page-kicker">${kicker}</div><h1 class="page-title">${title}</h1><p class="page-description">${description}</p></div>${action ? `<button class="primary-btn" data-action="navigate" data-view="trade">＋ 開始下單</button>` : ""}</div>`;
  }
  function currencyMetric(currency) {
    const positions = positionsValue(currency);
    const pnl = dayPnl(currency);
    const quote = QUOTES.find((q) => q.currency === currency);
    const pnlText = pnl >= 0 ? "+" : "−";
    return `<article class="metric-card ${currency === "TWD" ? "featured" : ""}"><div class="metric-top"><span>${currency === "TWD" ? "臺幣帳戶資產" : "美元帳戶資產"}</span><span class="currency-tag">${currency === "TWD" ? "TWD" : "USD"}</span></div><div class="metric-value">${money(equity(currency), currency, true)}</div><div class="metric-foot">持倉 ${money(positions, currency)}　<span class="metric-change">今日 ${pnlText}${money(Math.abs(pnl), currency)}</span></div>${currency === "TWD" ? miniChart(quote) : ""}</article>`;
  }
  function overviewPage() {
    const favorites = state.favorites.map(quoteOf);
    const tw = QUOTES.filter((q) => q.market === "TW").slice(0, 4);
    const us = QUOTES.filter((q) => q.market === "US").slice(0, 3);
    return `${pageHeading("PAPERTRADE / 練習帳戶", "早安，今天想練習什麼？", "在模擬環境熟悉報價、委託與持倉管理。以下價格為示意資料。")}
      <div class="metric-grid">${currencyMetric("TWD")}${currencyMetric("USD")}</div>
      <div class="content-grid"><section class="panel"><div class="panel-heading"><div><h2 class="panel-title">我的自選</h2><div class="panel-subtitle">追蹤關注標的，一鍵進入練習下單</div></div><button class="text-btn" data-action="navigate" data-view="watchlist">查看全部　→</button></div><div class="quote-list">${favorites.length ? favorites.map((q) => quoteRow(q)).join("") : `<div class="empty-state">自選清單目前是空的</div>`}</div><div class="panel-footer"><span>報價為教學示意，不是即時行情</span><span>共 ${favorites.length} 檔</span></div></section>
      <section class="panel"><div class="panel-heading"><div><h2 class="panel-title">練習帳戶概況</h2><div class="panel-subtitle">幣別分開計算，不做匯率換算</div></div><span class="currency-tag">Paper</span></div><div class="balance-stack">${["TWD", "USD"].map((c) => `<div class="balance-row"><div class="balance-label"><div class="currency-icon ${c === "USD" ? "us" : ""}">${c === "TWD" ? "NT" : "US"}</div><div><div class="balance-name">${currencyLabel(c)}帳戶</div><div class="balance-small">可用 ${money(state.cash[c], c)}</div></div></div><div class="balance-number">${money(equity(c), c)}<small>持倉 ${money(positionsValue(c), c)}</small></div></div>`).join("")}</div><div class="section-divider"></div><div class="panel-heading"><div><h2 class="panel-title">市場焦點</h2><div class="panel-subtitle">從熱門標的開始練習</div></div><button class="text-btn" data-action="navigate" data-view="market">全部行情　→</button></div><div class="quote-list">${[...tw.slice(0, 2), ...us.slice(0, 1)].map((q) => quoteRow(q)).join("")}</div></section></div>`;
  }
  function marketChartPanel() {
    let q = quoteOf(selectedChartSymbol);
    if (q.market !== currentMarket) q = activeQuotes()[0];
    selectedChartSymbol = q.symbol;
    return `<section class="panel market-chart-panel"><div class="market-chart-heading"><div><div class="market-chart-title">${quoteIdentity(q)}<span class="currency-tag">${q.market === "TW" ? "臺股・TWD" : "美股・USD"}</span></div><div class="market-chart-price">${money(q.price, q.currency)} <span class="quote-delta ${toneClass(q)}">${q.change > 0 ? "+" : ""}${number(q.change, 2)}%</span></div><div class="panel-subtitle">${escapeHtml(q.name)} ・${escapeHtml(q.exchange)} ・報價與走勢為教學示意</div></div><div class="chart-mode-switch"><button class="market-option ${chartMode === "line" ? "active" : ""}" data-action="chart-mode" data-mode="line">折線圖</button><button class="market-option ${chartMode === "candle" ? "active" : ""}" data-action="chart-mode" data-mode="candle">K 線圖</button></div></div><div class="market-chart-wrap">${chartMode === "line" ? lineChart(q) : candlestickChart(q)}</div><div class="chart-axis-labels"><span>較早</span><span>較近</span></div><div class="chart-legend"><span><i class="legend-line"></i>${chartMode === "line" ? "折線連起每個時點的價格" : "K 線展示開盤、收盤、最高與最低價"}</span>${chartMode === "candle" ? `<span><i class="legend-volume"></i>下方柱體為示意成交量</span>` : ""}<span class="chart-disclaimer">模擬圖，不代表真實走勢</span></div></section>`;
  }
  function marketPage(watchOnly = false) {
    const base = watchOnly ? state.favorites.map(quoteOf).filter((q) => q.market === currentMarket) : activeQuotes();
    const term = searchTerm.trim().toLowerCase();
    const filtered = base.filter((q) => `${q.symbol} ${q.name} ${q.exchange}`.toLowerCase().includes(term));
    return `${pageHeading(watchOnly ? "YOUR LIST / 自選" : "MARKETS / 市場", watchOnly ? "自選清單" : "市場行情", watchOnly ? "把想觀察的標的加入清單，集中進行練習。" : "臺灣與美國熱門標的。報價是內建示意資料，不會即時更新。")}
      ${marketChartPanel()}<section class="panel quote-panel"><div class="toolbar-row"><div class="market-switch"><button class="market-option ${currentMarket === "TW" ? "active" : ""}" data-action="market" data-market="TW">臺股</button><button class="market-option ${currentMarket === "US" ? "active" : ""}" data-action="market" data-market="US">美股</button></div><label class="search-box">${iconSvg("<circle cx='11' cy='11' r='7'/><path d='m20 20-4-4'/>")}<input id="market-search" type="search" placeholder="搜尋代號或名稱" value="${escapeHtml(searchTerm)}" autocomplete="off"></label><span class="currency-tag">${currentMarket === "TW" ? "TWD・臺北市場" : "USD・美國市場"}</span></div>${watchOnly && !filtered.length && !term ? `<div class="empty-state"><div class="empty-icon">☆</div>這個市場尚無自選標的。可以先到市場行情加入關注。</div>` : quoteTable(filtered)}<div class="panel-footer"><span>行情以靜態範例展示，非即時或歷史正式行情。</span><span>${filtered.length} 檔</span></div></section>`;
  }
  function learnPage() {
    const lessons = displayLessons();
    const completed = state.learning.completed;
    const count = completed.length;
    const percent = Math.round(count / LESSONS.length * 100);
    const nextLesson = lessons.find((lesson) => !completed.includes(lesson.id)) || lessons[0];
    return `${pageHeading("BEGINNER PATH / 新手學習路線", "從零開始，學會看懂股票與下單", "用白話圖解、短課程和模擬練習，一步一步建立投資基本概念。", false)}
      <section class="learning-hero"><div class="learning-hero-copy"><div class="learning-tag">零基礎也能開始</div><h2>先看懂，再練習。</h2><p>從股票代表什麼開始，學會讀股價圖、分辨委託方式，再用練習帳戶走一次買賣流程。</p><button class="primary-btn" data-action="open-lesson" data-lesson="${nextLesson.id}">${count === LESSONS.length ? "重新複習課程" : `繼續學習：${nextLesson.title}`}　→</button></div><div class="learning-progress"><div class="progress-top"><span>你的學習進度</span><strong>${count} / ${LESSONS.length} 課</strong></div><div class="progress-track"><span style="width:${percent}%"></span></div><div class="progress-foot"><span>${percent}% 完成</span><span>${count === LESSONS.length ? "基礎課程已完成" : `下一課：${nextLesson.title}`}</span></div><div class="learning-safety"><span>✦</span>只用練習資金，不會連接真實券商</div></div></section>
      <div class="learning-section-heading"><div><div class="page-kicker">LEARNING PATH / 學習地圖</div><h2 class="section-title">七堂課，建立投資入門概念</h2></div><div class="learning-tool-actions"><span class="currency-tag">每課約 4–7 分鐘</span><button class="quiet-btn glossary-open" data-action="navigate" data-view="glossary">${isEnglish() ? "Investment glossary" : "投資小字典"} ↗</button></div></div>
      <div class="lesson-grid">${lessons.map((lesson, index) => {
        const done = completed.includes(lesson.id);
        const numberLabel = done ? "✓ 已完成" : (isEnglish() ? `Lesson ${index + 1}` : `第 ${index + 1} 課`);
        return `<button class="lesson-card ${done ? "is-complete" : ""}" data-action="open-lesson" data-lesson="${lesson.id}"><div class="lesson-card-top"><span class="lesson-icon">${lesson.icon}</span><span class="lesson-number">${numberLabel}</span></div><h3>${lesson.title}</h3><p>${lesson.subtitle}</p><div class="lesson-card-foot"><span>${lesson.duration}</span><span>${done ? "再看一次 ↗" : "開始學習 →"}</span></div></button>`;
      }).join("")}</div>
      <div class="learning-disclaimer"><span>ⓘ</span><p>課程是投資教育與模擬練習，不是個人化投資建議。股票價格會波動，投入資金前先理解商品與風險。</p></div>`;
  }
  function matchingGlossaryTerms() {
    const query = glossarySearch.trim().toLowerCase();
    return GLOSSARY_TERMS.filter((term) => {
      const categoryMatch = glossaryCategory === "all" || term.category === glossaryCategory;
      const searchMatch = !query || `${term.zh} ${term.en} ${term.zhDefinition} ${term.enDefinition} ${term.zhExample} ${term.enExample}`.toLowerCase().includes(query);
      return categoryMatch && searchMatch;
    });
  }
  function glossaryResults() {
    const terms = matchingGlossaryTerms();
    if (!terms.length) return `<div class="empty-state glossary-empty">${isEnglish() ? "No matching terms. Try another word or category." : "找不到相符名詞，試試其他關鍵字或分類。"}</div>`;
    const categoryNames = isEnglish()
      ? { basics: "Basics", charts: "Charts", orders: "Orders", risk: "Risk", markets: "Markets" }
      : { basics: "基礎概念", charts: "圖表", orders: "下單", risk: "風險", markets: "市場" };
    return terms.map((term) => `<article class="glossary-card"><div class="glossary-card-top"><span class="glossary-category">${categoryNames[term.category]}</span><span class="glossary-term-en">${isEnglish() ? term.zh : term.en}</span></div><h3>${isEnglish() ? term.en : term.zh}</h3><p>${isEnglish() ? term.enDefinition : term.zhDefinition}</p><div class="glossary-example"><strong>${isEnglish() ? "Example" : "例子"}</strong><span>${isEnglish() ? term.enExample : term.zhExample}</span></div></article>`).join("");
  }
  function glossaryPage() {
    const categories = isEnglish()
      ? [["all", "All"], ["basics", "Basics"], ["charts", "Charts"], ["orders", "Orders"], ["risk", "Risk"], ["markets", "Markets"]]
      : [["all", "全部"], ["basics", "基礎概念"], ["charts", "圖表"], ["orders", "下單"], ["risk", "風險"], ["markets", "市場"]];
    const terms = matchingGlossaryTerms();
    return `<button class="lesson-back" data-action="navigate" data-view="learn">← ${isEnglish() ? "Back to learning" : "返回學習中心"}</button>${pageHeading(isEnglish() ? "BEGINNER TOOL / LEARNING" : "新手工具 / 學習", isEnglish() ? "Investment glossary" : "投資小字典", isEnglish() ? "Search common investing terms and read a plain-language explanation with an example." : "查找常見投資名詞，搭配白話解釋與情境例子。", false)}<section class="panel glossary-toolbar"><label class="search-box glossary-search">${iconSvg("<circle cx='11' cy='11' r='7'/><path d='m20 20-4-4'/>")}<input id="glossary-search" type="search" value="${escapeHtml(glossarySearch)}" placeholder="${isEnglish() ? "Search Chinese or English terms" : "搜尋中英文名詞"}" autocomplete="off"></label><div class="glossary-categories" role="group" aria-label="${isEnglish() ? "Term categories" : "名詞分類"}">${categories.map(([key, label]) => `<button class="market-option ${glossaryCategory === key ? "active" : ""}" data-action="glossary-category" data-category="${key}" aria-pressed="${glossaryCategory === key}">${label}</button>`).join("")}</div><div class="glossary-count" id="glossary-count">${isEnglish() ? `Showing ${terms.length} terms` : `目前顯示 ${terms.length} 個名詞`}</div></section><div class="glossary-grid" id="glossary-results" aria-live="polite">${glossaryResults()}</div><div class="learning-disclaimer"><span>ⓘ</span><p>${isEnglish() ? "This glossary is for learning. Definitions are simplified; review product documents and current broker information before investing." : "名詞解釋僅供入門學習，內容經過簡化；實際投資前仍要閱讀商品文件與券商最新資訊。"}</p></div>`;
  }
  function lessonVisual(lesson) {
    if (lesson.id === "shares") return `<div class="lesson-visual ownership-visual"><div class="visual-heading"><div><strong>一家公司由許多股份組成</strong><span>一股代表其中很小的一份</span></div><span class="visual-chip">所有權示意</span></div><div class="share-units"><div class="share-unit active"></div><div class="share-unit"></div><div class="share-unit"></div><div class="share-unit"></div><div class="share-unit"></div><div class="share-unit"></div><div class="share-unit"></div><div class="share-unit"></div><div class="share-unit"></div><div class="share-unit"></div></div><div class="visual-caption"><span><i class="dot-green"></i>你持有的一股</span><span><i class="dot-gray"></i>其他股份</span><small>示意圖，不代表實際持股比例</small></div></div>`;
    if (lesson.id === "research") return `<div class="lesson-visual"><div class="visual-heading"><div><strong>兩種常見投資標的</strong><span>買進前先確認商品內容與風險</span></div><span class="visual-chip">概念圖</span></div><div class="research-grid"><article class="research-card company"><div class="research-symbol">公司</div><strong>個股</strong><p>持有單一公司的股份，報酬與風險和這家公司及市場有關。</p><div class="research-tags"><span>公司營運</span><span>產業風險</span></div></article><div class="research-arrow">或</div><article class="research-card fund"><div class="research-symbol basket"><i></i><i></i><i></i><i></i></div><strong>ETF</strong><p>一檔商品可能包含多家公司或其他資產，內容依商品而不同。</p><div class="research-tags"><span>看持有內容</span><span>看管理費用</span></div></article></div><div class="color-note">ETF 的持有標的也可能集中在少數公司或產業；先閱讀商品說明。</div></div>`;
    if (lesson.id === "charts") {
      const q = activeQuotes()[0];
      return `<div class="lesson-visual chart-lesson-visual"><div class="lesson-chart-header"><div><strong>折線圖：觀察價格方向</strong><span>${q.symbol} ${q.name} ・示意資料</span></div><div class="market-switch"><button class="market-option ${currentMarket === "TW" ? "active" : ""}" data-action="lesson-market" data-market="TW">臺股色彩</button><button class="market-option ${currentMarket === "US" ? "active" : ""}" data-action="lesson-market" data-market="US">美股色彩</button></div></div><div class="lesson-chart-box">${lineChart(q, true)}<div class="chart-axis-labels"><span>較早</span><span>較近</span></div></div><div class="lesson-chart-header candle-heading"><div><strong>K 線圖：每根 K 線記錄四個價格</strong><span>實體看開盤與收盤；影線延伸到高點與低點</span></div></div><div class="lesson-chart-box">${candlestickChart(q, true)}<div class="chart-axis-labels"><span>每根 K 線代表一段時間</span><span>下方柱體：成交量</span></div></div><div class="candle-legend"><span><i class="legend-wick"></i>影線：最高／最低價</span><span><i class="legend-body"></i>實體：開盤／收盤價</span><span><i class="legend-volume"></i>柱體：成交量</span></div><div class="color-note">常見慣例：臺股上漲常用紅色、美股上漲常用綠色；不同 App 可自訂顏色，先看圖例。</div></div>`;
    }
    if (lesson.id === "orders") return `<div class="lesson-visual"><div class="visual-heading"><div><strong>兩種常見委託方式</strong><span>成交速度與價格控制各有不同</span></div></div><div class="order-compare-grid"><article class="order-compare market"><div class="compare-icon">↗</div><strong>市價單</strong><p>按市場當時可成交的價格，優先尋找成交機會。</p><div class="compare-line"><span>成交機會</span><b>較優先</b></div><div class="compare-line"><span>成交價格</span><b>不預先固定</b></div></article><article class="order-compare limit"><div class="compare-icon">⌖</div><strong>限價單</strong><p>自己設定願意買進或賣出的價格，條件不到可能不成交。</p><div class="compare-line"><span>價格控制</span><b>可設定</b></div><div class="compare-line"><span>成交機會</span><b>不保證</b></div></article></div></div>`;
    if (lesson.id === "risk") return `<div class="lesson-visual"><div class="visual-heading"><div><strong>分散投資示意</strong><span>不同部位分散在多家公司或類別</span></div><span class="visual-chip">不代表報酬</span></div><div class="diversification-layout"><div class="donut-chart"><div><strong>多個</strong><span>部位</span></div></div><div class="donut-legend"><span><i style="background:#65c3a4"></i>產業 A</span><span><i style="background:#8fa8d8"></i>產業 B</span><span><i style="background:#f1bf61"></i>產業 C</span><span><i style="background:#d9e1ea"></i>保留資金</span></div></div><div class="risk-equation"><span>可用投資資金</span><b>先保留生活預備金</b><span>→ 再規劃每筆金額</span></div></div>`;
    if (lesson.id === "practice") return `<div class="lesson-visual"><div class="visual-heading"><div><strong>一次模擬下單的五個步驟</strong><span>每一步都先看清楚再繼續</span></div></div><div class="practice-steps">${[["01", "選市場", "臺股 TWD 或美股 USD"], ["02", "選標的", "核對股票代號和名稱"], ["03", "選委託", "市價或自行設定限價"], ["04", "輸入股數", "查看預估委託金額"], ["05", "確認委託", "成交後到持倉查看"]].map((step) => `<div class="practice-step"><span>${step[0]}</span><strong>${step[1]}</strong><small>${step[2]}</small></div>`).join("")}</div></div>`;
    return `<div class="lesson-visual"><div class="visual-heading"><div><strong>兩種帳戶幣別分開記錄</strong><span>本練習版不做匯率換算</span></div></div><div class="currency-visual"><div class="currency-example tw"><span>臺股練習帳戶</span><strong>NT$ TWD</strong><small>用新臺幣看可用資金與持倉</small></div><div class="currency-arrow">＋／匯率變動 →</div><div class="currency-example us"><span>美股練習帳戶</span><strong>US$ USD</strong><small>用美元看可用資金與持倉</small></div></div><div class="color-note">跨市場實際投資可能有換匯成本與匯率風險；請查看券商的最新費用說明。</div></div>`;
  }
  function lessonPage(id) {
    const lessons = displayLessons();
    const lesson = lessons.find((item) => item.id === id) || lessons[0];
    currentLessonId = lesson.id;
    const index = LESSONS.findIndex((item) => item.id === lesson.id);
    const feedback = lessonFeedback[lesson.id] || "";
    const done = state.learning.completed.includes(lesson.id);
    const next = lessons[index + 1];
    return `<button class="lesson-back" data-action="navigate" data-view="learn">← 返回學習路線</button>${pageHeading(`LESSON ${String(index + 1).padStart(2, "0")} / ${lesson.duration}`, lesson.title, lesson.lead, false)}<div class="lesson-detail-grid"><article class="panel lesson-body"><div class="lesson-lead-card"><span class="lesson-lead-icon">${lesson.icon}</span><p>${lesson.lead}</p></div>${lessonVisual(lesson)}<div class="lesson-sections">${lesson.sections.map((section, i) => `<section class="lesson-section"><span class="lesson-section-no">${String(i + 1).padStart(2, "0")}</span><div><h3>${section.title}</h3><p>${section.text}</p></div></section>`).join("")}</div><section class="quiz-card"><div class="quiz-kicker">QUICK CHECK / 小測驗</div><h3>${lesson.question}</h3><div class="quiz-options">${lesson.options.map((option, i) => `<button class="quiz-option ${feedback && i === lesson.answer ? "correct" : ""} ${feedback === "wrong" && lessonFeedback[`${lesson.id}-choice`] === i ? "incorrect" : ""}" data-action="quiz-answer" data-lesson="${lesson.id}" data-option="${i}"><span>${String.fromCharCode(65 + i)}</span>${option}</button>`).join("")}</div>${feedback ? `<div class="quiz-feedback ${feedback}">${feedback === "correct" ? "✓ " : "再想一想。 "}${lesson.explanation}</div>` : `<div class="quiz-hint">選一個答案，答對後會記錄這堂課的進度。</div>`}</section><div class="lesson-navigation"><button class="quiet-btn" data-action="navigate" data-view="learn">回到課程列表</button>${lesson.id === "practice" ? `<button class="primary-btn" data-action="navigate" data-view="trade">開始模擬下單　→</button>` : next ? `<button class="primary-btn" data-action="open-lesson" data-lesson="${next.id}">${done ? "下一課" : "繼續下一課"}　→</button>` : `<button class="primary-btn" data-action="navigate" data-view="learn">查看學習進度　→</button>`}</div></article><aside class="lesson-aside"><div class="lesson-aside-card"><div class="aside-icon">✦</div><strong>新手小提醒</strong><p>先理解商品和風險，再決定是否投入真實資金。這裡的價格與圖表都是練習用示意。</p></div><div class="lesson-aside-card progress-aside"><strong>你的課程進度</strong><div class="progress-track"><span style="width:${Math.round(state.learning.completed.length / LESSONS.length * 100)}%"></span></div><span>${state.learning.completed.length} / ${LESSONS.length} 課已完成${done ? " · 本課已完成" : ""}</span></div></aside></div>`;
  }
  function orderPreview() {
    const q = quoteOf(orderDraft.symbol);
    const qty = Math.max(0, Math.floor(Number(orderDraft.quantity) || 0));
    const limit = Number(orderDraft.limitPrice) || q.price;
    const price = orderDraft.type === "limit" ? limit : q.price;
    const amount = price * qty;
    const shares = orderDraft.side === "sell" ? freeShares(q.symbol) : 0;
    return { q, qty, price, amount, shares, cash: Number(state.cash[q.currency] || 0) };
  }
  function tradePage() {
    const q = quoteOf(orderDraft.symbol);
    const preview = orderPreview();
    const symbols = QUOTES;
    const estimated = orderDraft.type === "market" ? q.price : (Number(orderDraft.limitPrice) || q.price);
    return `${pageHeading("PRACTICE / ORDER TICKET", "模擬下單", "一步一步核對標的、委託方式、股數和金額；每個欄位都有入門提示。", false)}
      <div class="order-layout"><section class="order-panel"><div class="order-header"><h2 class="panel-title">委託內容</h2><span class="demo-pill">模擬委託</span></div><div class="side-switch"><button class="side-btn ${orderDraft.side === "buy" ? "active buy" : ""}" data-action="side" data-side="buy">買入</button><button class="side-btn ${orderDraft.side === "sell" ? "active sell" : ""}" data-action="side" data-side="sell">賣出</button></div>
      <div class="field" style="margin-top:17px"><label class="field-label" for="symbol-select">市場與商品<span class="field-help">先核對代號、公司名稱與幣別</span></label><div class="symbol-select-wrap"><select class="field-control symbol-select" id="symbol-select"><optgroup label="臺股・TWD">${symbols.filter((item) => item.market === "TW").map((item) => `<option value="${item.symbol}" ${item.symbol === q.symbol ? "selected" : ""}>${item.symbol}　${item.name}</option>`).join("")}</optgroup><optgroup label="美股・USD">${symbols.filter((item) => item.market === "US").map((item) => `<option value="${item.symbol}" ${item.symbol === q.symbol ? "selected" : ""}>${item.symbol}　${item.name}</option>`).join("")}</optgroup></select><span class="select-chevron">⌄</span></div><div class="symbol-detail"><div><div class="symbol-detail-name">${q.symbol}　${q.name}</div><div class="symbol-detail-sub">${q.exchange} · ${currencyLabel(q.currency)}</div></div><div><div class="symbol-detail-price">${money(q.price, q.currency)}</div><div class="symbol-detail-sub ${toneClass(q)}" style="text-align:right">${q.change > 0 ? "+" : ""}${number(q.change, 2)}%</div></div></div><p class="field-teaching">股票代號用來辨認商品；臺股金額以新臺幣計，美股金額以美元計。</p></div>
      <div class="field"><div class="field-label">委託方式</div><div class="order-type-tabs"><button class="type-option ${orderDraft.type === "market" ? "active" : ""}" data-action="order-type" data-type="market">市價</button><button class="type-option ${orderDraft.type === "limit" ? "active" : ""}" data-action="order-type" data-type="limit">限價</button></div><p class="field-teaching">市價單按市場價格尋找成交；限價單自己設定價格，但可能等不到成交。</p><button class="text-btn glossary-inline" data-action="open-glossary" data-category="orders">${isEnglish() ? "Learn order terms →" : "查看下單名詞 →"}</button></div>
      ${orderDraft.type === "limit" ? `<div class="field"><label class="field-label" for="limit-price">委託價格<span class="field-help">${q.currency === "TWD" ? "每股 TWD" : "每股 USD"}</span></label><div class="input-with-unit"><input class="field-control" id="limit-price" type="number" min="0.01" step="${q.currency === "TWD" ? "0.1" : "0.01"}" value="${escapeHtml(orderDraft.limitPrice || String(q.price))}"><span class="input-unit">${q.currency}</span></div></div>` : ""}
      <div class="field"><label class="field-label" for="quantity">股數<span class="field-help">可用 ${orderDraft.side === "sell" ? `${number(preview.shares)} 股` : money(preview.cash, q.currency)}</span></label><div class="input-with-unit"><input class="field-control" id="quantity" type="number" min="1" max="1000000" step="1" value="${escapeHtml(orderDraft.quantity)}" inputmode="numeric"><span class="input-unit">股</span></div><p class="field-teaching">股數 × 每股價格 ≈ 預估委託金額。練習先從小股數開始。</p></div>
      <div class="estimate-box" id="order-estimate"><div class="estimate-line"><span>預估委託價格</span><strong>${money(estimated, q.currency)} / 股</strong></div><div class="estimate-line"><span>委託股數</span><strong>${number(preview.qty)} 股</strong></div><div class="estimate-line total"><span>預估委託金額</span><strong>${money(preview.amount, q.currency)}</strong></div></div>
      <button class="primary-btn order-submit" data-action="open-confirm">確認${orderDraft.side === "buy" ? "買入" : "賣出"}</button><p class="order-note">練習版未計入券商手續費、交易稅、匯率與市場規則差異；股數以整股數量記錄。報價不代表即時價格。</p></section>
      <aside><div class="account-card"><div class="caption">${currencyLabel(q.currency)}練習帳戶 · 可用資金</div><div class="account-value">${money(state.cash[q.currency], q.currency)}</div><div class="account-currency">下單與資產都以原幣別分開計算</div><div class="account-lines"><div><span>模擬持倉市值</span><strong>${money(positionsValue(q.currency), q.currency)}</strong></div><div><span>待成交保留資金</span><strong>${money(reservedCash(q.currency), q.currency)}</strong></div><div><span>目前持有 ${q.symbol}</span><strong>${number(held(q.symbol))} 股</strong></div></div></div>
      <section class="panel"><div class="panel-heading"><div><h2 class="panel-title">練習下單流程</h2><div class="panel-subtitle">先熟悉委託資訊，再自行評估風險</div></div></div><div class="steps-list"><div class="step-row"><span class="step-no">1</span><div class="step-copy"><strong>選擇市場與標的</strong>留意臺股與美股的交易幣別不同。</div></div><div class="step-row"><span class="step-no">2</span><div class="step-copy"><strong>輸入委託方式與股數</strong>市價單按示意價格成交；限價單可掛單等待。</div></div><div class="step-row"><span class="step-no">3</span><div class="step-copy"><strong>確認預估金額</strong>送出後只會記錄在這台裝置的練習帳戶。</div></div></div></section></aside></div>`;
  }
  function holdingsPage() {
    const entries = Object.entries(state.positions).filter(([, qty]) => qty > 0).map(([symbol, qty]) => ({ q: quoteOf(symbol), qty }));
    const cards = entries.length ? entries.map(({ q, qty }) => {
      const value = qty * q.price;
      const pnl = value * q.change / (100 + q.change);
      return `<article class="holding-card"><div class="holding-head">${quoteIdentity(q)}<span class="currency-tag">${q.currency}</span></div><div class="holding-value">${money(value, q.currency)}</div><div class="holding-meta">${q.symbol} 市值 · ${number(qty)} 股</div><div class="holding-bottom"><span>參考價格 ${money(q.price, q.currency)}</span><strong class="${toneClass(q)}">${pnl >= 0 ? "+" : "−"}${money(Math.abs(pnl), q.currency)}</strong></div><div style="display:flex;justify-content:flex-end;margin-top:11px"><button class="quote-action" data-action="trade-symbol" data-symbol="${q.symbol}" data-side="sell">賣出練習</button></div></article>`;
    }).join("") : `<div class="empty-state" style="grid-column:1/-1"><div class="empty-icon">⌁</div>還沒有模擬持倉。從市場行情選擇標的，開始一次練習委託。</div>`;
    return `${pageHeading("PORTFOLIO / 練習資產", "我的持倉", "查看模擬成交後的部位。顯示金額不含交易費用、稅項或匯率換算。")}
      <div class="metric-grid">${currencyMetric("TWD")}${currencyMetric("USD")}</div><section class="panel"><div class="panel-heading"><div><h2 class="panel-title">持倉明細</h2><div class="panel-subtitle">持倉數量以已成交的模擬委託計算</div></div><span class="currency-tag">${entries.length} 個部位</span></div><div class="holdings-grid">${cards}</div></section>`;
  }
  function orderTypeName(order) { return order.type === "market" ? "市價" : "限價"; }
  function historyPage() {
    const rows = [...state.orders].sort((a, b) => b.createdAt - a.createdAt);
    const content = rows.length ? rows.map((o) => {
      const q = quoteOf(o.symbol);
      const time = new Date(o.createdAt).toLocaleString(isEnglish() ? "en-US" : "zh-TW", { month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false });
      const status = o.status === "pending" ? `<span class="status-pill pending">委託中</span>` : o.status === "cancelled" ? `<span class="status-pill cancelled">已取消</span>` : `<span class="status-pill">已成交</span>`;
      const action = o.status === "pending" ? `<div class="history-action"><button class="secondary-btn" data-action="fill-order" data-id="${o.id}">模擬成交</button><button class="danger-btn" data-action="cancel-order" data-id="${o.id}">取消</button></div>` : `<span style="color:#a1acb9;text-align:right">${orderTypeName(o)}</span>`;
      const unitPrice = o.status === "filled" ? o.fillPrice : (o.type === "limit" ? o.limitPrice : q.price);
      return `<div class="history-row"><div><div class="history-symbol">${o.side === "buy" ? "買入" : "賣出"}　${o.symbol}</div><div class="history-date">${time} · ${q.name}</div></div><div>${number(o.quantity)} 股</div><div>${money(unitPrice, o.currency)}</div><div>${status}</div>${action}</div>`;
    }).join("") : `<div class="empty-state"><div class="empty-icon">↔</div>目前沒有委託紀錄。開始下單練習後，紀錄會顯示在這裡。</div>`;
    return `${pageHeading("ORDERS / 練習紀錄", "委託紀錄", "查看成交、掛單與取消狀態。掛單可在此模擬成交或取消。", false)}<div class="inline-notice"><span>ⓘ</span><div><strong>限價掛單說明</strong><br>未達示意條件的限價委託會保持待成交。你可以在此手動模擬成交或取消委託。</div></div><section class="panel"><div class="panel-heading"><div><h2 class="panel-title">所有委託</h2><div class="panel-subtitle">共 ${rows.length} 筆，最新的委託顯示在最上方</div></div><span class="currency-tag">${rows.filter((o) => o.status === "pending").length} 筆待處理</span></div>${rows.length ? `<div class="history-row history-head"><span>委託標的</span><span>股數</span><span>委託價</span><span>狀態</span><span></span></div>` : ""}${content}</section>`;
  }
  function renderModal() {
    if (!state.confirmOpen) return "";
    const p = orderPreview();
    const type = orderDraft.type === "market" ? "市價委託" : "限價委託";
    const price = orderDraft.type === "limit" ? Number(orderDraft.limitPrice) || p.q.price : p.q.price;
    const hasError = orderError();
    return `<div class="modal-backdrop" data-action="backdrop"><section class="modal" role="dialog" aria-modal="true" aria-labelledby="confirm-title"><h2 class="modal-title" id="confirm-title">確認${orderDraft.side === "buy" ? "買入" : "賣出"}委託</h2><div class="modal-sub">請核對商品、股數與預估金額</div><div class="modal-order-type"><strong>${p.q.symbol}　${p.q.name}</strong><span>${type}</span></div><div class="modal-details"><div class="modal-detail"><span>委託方向</span><strong>${orderDraft.side === "buy" ? "買入" : "賣出"}</strong></div><div class="modal-detail"><span>委託價格</span><strong>${money(price, p.q.currency)} / 股</strong></div><div class="modal-detail"><span>委託股數</span><strong>${number(p.qty)} 股</strong></div><div class="modal-detail"><span>交易幣別</span><strong>${currencyLabel(p.q.currency)}（${p.q.currency}）</strong></div></div><div class="modal-total"><span>預估委託金額</span><strong>${money(price * p.qty, p.q.currency)}</strong></div>${hasError ? `<div class="modal-warning">${escapeHtml(hasError)}</div>` : `<div class="modal-warning">模擬環境：這筆委託只會改變本機練習帳戶，不會送到券商或交易所。</div>`}<div class="modal-actions"><button class="quiet-btn" data-action="close-confirm">返回修改</button><button class="primary-btn" data-action="submit-order" ${hasError ? "disabled style='opacity:.5;cursor:not-allowed'" : ""}>${orderDraft.side === "buy" ? "確認買入" : "確認賣出"}</button></div></section></div>`;
  }
  function orderError() {
    const p = orderPreview();
    if (!p.qty || p.qty > 1000000) return "請輸入 1 至 1,000,000 之間的整數股數。";
    if (orderDraft.type === "limit" && (!(Number(orderDraft.limitPrice) > 0) || !Number.isFinite(Number(orderDraft.limitPrice)))) return "請輸入有效的限價。";
    const executionPrice = orderDraft.type === "limit" ? Number(orderDraft.limitPrice) : p.q.price;
    if (orderDraft.side === "buy" && p.amount > p.cash) return `可用資金不足。此單估計需要 ${money(executionPrice * p.qty, p.q.currency)}。`;
    if (orderDraft.side === "sell" && p.qty > p.shares) return `可賣出股數不足，目前可賣 ${number(p.shares)} 股。`;
    return "";
  }
  function render() {
    const view = currentView === "learn" ? learnPage()
      : currentView === "lesson" ? lessonPage(currentLessonId)
      : currentView === "glossary" ? glossaryPage()
      : currentView === "market" ? marketPage(false)
      : currentView === "watchlist" ? marketPage(true)
      : currentView === "trade" ? tradePage()
      : currentView === "holdings" ? holdingsPage()
      : currentView === "history" ? historyPage()
      : overviewPage();
    const app = document.getElementById("app");
    app.innerHTML = `<div class="app-layout"><aside class="sidebar"><div class="brand"><div class="brand-mark"><svg viewBox="0 0 24 24" fill="none" stroke="#75dfbb" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m3 16 5-5 4 3 8-9"/><path d="M15 5h5v5"/></svg></div><div class="brand-name">PaperTrade<span>LEARN & PRACTICE</span></div></div><div class="nav-label">學習與市場</div><nav class="nav-list">${NAV_ITEMS.slice(0, 3).map((i) => navButton(i)).join("")}</nav><div class="nav-spacer"></div><div class="nav-label">交易練習</div><nav class="nav-list">${NAV_ITEMS.slice(3).map((i) => navButton(i)).join("")}</nav><div class="sidebar-note"><strong><span class="note-dot"></span>安全練習模式</strong>所有委託與資產均為本機模擬資料，不會連接真實券商。<br><button class="text-btn" data-action="reset">重設練習帳戶</button></div><div class="sidebar-foot">PaperTrade · 新手練習版</div></aside><main class="main-stage"><header class="topbar"><div class="topbar-left"><span class="eyebrow">從零開始學習</span><span class="demo-pill">PAPER MODE</span></div><div class="topbar-right"><span class="market-clock">教學示意・非即時報價</span><button class="quiet-btn" data-action="install" id="install-button" hidden>安裝 App</button><div class="avatar">P</div></div></header><div class="main-content">${view}</div></main><nav class="mobile-nav">${NAV_ITEMS.filter((i) => ["learn", "market", "trade", "holdings", "history"].includes(i[0])).map((i) => navButton(i, true)).join("")}</nav>${renderModal()}<div class="toast" id="toast" role="status"></div></div>`;
    document.documentElement.lang = isEnglish() ? "en" : "zh-Hant";
    document.documentElement.classList.toggle("english", isEnglish());
    document.title = isEnglish() ? "PaperTrade | Stock Practice" : "PaperTrade｜紙上交易練習";
    app.innerHTML = localizeMarkup(app.innerHTML);
    const languageButton = document.createElement("button");
    languageButton.className = "quiet-btn language-toggle";
    languageButton.style.whiteSpace = "nowrap";
    languageButton.style.minWidth = "60px";
    languageButton.style.flexShrink = "0";
    languageButton.dataset.action = "language";
    languageButton.textContent = isEnglish() ? "繁中" : "EN";
    languageButton.setAttribute("aria-label", isEnglish() ? "Switch to Chinese" : "切換為英文");
    app.querySelector(".topbar-right")?.prepend(languageButton);
    wireInstallButton();
  }
  function wireInstallButton() {
    const button = document.getElementById("install-button");
    if (!button) return;
    if (deferredInstallPrompt) button.hidden = false;
  }
  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = localizeText(message);
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2500);
  }
  function go(view) {
    currentView = view;
    if (view === "trade") {
      const marketQuote = QUOTES.find((q) => q.market === currentMarket);
      if (marketQuote && !QUOTES.some((q) => q.symbol === orderDraft.symbol && q.market === currentMarket)) orderDraft.symbol = marketQuote.symbol;
    }
    state.confirmOpen = false;
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function orderIsMarketable(order) {
    const q = quoteOf(order.symbol);
    return order.side === "buy" ? order.limitPrice >= q.price : order.limitPrice <= q.price;
  }
  function fillOrder(order, executionPrice, reserved = false) {
    const q = quoteOf(order.symbol);
    const amount = executionPrice * order.quantity;
    if (order.side === "buy") {
      state.positions[order.symbol] = held(order.symbol) + order.quantity;
      if (!reserved) state.cash[order.currency] -= amount;
    } else {
      state.positions[order.symbol] = Math.max(0, held(order.symbol) - order.quantity);
      state.cash[order.currency] += amount;
    }
    order.status = "filled";
    order.fillPrice = executionPrice;
    order.filledAt = Date.now();
  }
  function placeOrder() {
    const error = orderError();
    if (error) { showToast(error); return; }
    const p = orderPreview();
    const order = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      symbol: p.q.symbol,
      side: orderDraft.side,
      type: orderDraft.type,
      quantity: p.qty,
      currency: p.q.currency,
      limitPrice: orderDraft.type === "limit" ? Number(orderDraft.limitPrice) : p.q.price,
      createdAt: Date.now(),
      status: "pending"
    };
    if (order.type === "market") {
      fillOrder(order, p.q.price);
    } else if (orderIsMarketable(order)) {
      fillOrder(order, p.q.price);
    } else {
      if (order.side === "buy") state.cash[order.currency] -= order.limitPrice * order.quantity;
    }
    state.orders.push(order);
    saveState();
    state.confirmOpen = false;
    currentView = "history";
    render();
    showToast(order.status === "filled" ? "模擬委託已成交" : "限價單已掛出，資金已保留");
  }
  function cancelOrder(id) {
    const order = state.orders.find((o) => o.id === id && o.status === "pending");
    if (!order) return;
    if (order.side === "buy") state.cash[order.currency] += order.limitPrice * order.quantity;
    order.status = "cancelled";
    order.cancelledAt = Date.now();
    saveState();
    render();
    showToast("掛單已取消，可用資金已返還");
  }
  function simulateFill(id) {
    const order = state.orders.find((o) => o.id === id && o.status === "pending");
    if (!order) return;
    if (order.side === "sell" && held(order.symbol) < order.quantity) { showToast("持倉股數不足，請先檢查其他掛單"); return; }
    fillOrder(order, order.limitPrice, order.side === "buy");
    saveState();
    render();
    showToast("已按委託價模擬成交");
  }
  function resetAccount() {
    if (!window.confirm(localizeText("要清除本機練習紀錄，並將資金重設為 NT$1,000,000 與 US$25,000 嗎？"))) return;
    state = structuredClone(DEFAULT_STATE);
    saveState();
    currentView = "learn";
    render();
    showToast("練習帳戶已重設");
  }

  document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-action]");
    if (!button) return;
    const action = button.dataset.action;
    if (action === "language") {
      language = isEnglish() ? "zh" : "en";
      localStorage.setItem("papertrade.language", language);
      render();
    }
    if (action === "navigate") {
      if (button.dataset.view === "glossary") { glossaryCategory = "all"; glossarySearch = ""; }
      go(button.dataset.view);
    }
    if (action === "open-glossary") { glossaryCategory = button.dataset.category || "all"; glossarySearch = ""; go("glossary"); }
    if (action === "glossary-category") { glossaryCategory = button.dataset.category || "all"; render(); }
    if (action === "market") { currentMarket = button.dataset.market; selectedChartSymbol = activeQuotes()[0].symbol; searchTerm = ""; render(); }
    if (action === "lesson-market") { currentMarket = button.dataset.market; selectedChartSymbol = activeQuotes()[0].symbol; render(); }
    if (action === "chart-mode") { chartMode = button.dataset.mode; render(); }
    if (action === "select-chart") { const q = quoteOf(button.dataset.symbol); currentMarket = q.market; selectedChartSymbol = q.symbol; render(); }
    if (action === "open-lesson") { currentLessonId = button.dataset.lesson; currentView = "lesson"; render(); window.scrollTo({ top: 0, behavior: "smooth" }); }
    if (action === "quiz-answer") {
      const lesson = LESSONS.find((item) => item.id === button.dataset.lesson);
      const option = Number(button.dataset.option);
      if (lesson) {
        lessonFeedback[lesson.id] = option === lesson.answer ? "correct" : "wrong";
        lessonFeedback[`${lesson.id}-choice`] = option;
        if (option === lesson.answer && !state.learning.completed.includes(lesson.id)) { state.learning.completed.push(lesson.id); saveState(); }
        render();
      }
    }
    if (action === "favorite") {
      const symbol = button.dataset.symbol;
      state.favorites = state.favorites.includes(symbol) ? state.favorites.filter((item) => item !== symbol) : [...state.favorites, symbol];
      saveState();
      render();
      showToast(state.favorites.includes(symbol) ? `${symbol} 已加入自選` : `${symbol} 已從自選移除`);
    }
    if (action === "trade-symbol") {
      const q = quoteOf(button.dataset.symbol);
      currentMarket = q.market;
      orderDraft.symbol = q.symbol;
      orderDraft.side = button.dataset.side || "buy";
      orderDraft.type = "market";
      orderDraft.limitPrice = "";
      go("trade");
    }
    if (action === "side") { orderDraft.side = button.dataset.side; render(); }
    if (action === "order-type") { orderDraft.type = button.dataset.type; if (orderDraft.type === "limit" && !orderDraft.limitPrice) orderDraft.limitPrice = String(quoteOf(orderDraft.symbol).price); render(); }
    if (action === "open-confirm") { updateDraftFromInputs(); state.confirmOpen = true; render(); }
    if (action === "close-confirm") { state.confirmOpen = false; render(); }
    if (action === "submit-order") placeOrder();
    if (action === "cancel-order") cancelOrder(button.dataset.id);
    if (action === "fill-order") simulateFill(button.dataset.id);
    if (action === "reset") resetAccount();
    if (action === "install" && deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      deferredInstallPrompt.userChoice.finally(() => { deferredInstallPrompt = null; render(); });
    }
    if (action === "backdrop" && event.target === button) { state.confirmOpen = false; render(); }
  });

  function updateDraftFromInputs() {
    const qty = document.getElementById("quantity");
    const price = document.getElementById("limit-price");
    if (qty) orderDraft.quantity = Math.floor(Number(qty.value) || 0);
    if (price) orderDraft.limitPrice = price.value;
  }
  document.addEventListener("input", (event) => {
    if (event.target.id === "glossary-search") {
      const cursor = event.target.selectionStart;
      glossarySearch = event.target.value;
      const results = document.getElementById("glossary-results");
      if (results) results.innerHTML = glossaryResults();
      const count = document.getElementById("glossary-count");
      const total = matchingGlossaryTerms().length;
      if (count) count.textContent = isEnglish() ? `Showing ${total} terms` : `目前顯示 ${total} 個名詞`;
      const input = document.getElementById("glossary-search");
      input?.focus(); input?.setSelectionRange(cursor, cursor);
    }
    if (event.target.id === "market-search") {
      const cursor = event.target.selectionStart;
      searchTerm = event.target.value;
      const term = searchTerm.trim().toLowerCase();
      const qbase = currentView === "watchlist" ? state.favorites.map(quoteOf).filter((q) => q.market === currentMarket) : activeQuotes();
      const qs = qbase.filter((q) => `${q.symbol} ${q.name} ${q.exchange}`.toLowerCase().includes(term));
      const panel = document.querySelector(".quote-panel");
      if (panel) panel.innerHTML = localizeMarkup(`<div class="toolbar-row"><div class="market-switch"><button class="market-option ${currentMarket === "TW" ? "active" : ""}" data-action="market" data-market="TW">臺股</button><button class="market-option ${currentMarket === "US" ? "active" : ""}" data-action="market" data-market="US">美股</button></div><label class="search-box">${iconSvg("<circle cx='11' cy='11' r='7'/><path d='m20 20-4-4'/>")}<input id="market-search" type="search" placeholder="搜尋代號或名稱" value="${escapeHtml(searchTerm)}" autocomplete="off"></label><span class="currency-tag">${currentMarket === "TW" ? "TWD・臺北市場" : "USD・美國市場"}</span></div>${currentView === "watchlist" && !qs.length && !term ? `<div class="empty-state">這個市場尚無自選標的。可以先到市場行情加入關注。</div>` : quoteTable(qs)}<div class="panel-footer"><span>行情以靜態範例展示，非即時或歷史正式行情。</span><span>${qs.length} 檔</span></div>`);
      const newInput = document.getElementById("market-search");
      newInput?.focus(); newInput?.setSelectionRange(cursor, cursor);
    }
    if (event.target.id === "quantity" || event.target.id === "limit-price") {
      updateDraftFromInputs();
      const p = orderPreview();
      const price = orderDraft.type === "limit" ? Number(orderDraft.limitPrice) || p.q.price : p.q.price;
      const box = document.getElementById("order-estimate");
      if (box) box.innerHTML = `<div class="estimate-line"><span>預估委託價格</span><strong>${money(price, p.q.currency)} / 股</strong></div><div class="estimate-line"><span>委託股數</span><strong>${number(p.qty)} 股</strong></div><div class="estimate-line total"><span>預估委託金額</span><strong>${money(price * p.qty, p.q.currency)}</strong></div>`;
    }
  });
  document.addEventListener("change", (event) => {
    if (event.target.id === "symbol-select") {
      orderDraft.symbol = event.target.value;
      orderDraft.limitPrice = "";
      render();
    }
  });
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    render();
  });
  window.addEventListener("appinstalled", () => { deferredInstallPrompt = null; showToast("PaperTrade 已加入裝置"); });
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
    window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
  }
  render();
})();
