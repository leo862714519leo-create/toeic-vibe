/* ==========================================================================
   TOEIC Vibe — 語感直覺全息字庫 (60 Curated High-Yield Vibe Cards + Nuance Battles)
   核心哲學：零詞性標籤、零死背翻譯，用「腦中畫面、語氣座標、聲音語塊」建立母語級直覺
   ========================================================================== */

window.VIBE_SCENES = [
  {
    id: "negotiation",
    name: "談判讓步與成交",
    short: "談判成交",
    desc: "報價拉鋸、合約底線、破例給優惠的商業攻防"
  },
  {
    id: "email",
    name: "職場信件與委婉手腕",
    short: "信件手腕",
    desc: "不傷和氣地催進度、請人幫忙、留台階的高情商溝通"
  },
  {
    id: "crisis",
    name: "突發狀況、延誤與補救",
    short: "危機補救",
    desc: "帳目對不攏、缺貨卡關、緊急止血與備案啟動"
  },
  {
    id: "finance",
    name: "預算、報銷與營收波動",
    short: "財務預算",
    desc: "出差代墊、成本抵銷、業績暴跌或獎金誘因"
  },
  {
    id: "travel",
    name: "差旅、招待與現場動線",
    short: "差旅現場",
    desc: "飯店免費招待、行程異動、場地規範與資格豁免"
  },
  {
    id: "project",
    name: "專案進度、審核與制度",
    short: "專案制度",
    desc: "流程瘦身、硬性規定、放大鏡審核與權責交辦"
  }
];

window.VIBE_POLARITIES = {
  positive: { label: "善意／利多", toneClass: "tone-positive" },
  caution: { label: "警訊／硬規", toneClass: "tone-caution" },
  tactful: { label: "委婉／分寸", toneClass: "tone-tactful" },
  dynamic: { label: "行動／變化", toneClass: "tone-dynamic" }
};

window.NUANCE_PRESETS = [
  {
    id: "nb_1",
    pair: "reimburse vs. refund",
    title: "都是「把錢退給你」，到底差在哪？",
    summary: "看你是『幫公司先墊錢』還是『當客人買東西不滿意退錢』。",
    left: {
      word: "reimburse",
      image: "你出差自己先刷卡買高鐵票，回公司拿發票『實報實銷』把代墊的錢領回來。",
      rightSay: "The company will reimburse your travel expenses.",
      wrongJoke: "如果你對咖啡店員說 reimburse my latte，店員會以為你是他們公司派來出差報帳的員工！"
    },
    right: {
      word: "refund",
      image: "你買的耳機壞了或航班被取消，商家把你原本付的消費金額『退費』給你。",
      rightSay: "We issued a full refund to your credit card.",
      wrongJoke: "如果你跟老闆說 refund my taxi，聽起來像老闆開計程車載你、服務太爛被你要求退車資。"
    },
    quickRule: "員工找公司報帳 → reimburse；消費者找店家退錢 → refund。"
  },
  {
    id: "nb_2",
    pair: "complimentary vs. complementary",
    title: "只差一個字母 i 跟 e，語感天差地遠！",
    summary: "一個讓你不用掏錢超開心，一個是兩樣東西搭在一起絕配。",
    left: {
      word: "complimentary",
      image: "中間是 i（請『我』的！）——飯店或航空公司笑著說『這份早餐／接駁車是免費招待您的』。",
      rightSay: "Guests enjoy a complimentary buffet breakfast.",
      wrongJoke: "看到菜單寫 complimentary drink 別怕被收錢，那是店家送你的迎賓飲料！"
    },
    right: {
      word: "complementary",
      image: "來自 complete（補完）——像紅酒配起司、設計師配工程師，兩邊長處剛好『互補』成完美一體。",
      rightSay: "The two merging firms have complementary strengths.",
      wrongJoke: "把免費早餐拼成 complementary breakfast，意思會變成『用來湊滿營養的互補早餐』，結帳照樣收錢！"
    },
    quickRule: "有 i 就是請我的（免費招待）；有 e 就是 complete 湊成一對（互補）。"
  },
  {
    id: "nb_3",
    pair: "waive vs. postpone vs. cancel",
    title: "收到通知時，哪一個才是真正的破例好康？",
    summary: "事情有沒有照辦？錢還要不要付？一秒聽出弦外之音。",
    left: {
      word: "waive",
      image: "揮揮手（wave 同音）說『這次規矩算了！』——你的服務照常享受，但原本該收的手續費或門檻直接免掉。",
      rightSay: "We'll waive the annual fee for your first year.",
      wrongJoke: "把 waive the fee 聽成拒絕退費就虧大了，客服其實已經幫你把費用免除了！"
    },
    right: {
      word: "postpone / cancel",
      image: "postpone 是『往後推遲但遲早要做』；cancel 是『整件事直接劃掉不辦了』。",
      rightSay: "The outdoor gala was postponed until Friday.",
      wrongJoke: "若跟客戶說 waive the meeting，會像在說『本公司的開會義務特此豁免您出席』，像法官在宣判。"
    },
    quickRule: "免掉費用或限制（好康照拿）→ waive；改期再辦 → postpone；直接取消 → cancel。"
  },
  {
    id: "nb_4",
    pair: "tentative vs. pending",
    title: "行程表上的兩種「還沒確定」，氣場完全不同",
    summary: "一個是『先隨手畫個草稿隨時能改』，一個是『已經送出去卡在半路等放行』。",
    left: {
      word: "tentative",
      image: "像搭帳篷（tent）先釘個臨時位置——『我們先暫定週四開會，大家時間不行隨時再調』。",
      rightSay: "Here is a tentative schedule for next month's conference.",
      wrongJoke: "求婚千萬別說 tentative marriage，聽起來像『我們先暫時結個婚試水溫，隨時可改』！"
    },
    right: {
      word: "pending",
      image: "懸在半空中等印章蓋下來——東西已經送審或刷卡了，正卡在『待核准、待入帳』的等待狀態。",
      rightSay: "Your reimbursement request is still pending approval.",
      wrongJoke: "說 pending schedule 會讓人以為行程表被法務扣住不准公布，而不是單純暫定。"
    },
    quickRule: "自己先排個草稿還可改 → tentative；卡在關卡等別人批示／結果 → pending。"
  },
  {
    id: "nb_5",
    pair: "mandatory vs. stringent",
    title: "同樣讓人壓力山大：『非做不可』與『嚴苛挑剔』",
    summary: "一個在講你有沒有選擇權，一個在講過關標準有多硬。",
    left: {
      word: "mandatory",
      image: "沒有請假或說不的空間——『全體員工強制參加、規定非做不可』，跟選修（optional）完全相反。",
      rightSay: "Wearing safety goggles is mandatory inside the lab.",
      wrongJoke: "不能說 mandatory inspection standards 來形容檢驗很細，那只是說『規定要檢驗』，隨便看兩眼也算。"
    },
    right: {
      word: "stringent",
      image: "像把繩子拉到最緊（string）一點縫隙都不留——安檢、法規或品管『嚴格到一絲不苟、很難混過去』。",
      rightSay: "All medical devices must pass stringent quality tests.",
      wrongJoke: "跟同事說 stringent attendance at the party，聽起來像派對門口會有特勤拿金屬探測器搜身！"
    },
    quickRule: "規定非去／非做不可 → mandatory；審核標準超嚴苛不放水 → stringent。"
  },
  {
    id: "nb_6",
    pair: "accommodate vs. compromise",
    title: "職場答應別人要求時，怎麼講才顯得大器又專業？",
    summary: "客服與商務信最愛用 accommodate，因為聽起來貼心又不委屈。",
    left: {
      word: "accommodate",
      image: "原本空間有限，但特地幫你挪出位置——『貼心配合你的特殊需求、飲食限制或臨時改期』。",
      rightSay: "We'd be glad to accommodate your dietary needs.",
      wrongJoke: "這字自帶五星級管家氣場，說完對方會覺得你超周到！"
    },
    right: {
      word: "compromise",
      image: "兩邊僵持不下，只好各自割肉退讓一步『妥協』；甚至常帶有『使品質／資安受損打折』的負面味！",
      rightSay: "We will never compromise on passenger safety.",
      wrongJoke: "千萬別對客戶說 We can compromise your request，聽起來像『我們可以把你的要求搞砸』！"
    },
    quickRule: "周到配合對方需求 → accommodate；雙方各退一步（或害品質受損）→ compromise。"
  }
];

window.VIBE_CARDS = [
  // ==================== 1. 談判讓步與成交 (negotiation) ====================
  {
    id: "v01",
    word: "waive",
    phonetic: "/weɪv/",
    scene: "negotiation",
    polarity: "positive",
    formality: 78,
    firmness: 25,
    coreFeel: "揮手破例免掉費用或規矩",
    mentalImage: "想像對方笑著揮揮手（跟 wave 同音）說：「這次算了不用給！」——服務或權益照常給你，但原本硬性要收的手續費、罰款或門檻直接破例免除。",
    hotspots: ["客訴補償信", "銀行信用卡年費", "飯店改期手續費"],
    scenario: {
      contextTag: "客服回信",
      sentence: "Since you've been a loyal member for five years, we're happy to waive the $40 late cancellation fee.",
      highlight: "waive the $40 late cancellation fee",
      translation: "考量您已是五年的忠實會員，我們很樂意破例免收這筆 40 美元的逾時取消費。",
      vibeQuestion: "讀完這句話，顧客當下收到的真實訊息是什麼？",
      vibeOptions: [
        "好消息！原本違規該被扣的 40 美元不用付了",
        "壞消息！除了原本費用外還要多罰 40 美元",
        "客服要求先刷 40 美元押金，下個月再看情況",
        "會員資格因為遲到被暫停五年"
      ],
      vibeAnswer: 0,
      vibeWhy: "看到 happy to waive the ... fee 就是最經典的「善意破例免收」，荷包保住了！"
    },
    chunks: [
      { en: "waive the handling fee", zh: "免收手續費" },
      { en: "waive the requirement", zh: "破例免除這項門檻" },
      { en: "sign a liability waiver", zh: "簽署免責聲明（自願放棄求償）" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "For orders over $150, our online store will ________.",
      options: [
        "waive the shipping charge",
        "forgive the delivery money",
        "erase the postage price",
        "dismiss the freight cost"
      ],
      answer: 0,
      note: "老外講「免運費／免手續費」最自然的聲音搭檔就是 waive the fee / charge，絕對不會直譯成 forgive money。"
    },
    nuance: {
      rival: "cancel / refund",
      diff: "waive 是「還沒收或原本要扣的錢直接免了」；refund 是「錢已經付出去，事後退回帳戶」；cancel 則是把整筆訂單取消。"
    }
  },
  {
    id: "v02",
    word: "tentative",
    phonetic: "/ˈtentətɪv/",
    scene: "negotiation",
    polarity: "tactful",
    formality: 68,
    firmness: 22,
    coreFeel: "先暫定這樣、隨時還能改",
    mentalImage: "像在草地上先搭一頂臨時帳篷（tent）卡位——「我們先暫定這個日期或方案，還沒拍板定案，大家有意見隨時能微調」。",
    hotspots: ["會議時間邀約", "活動初步時程表", "雙方初步共識"],
    scenario: {
      contextTag: "專案排程信",
      sentence: "We have a tentative agreement with the supplier, but legal still needs to review the final terms.",
      highlight: "tentative agreement",
      translation: "我們已與供應商達成初步暫定協議，但法務部門仍需審閱最終條款。",
      vibeQuestion: "這樁合作目前的真實狀態為何？",
      vibeOptions: [
        "雙方已經簽死合約，誰反悔就要賠違約金",
        "大方向先講好暫定如此，但還沒正式拍板算數",
        "談判徹底破裂，法務準備介入提告",
        "供應商拒絕給出任何初步回應"
      ],
      vibeAnswer: 1,
      vibeWhy: "tentative 自帶「留後路、不把話說死」的安全氣墊，後面常接「還需確認／仍可能調整」。"
    },
    chunks: [
      { en: "a tentative schedule", zh: "暫定時程表" },
      { en: "set a tentative date", zh: "先暫定一個日期" },
      { en: "reach a tentative deal", zh: "達成初步暫定協議" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "Please note that Friday's launch time is still ________ and may shift by an hour.",
      options: [
        "tentative",
        "hesitating",
        "suspicious",
        "fragile"
      ],
      answer: 0,
      note: "形容時間、行程、計畫「暫定未拍板」，母語者一秒直覺就是 tentative，不會用形容人猶豫的 hesitating。"
    },
    nuance: {
      rival: "pending / temporary",
      diff: "tentative 是「草擬暫定、還可改」；pending 是「已送件卡在半路等批准」；temporary 是「確定就只用這一小段時間的臨時工／臨時證」。"
    }
  },
  {
    id: "v03",
    word: "concession",
    phonetic: "/kənˈseʃn/",
    scene: "negotiation",
    polarity: "positive",
    formality: 76,
    firmness: 35,
    coreFeel: "談判桌上退一步的讓利",
    mentalImage: "雙方僵持不下時，其中一方主動退一步說：「好啦，這點算我讓給你！」（另外在球場或影城大廳，也指賣爆米花飲料的『特約販賣部』！）",
    hotspots: ["勞資協商", "商務價格談判", "場館餐飲販賣部"],
    scenario: {
      contextTag: "採購談判紀錄",
      sentence: "To close the deal before quarter-end, the vendor made a major price concession on bulk orders.",
      highlight: "made a major price concession",
      translation: "為了在季底前成交，廠商針對大宗訂單做出了重大的價格讓步。",
      vibeQuestion: "這句話代表買方拿到了什麼結果？",
      vibeOptions: [
        "被廠商趁機大幅漲價",
        "成功讓廠商鬆口降價讓利",
        "訂單被砍半而且延後到下一季",
        "被迫先付全額現金才准看貨"
      ],
      vibeAnswer: 1,
      vibeWhy: "make a concession 就是「退讓一步給甜頭」，在談判裡看到它代表對方鬆口了！"
    },
    chunks: [
      { en: "make a price concession", zh: "在價格上讓步給優惠" },
      { en: "win key concessions", zh: "爭取到關鍵讓利條件" },
      { en: "the stadium concession stand", zh: "球場裡的餐飲販賣部" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "Neither side was willing to ________ during the first round of union talks.",
      options: [
        "make any concessions",
        "do a retreat",
        "give a surrender",
        "drop the step"
      ],
      answer: 0,
      note: "談判中「做出讓步」固定整塊唸 make concessions，千萬別用打仗投降的 give a surrender。"
    },
    nuance: {
      rival: "compromise / discount",
      diff: "discount 單純是打折促銷；concession 是「原本不肯、為了成交才特別退讓的條件」；compromise 則是雙方都各退一步。"
    }
  },
  {
    id: "v04",
    word: "lucrative",
    phonetic: "/ˈluːkrətɪv/",
    scene: "negotiation",
    polarity: "positive",
    formality: 72,
    firmness: 65,
    coreFeel: "油水超足、賺頭很大的",
    mentalImage: "不只是小賺幾塊錢而已，而是眼睛會發亮那種「利潤豐厚、超肥的一塊大餅」——常用在搶破頭的大合約、黃金地段或高薪產業。",
    hotspots: ["跨國大合約", "新市場商機評估", "高薪挖角條件"],
    scenario: {
      contextTag: "業務戰報",
      sentence: "Winning the airport maintenance tender proved far more lucrative than our board had projected.",
      highlight: "far more lucrative",
      translation: "標下機場維修案帶來的豐厚獲利，遠超出董事會原先的預期。",
      vibeQuestion: "董事會看到財報時的心情最接近哪一個？",
      vibeOptions: [
        "後悔莫及，因為維修成本把公司拖垮了",
        "大喜過望，這筆標案賺進的利潤比想像中肥太多",
        "覺得平淡無奇，剛好打平沒賺沒賠",
        "擔心合約違法即將被取消"
      ],
      vibeAnswer: 1,
      vibeWhy: "lucrative 自帶「金光閃閃、油水豐厚」的氣場，一聽就知道荷包賺飽飽。"
    },
    chunks: [
      { en: "a lucrative contract", zh: "利潤豐厚的肥約" },
      { en: "a highly lucrative market", zh: "賺頭極大的黃金市場" },
      { en: "receive a lucrative offer", zh: "收到條件超優渥的挖角邀約" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "Cloud security has become one of the firm's most ________ business segments.",
      options: [
        "lucrative",
        "wealthy",
        "expensive",
        "luxury"
      ],
      answer: 0,
      note: "形容人很有錢用 wealthy；形容東西很貴用 expensive；形容「一門生意或合約超好賺」就要用 lucrative！"
    },
    nuance: {
      rival: "profitable / wealthy",
      diff: "profitable 只要有賺錢（哪怕賺 3%）就算；lucrative 則是「賺頭很大、讓人羨慕的肥缺或肥約」。"
    }
  },
  {
    id: "v05",
    word: "stipulate",
    phonetic: "/ˈstɪpjuleɪt/",
    scene: "negotiation",
    polarity: "caution",
    formality: 92,
    firmness: 90,
    coreFeel: "白紙黑字在合約裡硬性寫明",
    mentalImage: "律師推了推眼鏡，指著合約第 8 條第 2 款說：「條文裡寫得清清楚楚，必須照辦！」——只要這個字出現，就是有契約或法規撐腰的明文條件。",
    hotspots: ["租賃與採購合約", "保固條款", "政府招標規範"],
    scenario: {
      contextTag: "法務提醒",
      sentence: "The lease stipulates that tenants must give 60 days' written notice before vacating the office.",
      highlight: "The lease stipulates that",
      translation: "租約明文規定，承租方在搬離辦公室前必須提前 60 天提出書面通知。",
      vibeQuestion: "這句話散發出的語氣是什麼？",
      vibeOptions: [
        "房東隨口建議，有空再口頭講一聲就好",
        "合約白紙黑字寫死，沒照規矩提前 60 天書面通知就算違約",
        "租客正在跟房東商量能不能只提前一週講",
        "租約已經過期作廢，搬走不用通知"
      ],
      vibeAnswer: 1,
      vibeWhy: "stipulate 的正式度跟強硬度都接近滿格，專門用在「合約／法規明文寫死」的條件。"
    },
    chunks: [
      { en: "as stipulated in the contract", zh: "如同合約明文規定" },
      { en: "the policy clearly stipulates", zh: "政策白紙黑字載明" },
      { en: "meet all stipulated deadlines", zh: "符合所有明定的期限" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "Payment must be made within 30 days, ________ in Clause 4 of the agreement.",
      options: [
        "as stipulated",
        "as chatted",
        "as wished",
        "as guessed"
      ],
      answer: 0,
      note: "多益合約題最愛考這塊固定聲音：as stipulated in the agreement（如協議中所明定）。"
    },
    nuance: {
      rival: "mention / suggest",
      diff: "mention 只是順口提到；suggest 是建議；stipulate 是「寫進正式條款當作必要條件，沒做到就違規」。"
    }
  },
  {
    id: "v06",
    word: "endorse",
    phonetic: "/ɪnˈdɔːrs/",
    scene: "negotiation",
    polarity: "positive",
    formality: 74,
    firmness: 72,
    coreFeel: "公開背書力挺、簽名掛保證",
    mentalImage: "原本來自在支票背面（dors = 背）親筆簽名負責——延伸成名人幫產品站台代言，或是高層主管公開拍胸脯說：「這提案我挺到底！」",
    hotspots: ["品牌名人代言", "董事會支持提案", "支票背書轉讓"],
    scenario: {
      contextTag: "行銷會議",
      sentence: "Sales surged by 40% after a renowned marathon champion endorsed our lightweight running shoes.",
      highlight: "endorsed our lightweight running shoes",
      translation: "在知名馬拉松冠軍公開代言力挺我們的輕量跑鞋後，銷量暴增了 40%。",
      vibeQuestion: "這位馬拉松冠軍對這雙跑鞋做了什麼？",
      vibeOptions: [
        "公開投訴鞋子設計有瑕疵",
        "掛名背書推薦，用自己的聲譽替產品站台",
        "買下整間製鞋工廠的股份",
        "在比賽中途把鞋子脫掉拒穿"
      ],
      vibeAnswer: 1,
      vibeWhy: "endorse 就是「拿自己的名聲替某人或某產品背書力挺」。"
    },
    chunks: [
      { en: "endorse a new product", zh: "為新產品代言背書" },
      { en: "fully endorse the proposal", zh: "全力支持並認可該提案" },
      { en: "celebrity endorsement deals", zh: "名人代言合約" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "The medical association officially ________ the updated workplace wellness guidelines.",
      options: [
        "endorsed",
        "clapped",
        "cheered",
        "flattered"
      ],
      answer: 0,
      note: "權威機構或高層「正式認可、背書力挺」一套方針或候選人，用 endorsed 最有份量與公信力。"
    },
    nuance: {
      rival: "approve / advertise",
      diff: "approve 是上對下蓋章核准（例如准假）；endorse 是「拿自己的招牌出來公開力挺推薦」。"
    }
  },
  {
    id: "v07",
    word: "viable",
    phonetic: "/ˈvaɪəbl/",
    scene: "negotiation",
    polarity: "dynamic",
    formality: 75,
    firmness: 60,
    coreFeel: "在現實中活得下去、行得通",
    mentalImage: "字根跟生命（vital）同源——不是紙上談兵很漂亮而已，而是丟進殘酷市場算完帳之後，「這套商業模式真的養得活自己、長久行得通」！",
    hotspots: ["新創商業模式評估", "替代方案挑選", "成本效益檢討"],
    scenario: {
      contextTag: "策略評估",
      sentence: "With fuel prices rising, electric delivery vans have become a commercially viable alternative.",
      highlight: "commercially viable alternative",
      translation: "隨著油價上漲，電動送貨車已成為商業上養得活、行得通的替代方案。",
      vibeQuestion: "公司現在怎麼看「改用電動送貨車」這件事？",
      vibeOptions: [
        "太燒錢了，完全是天方夜譚",
        "算過成本效益後，在商業運作上真的划算且行得通",
        "只有政府強制補助才勉強能撐一個月",
        "技術還不成熟，連上路測試都沒辦法"
      ],
      vibeAnswer: 1,
      vibeWhy: "commercially / economically viable 就是商場老手在問的：「這生意到底能不能活、划不划算？」"
    },
    chunks: [
      { en: "a viable alternative", zh: "切實可行的替代方案" },
      { en: "economically viable", zh: "在經濟效益上養得活的" },
      { en: "remain viable long-term", zh: "長期下來依然站得住腳" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "Unless we cut unit costs by 15%, this subscription model won't be financially ________.",
      options: [
        "viable",
        "alive",
        "lively",
        "vivid"
      ],
      answer: 0,
      note: "形容方案或生意在財務上「活得下去、站得住腳」，固定搭配 financially / commercially viable，不能直譯成 alive！"
    },
    nuance: {
      rival: "feasible",
      diff: "feasible 偏重「技術與手邊資源做不做得到」（工程師常說）；viable 偏重「做出來後能不能在市場上存活獲利」（老闆與投資人常說）。"
    }
  },
  {
    id: "v08",
    word: "leverage",
    phonetic: "/ˈlevərɪdʒ/",
    scene: "negotiation",
    polarity: "dynamic",
    formality: 70,
    firmness: 68,
    coreFeel: "拿手上的籌碼當槓桿放大優勢",
    mentalImage: "阿基米德的撬棒（lever）——不用傻傻出蠻力，而是聰明拿你手邊既有的招牌、人脈或技術當「談判籌碼／支點」，輕鬆撬動更大的成果！",
    hotspots: ["跨界合作提案", "薪資與合約談判", "資源整合會議"],
    scenario: {
      contextTag: "跨部門企劃",
      sentence: "We can leverage our existing retail network to launch the new beverage line at minimal cost.",
      highlight: "leverage our existing retail network",
      translation: "我們可以善用既有的零售通路優勢，用極低成本把新飲品系列推上市。",
      vibeQuestion: "這句話的策略核心是什麼？",
      vibeOptions: [
        "把舊的零售通路全部賣掉換現金",
        "借力使力，拿手上現成的通路資源去放大新產品的起步優勢",
        "向銀行借高利貸來重新開店",
        "放棄實體店面，只靠打折清庫存"
      ],
      vibeAnswer: 1,
      vibeWhy: "商務英文超愛用 leverage 取代普通的 use，一講出來就有「借力使力、把既有籌碼發揮到極致」的專業感。"
    },
    chunks: [
      { en: "leverage our existing strengths", zh: "善用既有優勢借力使力" },
      { en: "gain bargaining leverage", zh: "取得談判桌上的籌碼優勢" },
      { en: "leverage social media reach", zh: "借力社群觸及率放大聲量" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "Having two competing offers gave Maya extra ________ when negotiating her salary.",
      options: [
        "leverage",
        "seesaw",
        "pulley",
        "pedal"
      ],
      answer: 0,
      note: "手上握有兩份錄取通知，談薪水時就多了「談判籌碼」——母語者就叫它 bargaining leverage！"
    },
    nuance: {
      rival: "use / exploit",
      diff: "use 太普通；exploit 常帶有「壓榨剝削」的負面味；leverage 則是聰明又正面的「拿現有資源撬動最大效益」。"
    }
  },
  {
    id: "v09",
    word: "reciprocal",
    phonetic: "/rɪˈsɪprəkl/",
    scene: "negotiation",
    polarity: "positive",
    formality: 82,
    firmness: 50,
    coreFeel: "禮尚往來、雙方對等互惠",
    mentalImage: "像雙向旋轉門一樣有來有往——「你幫我推客戶、我也幫你導流量；你的會員來我這打折、我的會員去你那也升等」，絕不是單方面占便宜。",
    hotspots: ["跨品牌聯名合作", "雙邊貿易免關稅", "會員權益互通"],
    scenario: {
      contextTag: "策略聯盟備忘錄",
      sentence: "Under the reciprocal lounge agreement, passengers of both airlines may access either VIP club.",
      highlight: "reciprocal lounge agreement",
      translation: "根據這項互惠貴賓室協議，兩家航空公司的旅客皆可使用彼此的 VIP 貴賓室。",
      vibeQuestion: "這份協議的運作方式是什麼？",
      vibeOptions: [
        "只有甲方旅客能進乙方貴賓室，乙方旅客不行",
        "雙方禮尚往來對等開放，你的客人能來我這、我的客人也能去你那",
        "兩家航空公司決定關閉所有貴賓室改發餐券",
        "旅客必須額外買兩張機票才能進去"
      ],
      vibeAnswer: 1,
      vibeWhy: "一看到 reciprocal，腦中馬上浮現「雙箭頭 ⇄ 互相給同等待遇」。"
    },
    chunks: [
      { en: "a reciprocal arrangement", zh: "雙方互惠的安排" },
      { en: "on a reciprocal basis", zh: "基於對等互惠原則" },
      { en: "reciprocal membership perks", zh: "雙向互通的會員福利" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "The two chambers of commerce signed a ________ trade pact reducing tariffs for both sides.",
      options: [
        "reciprocal",
        "revolving",
        "repetitive",
        "reverse"
      ],
      answer: 0,
      note: "雙方對等降關稅、彼此互惠，正式商務寫作最道地的字就是 reciprocal。"
    },
    nuance: {
      rival: "mutual",
      diff: "mutual 是兩人「共同擁有同一份感覺或朋友」（mutual friend / mutual respect）；reciprocal 是「你對我做 A，我也回敬你 A」的雙向交換。"
    }
  },
  {
    id: "v10",
    word: "binding",
    phonetic: "/ˈbaɪndɪŋ/",
    scene: "negotiation",
    polarity: "caution",
    formality: 86,
    firmness: 94,
    coreFeel: "簽下去就綁死、有法律約束力",
    mentalImage: "像用粗麻繩把雙方緊緊綁（bind）在一起——一旦標上這個字，就不再是隨便聊聊的意向書，誰敢反悔不認帳就會吃上官司！",
    hotspots: ["正式合約簽署", "報價單小字聲明", "仲裁裁決"],
    scenario: {
      contextTag: "報價單備註",
      sentence: "Please note that this verbal estimate is for reference only and does not constitute a legally binding offer.",
      highlight: "legally binding offer",
      translation: "請注意，此口頭估價僅供參考，並不構成具法律約束力的正式報價。",
      vibeQuestion: "廠商加註這句話是為了保護自己什麼？",
      vibeOptions: [
        "要求客戶現在立刻掏現金買單",
        "先醜話說前頭：口頭報的價不算綁死，之後正式報價可能會微調",
        "警告客戶只要聽過報價就不能找別家廠商",
        "宣布公司已經破產無法簽約"
      ],
      vibeAnswer: 1,
      vibeWhy: "not legally binding = 「沒綁死、不算正式法律承諾」；反過來一旦 legally binding 就是簽了不能跑！"
    },
    chunks: [
      { en: "a legally binding contract", zh: "具法律約束力的合約" },
      { en: "non-binding letter of intent", zh: "不具約束力的合作意向書" },
      { en: "binding arbitration", zh: "雙方必須服從的強制仲裁" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "Once signed by both directors, the merger terms become immediately ________.",
      options: [
        "binding",
        "tying",
        "gluing",
        "knotting"
      ],
      answer: 0,
      note: "條款簽字後生效「綁死、具約束力」，英文用 binding，不會用綁鞋帶的 tying 或黏膠水的 gluing。"
    },
    nuance: {
      rival: "tentative / optional",
      diff: "tentative 是「先暫定還可改」；binding 剛好站在光譜最對面：「已經綁死，不能單方面反悔」。"
    }
  },

  // ==================== 2. 職場信件與委婉手腕 (email) ====================
  {
    id: "v11",
    word: "accommodate",
    phonetic: "/əˈkɑːmədeɪt/",
    scene: "email",
    polarity: "positive",
    formality: 75,
    firmness: 30,
    coreFeel: "騰出空間或彈性去貼心配合",
    mentalImage: "原本房間或行程排得滿滿的，但為了照顧你，特地幫你挪出位置——既能指場地「裝得下幾百人」，也是職場最有溫度的「盡力配合您的特殊需求」！",
    hotspots: ["會議改期請求", "飯店與餐廳特殊需求", "場地容納人數"],
    scenario: {
      contextTag: "客戶服務信",
      sentence: "Although check-in starts at 3 P.M., we'll do our best to accommodate your early arrival.",
      highlight: "accommodate your early arrival",
      translation: "雖然表定下午三點才能入住，但我們會盡全力配合您提早抵達的需求。",
      vibeQuestion: "飯店櫃檯這句話給客人的感覺是什麼？",
      vibeOptions: [
        "冷冰冰拒絕：三點前一步都不准進大廳",
        "貼心又有彈性：雖然規定是三點，但我們盡量幫您喬早一點入住",
        "要求客人多付兩晚房費才准放行李",
        "通知客人房間被超賣取消了"
      ],
      vibeAnswer: 1,
      vibeWhy: "accommodate 是五星級高情商神字，一講出來既有禮貌又展現「願意為你破例挪空間」的誠意。"
    },
    chunks: [
      { en: "accommodate your schedule", zh: "配合您的時間安排" },
      { en: "accommodate up to 300 guests", zh: "可容納多達 300 位賓客" },
      { en: "accommodate dietary restrictions", zh: "貼心配合特殊飲食限制" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "Our catering team is happy to ________ any vegetarian or gluten-free requests.",
      options: [
        "accommodate",
        "obey",
        "surrender",
        "inhabit"
      ],
      answer: 0,
      note: "配合客人的飲食或時間需求，用 accommodate 不卑不亢又超專業；obey 是下屬服從命令，語氣完全不對。"
    },
    nuance: {
      rival: "comply / fit",
      diff: "comply 是「照規矩服從法規（comply with rules）」；accommodate 是「體貼地騰出空間或彈性去滿足人」。"
    }
  },
  {
    id: "v12",
    word: "expedite",
    phonetic: "/ˈekspədaɪt/",
    scene: "email",
    polarity: "dynamic",
    formality: 78,
    firmness: 66,
    coreFeel: "幫忙插隊催油門、加速辦好",
    mentalImage: "字根 ped 是腳——把原本卡在公文流程裡慢慢走的腳解放出來狂奔！在商務信寫「請幫忙 expedite」，比寫 hurry up 禮貌十倍又專業百倍！",
    hotspots: ["急件出貨催單", "簽證與審核加急", "客訴優先處理"],
    scenario: {
      contextTag: "跨部門催件信",
      sentence: "Could you help expedite the customs clearance so the prototypes arrive before Tuesday's trade show?",
      highlight: "expedite the customs clearance",
      translation: "能否請您協助加快報關流程，讓樣品能趕在週二商展前送達？",
      vibeQuestion: "寄信人現在最希望對方做什麼？",
      vibeOptions: [
        "把這批樣品直接退回工廠銷毀",
        "幫忙當急件優先推進度，別讓包裹卡在海關慢慢排隊",
        "把週二的商展延後到下個月",
        "慢慢來沒關係，年底前寄到就好"
      ],
      vibeAnswer: 1,
      vibeWhy: "expedite = 「當急件加速推進」，是職場催進度不惹人厭的黃金單字！"
    },
    chunks: [
      { en: "expedite the shipping process", zh: "加速出貨流程" },
      { en: "expedited delivery service", zh: "加急快遞服務" },
      { en: "expedite your refund request", zh: "優先加快處理您的退費申請" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "To apologize for the stockout, we will ________ your replacement order at no extra charge.",
      options: [
        "expedite",
        "rush up",
        "chase fast",
        "run quick"
      ],
      answer: 0,
      note: "客服信寫「免費幫您的補寄訂單改走急件加速處理」，用 expedite 一字抵千金！"
    },
    nuance: {
      rival: "hurry / rush",
      diff: "跟同事或廠商說 Hurry up! 超沒禮貌像在罵小孩；說 Could you expedite this? 瞬間變成高階商務人士。"
    }
  },
  {
    id: "v13",
    word: "liaise",
    phonetic: "/liˈeɪz/",
    scene: "email",
    polarity: "tactful",
    formality: 76,
    firmness: 48,
    coreFeel: "在兩邊之間當窗口居中協調",
    mentalImage: "兩組人馬講不同專業語言（例如工程師跟外國客戶），你在中間當「聯絡橋樑窗口」，把訊息順暢接起來、讓兩邊步調一致。",
    hotspots: ["專案PM職責描述", "公關與廠商對接", "跨國分公司溝通"],
    scenario: {
      contextTag: "職缺工作內容",
      sentence: "The event coordinator will liaise directly with hotel staff and keynote speakers on logistics.",
      highlight: "liaise directly with",
      translation: "活動統籌將直接作為窗口，與飯店人員及主講嘉賓協調後勤細節。",
      vibeQuestion: "這位活動統籌在現場扮演什麼角色？",
      vibeOptions: [
        "躲在幕後寫程式，不跟任何人講話",
        "擔任雙邊溝通橋樑，負責對接飯店與講者的大小需求",
        "專門負責審計飯店去年的稅務報表",
        "代替主講人上台發表兩小時演講"
      ],
      vibeAnswer: 1,
      vibeWhy: "liaise with A and B 就是履歷表與多益最愛的「負責與 A、B 對接協調」。"
    },
    chunks: [
      { en: "liaise with overseas vendors", zh: "與海外供應商對接聯繫" },
      { en: "liaise between tech and sales", zh: "在技術與業務部門間居中協調" },
      { en: "act as a client liaison", zh: "擔任客戶聯絡窗口（名詞同源）" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "Kenji was assigned to ________ our Tokyo headquarters and the local legal team.",
      options: [
        "liaise between",
        "bridge among",
        "glue together",
        "wire across"
      ],
      answer: 0,
      note: "在兩個單位之間當溝通窗口，最道地的語塊就是 liaise between A and B（或 liaise with...）。"
    },
    nuance: {
      rival: "contact / negotiate",
      diff: "contact 只是打通電話聯絡一下；negotiate 是談判殺價；liaise 是「長期當雙邊對接窗口，保持資訊同步不漏接」。"
    }
  },
  {
    id: "v14",
    word: "defer",
    phonetic: "/dɪˈfɜːr/",
    scene: "email",
    polarity: "tactful",
    formality: 80,
    firmness: 32,
    coreFeel: "先緩一緩往後延／尊重專家決定",
    mentalImage: "有兩種超實用的高情商畫面：① 直接改天再議（「這筆預算我們先緩到下季再決定」）；② 加上 to 變成謙遜彎腰（「這塊您比較專業，我尊重聽您的 defer to you」）。",
    hotspots: ["預算與付款延後", "會議決策暫緩", "開會把球做給專家"],
    scenario: {
      contextTag: "高層會議對話",
      sentence: "On cybersecurity architecture, I'll defer to Elena since her team built the firewall from scratch.",
      highlight: "defer to Elena",
      translation: "在資安架構這塊，我尊重並交由 Elena 定奪，畢竟防火牆是她團隊一手打造的。",
      vibeQuestion: "說話者對 Elena 的態度是什麼？",
      vibeOptions: [
        "把出包的黑鍋推給 Elena 背",
        "尊重 Elena 的專業權威，把決定權禮讓給她說了算",
        "嫌 Elena 動作太慢，要求把她的專案延後一年",
        "當眾反駁 Elena 的防火牆設計"
      ],
      vibeAnswer: 1,
      vibeWhy: "defer 單用是「延後（defer payment）」；但一接上 defer to + 人，立刻變成超有風度的「尊重專業、聽你的」！"
    },
    chunks: [
      { en: "defer the final decision", zh: "暫緩做出最終決定" },
      { en: "defer payment until next quarter", zh: "將款項延後至下一季支付" },
      { en: "I'll defer to your judgment", zh: "我尊重您的專業判斷" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "The board voted to ________ the warehouse expansion until interest rates stabilize.",
      options: [
        "defer",
        "linger",
        "drag",
        "oversleep"
      ],
      answer: 0,
      note: "董事會正式決定「暫緩、推遲」一項投資或付款計畫，用 defer 比 drag（拖拖拉拉）理性專業得多。"
    },
    nuance: {
      rival: "postpone / delay",
      diff: "delay 常是意外害的（塞車、班機延誤）；defer 則是「經過深思熟慮，策略性地決定先緩一緩以後再議」。"
    }
  },
  {
    id: "v15",
    word: "solicit",
    phonetic: "/səˈlɪsɪt/",
    scene: "email",
    polarity: "dynamic",
    formality: 82,
    firmness: 55,
    coreFeel: "主動開口向人徵求意見或拉業務",
    mentalImage: "不是坐在位子上等別人自己走過來，而是主動出擊去敲門募集——可以是正面專業的「廣徵客戶回饋／邀標」，也可以是商辦大樓門口貼的「謝絕推銷（No Soliciting）」！",
    hotspots: ["問卷徵求意見", "公開招標邀稿", "大樓門口謝絕推銷告示"],
    scenario: {
      contextTag: "產品改版信",
      sentence: "Before finalizing the new app interface, we solicited candid feedback from 200 beta testers.",
      highlight: "solicited candid feedback",
      translation: "在敲定新版 App 介面之前，我們主動向 200 位封測用戶徵求了坦率的回饋意見。",
      vibeQuestion: "產品團隊做了什麼事？",
      vibeOptions: [
        "封鎖了 200 位抱怨介面的測試用戶",
        "主動發問卷或訪談，誠心向測試者募集真實意見",
        "強迫測試用戶付費購買正式版",
        "對外保密不讓任何人看到新介面"
      ],
      vibeAnswer: 1,
      vibeWhy: "solicit feedback / bids / donations 就是正式場合的「主動向外界徵求、募集」。"
    },
    chunks: [
      { en: "solicit customer feedback", zh: "主動徵求顧客回饋" },
      { en: "solicit bids from contractors", zh: "向承包商公開邀標" },
      { en: "No Soliciting on premises", zh: "本場所謝絕推銷拉客" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "The city council is ________ proposals from architecture firms for the new library.",
      options: [
        "soliciting",
        "begging",
        "praying",
        "hunting"
      ],
      answer: 0,
      note: "政府或企業公開向廠商「徵求提案、邀標」，標準商務語塊就是 solicit proposals / bids。"
    },
    nuance: {
      rival: "ask / beg",
      diff: "ask 太口語；beg 是苦苦哀求；solicit 是「有目的、正式地向外徵求（意見、捐款、標案或業務）」。"
    }
  },
  {
    id: "v16",
    word: "discretion",
    phonetic: "/dɪˈskreʃn/",
    scene: "email",
    polarity: "tactful",
    formality: 84,
    firmness: 45,
    coreFeel: "看情況自行拿捏的裁量權與低調分寸",
    mentalImage: "老闆拍拍你的肩膀說：「這額度內不用事事問我，你自己看著辦拿捏（at your discretion）！」同時也代表嘴巴很緊、懂得「低調保密不亂講話」的分寸感。",
    hotspots: ["主管授權範圍", "獵頭與機密專案保密", "退款彈性權限"],
    scenario: {
      contextTag: "門市授權規範",
      sentence: "Store managers may offer up to a 15% courtesy discount at their own discretion to resolve complaints.",
      highlight: "at their own discretion",
      translation: "門市經理得視現場情況自行裁量，提供最高 85 折的禮遇折扣來化解客訴。",
      vibeQuestion: "這條規定給了門市經理什麼權限？",
      vibeOptions: [
        "每筆折扣都必須先打電話給總公司董事長簽字",
        "在 15% 額度內，經理自己看現場狀況決定給不給折，不用層層請示",
        "規定經理必須自掏腰包幫客人付這 15%",
        "嚴禁給任何客訴顧客打折"
      ],
      vibeAnswer: 1,
      vibeWhy: "at one's discretion 是多益超高頻黃金語塊，意思就是「由某人自行判斷拿捏、看情況裁量」。"
    },
    chunks: [
      { en: "at your own discretion", zh: "由您自行斟酌決定" },
      { en: "handle with utmost discretion", zh: "極度低調謹慎地保密處理" },
      { en: "discretionary bonus", zh: "依表現彈性發放的績效獎金" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "Because the merger talks are sensitive, please treat all attached files with complete ________.",
      options: [
        "discretion",
        "whisper",
        "shyness",
        "mystery"
      ],
      answer: 0,
      note: "處理機密敏感案件時「低調謹慎、守口如瓶有分寸」，母語者最推崇的名詞就是 discretion。"
    },
    nuance: {
      rival: "freedom / secret",
      diff: "freedom 是愛怎樣就怎樣；discretion 是「基於專業判斷力，懂得拿捏分寸與保密的裁量空間」。"
    }
  },
  {
    id: "v17",
    word: "reluctant",
    phonetic: "/rɪˈlʌktənt/",
    scene: "email",
    polarity: "tactful",
    formality: 65,
    firmness: 38,
    coreFeel: "心裡百般不情願、遲疑不想答應",
    mentalImage: "腳步很沉重、眉頭微皺——不是大聲拍桌反對，而是「心裡總覺得毛毛的、不太情願點頭」，最後就算答應也是勉為其難。",
    hotspots: ["投資人觀望心態", "漲價顧慮", "員工調職意願"],
    scenario: {
      contextTag: "市場分析報告",
      sentence: "Many small retailers remain reluctant to raise prices for fear of losing regulars to online competitors.",
      highlight: "remain reluctant to raise prices",
      translation: "許多小型零售商仍遲遲不願漲價，深怕老主顧因此流失到電商對手那裡。",
      vibeQuestion: "這些小型零售商對「漲價」的真實態度是什麼？",
      vibeOptions: [
        "迫不及待明天就漲兩倍",
        "心裡很顧忌、百般不情願漲價，能撐就先不漲",
        "已經偷偷漲完價而且業績大好",
        "完全沒聽說過物價上漲這件事"
      ],
      vibeAnswer: 1,
      vibeWhy: "reluctant to V 就是「心有顧慮、不太情願去做某事」的細膩心理描寫。"
    },
    chunks: [
      { en: "reluctant to commit", zh: "遲疑不願太早給承諾" },
      { en: "reluctantly agreed", zh: "勉為其難地答應了" },
      { en: "understandable reluctance", zh: "情有可原的顧慮與卻步" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "Clients are understandably ________ to sign a three-year contract without a trial period.",
      options: [
        "reluctant",
        "stubborn",
        "lazy",
        "hostile"
      ],
      answer: 0,
      note: "形容客戶沒試用過所以「猶豫不太情願簽長約」，用 reluctant 既貼切又不失禮；stubborn（死腦筋）就太傷人了。"
    },
    nuance: {
      rival: "unwilling / refuse",
      diff: "refuse 是直接回絕說不；reluctant 是「心裡抗拒遲疑，但被說服後還是有可能勉強答應」。"
    }
  },
  {
    id: "v18",
    word: "promptly",
    phonetic: "/ˈprɑːmptli/",
    scene: "email",
    polarity: "positive",
    formality: 72,
    firmness: 64,
    coreFeel: "不拖泥帶水、一到點就俐落處理",
    mentalImage: "像訓練有素的管家或高鐵發車——有兩種俐落感：① 一收到訊息「立刻馬上處理不拖延」；② 接在幾點幾分後面代表「九點整準時開工，一分不差」！",
    hotspots: ["客訴迅速回覆", "活動準點開場", "帳單即時結清"],
    scenario: {
      contextTag: "研討會行前通知",
      sentence: "The keynote session begins promptly at 9:00 A.M., so please pick up your badge beforehand.",
      highlight: "promptly at 9:00 A.M.",
      translation: "主題演講將於上午九點整準時開始，請務必提前領取您的識別證。",
      vibeQuestion: "主辦單位寫 promptly at 9:00 A.M. 是在暗示什麼？",
      vibeOptions: [
        "九點才開始簽到，九點半再慢慢進場就好",
        "九點整一到馬上開講不等人，千萬別遲到",
        "演講時間臨時提早到早上八點",
        "演講只會講短短五分鐘就結束"
      ],
      vibeAnswer: 1,
      vibeWhy: "時間前面配 promptly（或 sharp），就是提醒你「準點開跑、一秒都不拖」！"
    },
    chunks: [
      { en: "respond promptly to inquiries", zh: "迅速俐落地回覆詢問" },
      { en: "starts promptly at noon", zh: "中午十二點整準時開始" },
      { en: "thank you for your prompt attention", zh: "感謝您即時撥冗處理" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "Any billing error reported to our desk will be investigated and resolved ________.",
      options: [
        "promptly",
        "suddenly",
        "hurriedly",
        "sharply"
      ],
      answer: 0,
      note: "suddenly 是嚇一跳的突然；hurriedly 是慌慌張張趕著做；promptly 才是商務上稱讚人「效率高、毫不拖延」的好字！"
    },
    nuance: {
      rival: "immediately / hurriedly",
      diff: "hurriedly 帶有「倉促草率」的感覺；promptly 則是「有條不紊、迅速確實且守時」。"
    }
  },
  {
    id: "v19",
    word: "rapport",
    phonetic: "/ræˈpɔːr/",
    scene: "email",
    polarity: "positive",
    formality: 70,
    firmness: 28,
    coreFeel: "聊得來、頻率對上的信任交情",
    mentalImage: "注意字尾 t 不發音（唸起來像 ra-POR）！想像頂尖業務跟客戶第一次吃飯就像老朋友一樣「頻率對上了、很有默契跟信任感」，這種溫暖的人際連結就是 rapport。",
    hotspots: ["業務開發客戶", "主管帶團隊", "面試官評估親和力"],
    scenario: {
      contextTag: "面試官評語",
      sentence: "Within minutes, the account manager built an easy rapport with our most demanding overseas client.",
      highlight: "built an easy rapport with",
      translation: "短短幾分鐘內，這位業務經理就與我們最難搞的海外客戶建立起自然融洽的信任默契。",
      vibeQuestion: "現場的氣氛變成了什麼樣子？",
      vibeOptions: [
        "雙方拍桌互嗆，氣氛降到冰點",
        "原本難搞的客戶被聊開了，彼此投緣又有信任感",
        "業務經理全程照唸簡報，客戶滑手機不理人",
        "雙方只簽了保密條款就匆匆散會"
      ],
      vibeAnswer: 1,
      vibeWhy: "build / establish rapport with... 就是職場人際關係最高段的能力：「建立融洽互信的交情」。"
    },
    chunks: [
      { en: "build strong rapport with clients", zh: "與客戶建立深厚融洽的交情" },
      { en: "establish instant rapport", zh: "一見如故、立刻聊出默契" },
      { en: "maintain good team rapport", zh: "維持團隊間良好的向心力與默契" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "Great customer success reps know how to ________ before pitching an upgrade.",
      options: [
        "build rapport",
        "construct friendship",
        "manufacture harmony",
        "assemble intimacy"
      ],
      answer: 0,
      note: "在推銷前先跟客戶「搏感情、建立信任默契」，全世界的商學院跟職場都固定講 build rapport！"
    },
    nuance: {
      rival: "relationship / friendship",
      diff: "relationship 中性到好壞都算（惡劣關係也是 relationship）；rapport 則專指「頻率對得上、互相信任又融洽的好交情」。"
    }
  },
  {
    id: "v20",
    word: "clarify",
    phonetic: "/ˈklærəfaɪ/",
    scene: "email",
    polarity: "tactful",
    formality: 70,
    firmness: 52,
    coreFeel: "把模糊誤會的地方講清楚說明白",
    mentalImage: "跟 clear 同源——原本像起霧的玻璃看不清楚、兩邊各說各話快要誤會了，趕快拿布擦乾淨：「我寫這封信把細節講清楚（clarify），免得大家做白工！」",
    hotspots: ["會後確認信", "公開聲明闢謠", "詢問曖昧不清的規格"],
    scenario: {
      contextTag: "專案確認信",
      sentence: "Just to clarify, does the quoted price include on-site installation and staff training?",
      highlight: "Just to clarify",
      translation: "想跟您確認釐清一下，這份報價是否已包含現場安裝與人員教育訓練？",
      vibeQuestion: "寄信人開頭寫 Just to clarify 的用意是什麼？",
      vibeOptions: [
        "指責對方報價單寫得亂七八糟",
        "禮貌地把可能產生誤會的灰色地帶先問清楚，避免事後爭議",
        "通知對方決定取消安裝服務",
        "要求對方立刻降價一半"
      ],
      vibeAnswer: 1,
      vibeWhy: "Just to clarify,... 是寫英文信最好用的萬用起手式：不指責對方沒寫清楚，又能精準把話問明白！"
    },
    chunks: [
      { en: "Just to clarify,...", zh: "想跟您確認釐清一下⋯⋯" },
      { en: "clarify our return policy", zh: "清楚說明我們的退貨規範" },
      { en: "seek further clarification", zh: "請求進一步說明釐清" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "The spokesperson issued a statement to ________ rumors regarding the plant closure.",
      options: [
        "clarify",
        "purify",
        "bleach",
        "rinse"
      ],
      answer: 0,
      note: "purify 是淨水／淨化空氣；要把傳聞或模糊資訊「釐清、講明白」，一定要用 clarify！"
    },
    nuance: {
      rival: "explain",
      diff: "explain 是從頭教或解釋原因；clarify 是針對「已經講過但容易讓人誤會、模糊不清的那一點」特別挑出來講清楚。"
    }
  },

  // ==================== 3. 突發狀況、延誤與補救 (crisis) ====================
  {
    id: "v21",
    word: "discrepancy",
    phonetic: "/dɪˈskrepənsi/",
    scene: "crisis",
    polarity: "caution",
    formality: 82,
    firmness: 68,
    coreFeel: "兩邊帳目或數字對不攏的落差",
    mentalImage: "左手拿倉庫盤點表寫 95 箱，右手看電腦系統卻寫 120 箱——「咦？明明該一樣的兩個數字或說法，怎麼對不起來有出入？」而且這字比直接罵你 mistake 委婉專業太多！",
    hotspots: ["庫存盤點異常", "財報與發票對帳", "證詞或數據出入"],
    scenario: {
      contextTag: "會計查帳信",
      sentence: "Our audit uncovered a $1,200 discrepancy between the submitted receipts and the bank statement.",
      highlight: "a $1,200 discrepancy",
      translation: "我們的稽核發現，提交的收據與銀行對帳單之間有 1,200 美元的帳目落差。",
      vibeQuestion: "會計部門發現了什麼問題？",
      vibeOptions: [
        "公司今年多賺了 1,200 美元的利息",
        "收據加總跟銀行扣款數字對不攏，中間差了 1,200 美元待查明",
        "銀行贈送了 1,200 美元的開戶禮金",
        "所有帳目完全吻合，一毛不差"
      ],
      vibeAnswer: 1,
      vibeWhy: "discrepancy between A and B 就是「本該一致的 A 跟 B 對不起來、出現落差」。"
    },
    chunks: [
      { en: "a discrepancy in the inventory", zh: "庫存盤點數字對不攏" },
      { en: "resolve the billing discrepancy", zh: "查明並解決帳單金額出入" },
      { en: "wide discrepancies between reports", zh: "各份報告間存在明顯落差" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "Please recount Crate B—there seems to be a slight ________ between the packing slip and actual quantity.",
      options: [
        "discrepancy",
        "quarrel",
        "divorce",
        "canyon"
      ],
      answer: 0,
      note: "出貨單跟實際箱數「數字對不攏、有出入」，商務標準詞就是 discrepancy！"
    },
    nuance: {
      rival: "difference / error",
      diff: "difference 只是單純不同（蘋果跟橘子的不同）；discrepancy 是「本來應該要一模一樣，對帳時卻發現對不攏的詭異出入」！"
    }
  },
  {
    id: "v22",
    word: "contingency",
    phonetic: "/kənˈtɪndʒənsi/",
    scene: "crisis",
    polarity: "caution",
    formality: 80,
    firmness: 62,
    coreFeel: "萬一出包時的應變備案 B 計畫",
    mentalImage: "專案經理永遠不會只賭天晴——抽屜裡一定鎖著一份「萬一颱風來、萬一主機掛掉、萬一廠商斷貨時立刻打開執行的應變備案（contingency plan）」與「緊急預備金」！",
    hotspots: ["戶外活動雨天備案", "供應鏈斷鏈應變", "專案緊急預備金"],
    scenario: {
      contextTag: "營運風險會議",
      sentence: "We keep two backup generators and a contingency fund to handle unexpected power outages.",
      highlight: "contingency fund",
      translation: "我們備有兩台備用發電機與一筆緊急應變預備金，以應付突發停電狀況。",
      vibeQuestion: "這筆 contingency fund 的用途是什麼？",
      vibeOptions: [
        "每年固定發給股東的分紅",
        "平時不動用、專門留著應付突發意外狀況的救火預備金",
        "用來付每個月固定水電費的零用金",
        "員工尾牙抽獎的娛樂經費"
      ],
      vibeAnswer: 1,
      vibeWhy: "一聽到 contingency，腦中立刻連結「萬一出狀況時的 Plan B 應變備案／預備金」。"
    },
    chunks: [
      { en: "develop a contingency plan", zh: "擬定緊急應變備案（B計畫）" },
      { en: "set aside a contingency fund", zh: "提撥一筆突發應變預備金" },
      { en: "prepared for every contingency", zh: "對各種突發萬一都做好了準備" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "Because port strikes are possible next month, logistics drafted a ________ using air freight.",
      options: [
        "contingency plan",
        "surprise hobby",
        "panic diary",
        "gamble sheet"
      ],
      answer: 0,
      note: "怕港口罷工所以先擬好改走空運的「應變備案」，母語者百發百中講 contingency plan！"
    },
    nuance: {
      rival: "emergency",
      diff: "emergency 是火已經燒起來的「緊急危難當下」；contingency 是事前冷靜設想「萬一發生某種變數時的備案」。"
    }
  },
  {
    id: "v23",
    word: "mitigate",
    phonetic: "/ˈmɪtɪɡeɪt/",
    scene: "crisis",
    polarity: "dynamic",
    formality: 85,
    firmness: 65,
    coreFeel: "事發或有風險時趕快止血、減輕衝擊",
    mentalImage: "颱風或匯率波動你擋不住它發生，但你可以先堆沙包、買避險，把原本會賠 1000 萬的重傷「緩衝止血、把傷害降到最低」！",
    hotspots: ["資安與財務風險控管", "公關危機止血", "供應鏈延誤補救"],
    scenario: {
      contextTag: "風險控管報告",
      sentence: "Sourcing chips from three different regions helped mitigate the impact of the factory fire.",
      highlight: "mitigate the impact",
      translation: "分散向三個不同地區採購晶片的策略，成功減輕了該工廠火災帶來的衝擊。",
      vibeQuestion: "分散採購幫公司達到了什麼效果？",
      vibeOptions: [
        "完全阻止了那間工廠發生火災",
        "雖然火災還是發生了，但成功緩衝止血、沒讓公司跟著停擺重傷",
        "害公司損失比原本嚴重三倍",
        "趁火災把那間工廠買下來"
      ],
      vibeAnswer: 1,
      vibeWhy: "mitigate risks / mitigate the impact 是高階商業報告必備神塊：「減緩、降低負面衝擊」。"
    },
    chunks: [
      { en: "mitigate potential risks", zh: "降低潛在風險衝擊" },
      { en: "mitigate financial losses", zh: "替財務虧損止血減傷" },
      { en: "measures to mitigate delays", zh: "減緩延誤影響的應對措施" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "Encrypting customer databases helps ________ the damage in case of a cyberattack.",
      options: [
        "mitigate",
        "sweeten",
        "pamper",
        "melt"
      ],
      answer: 0,
      note: "減輕災害、風險或損失的殺傷力，固定搭檔就是 mitigate the risk / damage / impact！"
    },
    nuance: {
      rival: "eliminate / prevent",
      diff: "prevent / eliminate 是「完全杜絕不讓它發生（100% 歸零）」；mitigate 是「沒辦法完全歸零，但成功把殺傷力壓到最輕」。"
    }
  },
  {
    id: "v24",
    word: "rectify",
    phonetic: "/ˈrektɪfaɪ/",
    scene: "crisis",
    polarity: "positive",
    formality: 83,
    firmness: 70,
    coreFeel: "把出錯的疏失鄭重導正補救回來",
    mentalImage: "字根 rect 是「正／直」（像 rectangle 長方形都是直角）——帳算錯了、貨寄錯了、制度不公平歪掉了，公司鄭重出面「把歪掉的錯誤扳正、徹底補救好」！",
    hotspots: ["正式道歉與補償信", "帳單錯扣更正", "系統漏洞修復"],
    scenario: {
      contextTag: "客訴正式回函",
      sentence: "We sincerely apologize for the double charge and have taken immediate steps to rectify the error.",
      highlight: "rectify the error",
      translation: "對於重複扣款我們深感抱歉，並已立即採取行動更正此項錯誤。",
      vibeQuestion: "客服寫 rectify the error 傳達出什麼樣的態度？",
      vibeOptions: [
        "推卸責任說是銀行系統自己壞掉",
        "鄭重承認疏失，並且已經動手把扣錯的帳導正補救回來",
        "請顧客自己打電話去信用卡公司吵",
        "宣布以後不再接受信用卡付款"
      ],
      vibeAnswer: 1,
      vibeWhy: "在道歉信裡用 rectify the situation / error，比隨口說 fix it 顯得更有誠意、更負責任！"
    },
    chunks: [
      { en: "rectify the billing error", zh: "更正帳務疏失" },
      { en: "rectify the situation immediately", zh: "立即導正並補救當前狀況" },
      { en: "steps to rectify the oversight", zh: "補救這項疏忽的具體措施" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "Once notified of the misprinted labels, the supplier promised to ________ the issue within 24 hours.",
      options: [
        "rectify",
        "decorate",
        "rehearse",
        "flatter"
      ],
      answer: 0,
      note: "廠商出包後承諾在 24 小時內「糾正補救問題」，用 rectify the issue 專業度滿分。"
    },
    nuance: {
      rival: "fix / repair",
      diff: "repair / fix 常用在修冷氣、修電腦等壞掉的東西；rectify 專門用在「導正疏失、不公、錯誤帳目或出包局面」。"
    }
  },
  {
    id: "v25",
    word: "jeopardize",
    phonetic: "/ˈdʒepərdaɪz/",
    scene: "crisis",
    polarity: "caution",
    formality: 76,
    firmness: 82,
    coreFeel: "把原本好好的局面搞到岌岌可危",
    mentalImage: "原本快要到手的訂單、辛苦累積十年的商譽或專案進度，因為一個魯莽舉動「被推到懸崖邊緣、差點全毀了」！語氣帶有強烈的警告意味。",
    hotspots: ["專案延誤警告", "品牌商譽危機", "資安違規處分"],
    scenario: {
      contextTag: "主管嚴肅提醒",
      sentence: "Cutting corners on battery testing could jeopardize our entire European product launch.",
      highlight: "jeopardize our entire European product launch",
      translation: "在電池測試上偷工減料，可能會讓整個歐洲新品上市計畫岌岌可危（毀於一旦）。",
      vibeQuestion: "主管這句話的弦外之音是什麼？",
      vibeOptions: [
        "鼓勵大家省下電池測試費去歐洲慶功",
        "嚴厲警告：敢在測試上馬虎，整個歐洲上市案可能會被搞砸陪葬！",
        "歐洲市場已經順利上市而且大賣",
        "建議把歐洲上市日期提早兩週"
      ],
      vibeAnswer: 1,
      vibeWhy: "jeopardize = put in danger，專門用來警告「別因為一顆老鼠屎，害整鍋好局面臨崩盤危機」。"
    },
    chunks: [
      { en: "jeopardize the entire project", zh: "危及整個專案成敗" },
      { en: "jeopardize our brand reputation", zh: "把我們的品牌商譽推向險境" },
      { en: "put jobs in jeopardy", zh: "讓飯碗岌岌可危（名詞同源）" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "Leaking confidential client data will seriously ________ our renewal negotiations.",
      options: [
        "jeopardize",
        "entertain",
        "cultivate",
        "accommodate"
      ],
      answer: 0,
      note: "外洩機密會嚴重「危及、搞砸」續約談判——看到負面違規行為對好局面的衝擊，選 jeopardize 準沒錯！"
    },
    nuance: {
      rival: "destroy / ruin",
      diff: "destroy 是已經炸得粉碎；jeopardize 是「把它推到懸崖邊岌岌可危，再不收手就要全毀了」。"
    }
  },
  {
    id: "v26",
    word: "imminent",
    phonetic: "/ˈɪmɪnənt/",
    scene: "crisis",
    polarity: "caution",
    formality: 78,
    firmness: 75,
    coreFeel: "烏雲壓到頭頂、眼看下一秒就要發生",
    mentalImage: "站在海邊看到黑壓壓的暴風雨已經壓到頭頂上——不是下個月、也不是明年，而是「迫在眉睫、隨時都要爆開或宣布了」（常接罷工、颱風、併購公告）！",
    hotspots: ["颱風與停電警報", "併購案即將公布", "罷工或破產前夕"],
    scenario: {
      contextTag: "財經快訊",
      sentence: "Rumors suggest that an official merger announcement between the two telecom giants is imminent.",
      highlight: "announcement ... is imminent",
      translation: "市場傳聞指出，這兩大電信巨頭隨時都將正式宣布合併消息（已在倒數計時）。",
      vibeQuestion: "這樁合併公告大概什麼時候會出來？",
      vibeOptions: [
        "至少還要再談五到十年",
        "箭在弦上，可能這兩天甚至幾小時內就會正式發布",
        "十年前就已經宣布過了",
        "雙方已經徹底放棄合併"
      ],
      vibeAnswer: 1,
      vibeWhy: "imminent 自帶「倒數讀秒、一觸即發」的緊迫感！"
    },
    chunks: [
      { en: "an imminent announcement", zh: "隨時即將發布的重大公告" },
      { en: "face imminent danger", zh: "面臨迫在眉睫的危險" },
      { en: "an imminent tropical storm", zh: "步步進逼、即將登陸的暴風" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "With inventory down to two days' supply, a production halt appears ________ unless parts arrive tonight.",
      options: [
        "imminent",
        "ancient",
        "casual",
        "distant"
      ],
      answer: 0,
      note: "庫存只剩兩天，今晚零件不來「眼看馬上就要停工了」——這種迫在眉睫的緊迫感就是 imminent！"
    },
    nuance: {
      rival: "eminent / prominent",
      diff: "長超像別被騙！imminent（i 開頭像 in a minute 再一分鐘就到）是「迫在眉睫」；eminent（e 開頭）則是「德高望重、傑出知名的學者專家」。"
    }
  },
  {
    id: "v27",
    word: "intact",
    phonetic: "/ɪnˈtækt/",
    scene: "crisis",
    polarity: "positive",
    formality: 68,
    firmness: 55,
    coreFeel: "歷經折騰卻毫髮無傷、原封不動",
    mentalImage: "包裹箱子外面摔得扁扁的，結果打開一看裡面的玻璃花瓶「竟然完好無損！」；或是退貨規定寫著「封條與吊牌必須原封不動（intact）才准退」。",
    hotspots: ["貨運開箱驗貨", "退換貨包裝規定", "災後古蹟或商譽保住"],
    scenario: {
      contextTag: "退換貨須知",
      sentence: "Headphones may be exchanged within 14 days provided the original security seal remains intact.",
      highlight: "remains intact",
      translation: "只要原廠防拆封條保持完整未拆封，耳機皆可於 14 天內辦理換貨。",
      vibeQuestion: "什麼情況下客人才能順利換貨？",
      vibeOptions: [
        "把耳機拆開試聽一週後再拿膠帶黏回去",
        "防拆封條原封不動、完全沒被撕開破壞過",
        "把包裝盒丟掉只拿裸機去櫃檯",
        "超過一個月後憑發票去換"
      ],
      vibeAnswer: 1,
      vibeWhy: "remain intact = 「保持完整無損、原封未動」，在物流驗貨與退貨條款幾乎天天出現！"
    },
    chunks: [
      { en: "arrived completely intact", zh: "送達時完好無損" },
      { en: "original packaging intact", zh: "原包裝完整未拆毀" },
      { en: "emerged with reputation intact", zh: "安然度過風波、商譽毫髮無傷" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "Despite the rough sea voyage, all 500 ceramic vases inside the container were found ________.",
      options: [
        "intact",
        "inward",
        "infected",
        "inflated"
      ],
      answer: 0,
      note: "儘管海運顛簸，500 個陶瓷花瓶卻全部「完好無損」——用 intact 畫面感一秒出來！"
    },
    nuance: {
      rival: "complete",
      diff: "complete 是零件沒少齊全；intact 強調「沒有破損、沒被拆封或傷害過，依然完好如初」。"
    }
  },
  {
    id: "v28",
    word: "obsolete",
    phonetic: "/ˌɑːbsəˈliːt/",
    scene: "crisis",
    polarity: "caution",
    formality: 74,
    firmness: 70,
    coreFeel: "被時代淘汰、沒人再用的過時物",
    mentalImage: "不是機器壞掉不能動，而是像現代辦公室裡的「軟碟片」或「B.B.Call」——就算還能開機，也已經被新科技徹底取代、被時代淘汰沒人要用了！",
    hotspots: ["IT系統升級提案", "停產零件通知", "老舊法規翻修"],
    scenario: {
      contextTag: "IT 升級簽呈",
      sentence: "We must migrate to cloud payroll before our legacy software becomes completely obsolete next year.",
      highlight: "becomes completely obsolete",
      translation: "在舊版軟體明年徹底過時淘汰（不再支援）之前，我們必須先遷移到雲端薪資系統。",
      vibeQuestion: "公司為什麼急著換掉舊版軟體？",
      vibeOptions: [
        "因為舊軟體太先進，員工不會操作",
        "因為舊軟體即將被時代淘汰、停止支援，再不換就沒法用了",
        "因為雲端系統完全免費不用錢",
        "因為公司決定明年裁撤所有發薪水的人資"
      ],
      vibeAnswer: 1,
      vibeWhy: "render something obsolete / become obsolete 就是科技與商場最殘酷的「淪為過時淘汰品」。"
    },
    chunks: [
      { en: "become obsolete", zh: "變得過時被淘汰" },
      { en: "render old machinery obsolete", zh: "使舊機型徹底淪為淘汰品" },
      { en: "replace obsolete equipment", zh: "汰換過時老舊的設備" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "Smartphones quickly rendered standalone MP3 players and pocket cameras nearly ________.",
      options: [
        "obsolete",
        "antique",
        "vintage",
        "elderly"
      ],
      answer: 0,
      note: "antique（古董）跟 vintage（復古珍藏）都是越老越值錢；被新科技打趴淘汰沒人用，才叫 obsolete！"
    },
    nuance: {
      rival: "old / vintage",
      diff: "vintage 是很有味道的復古潮流；obsolete 則是「功能跟不上時代、失去實用價值被淘汰」。"
    }
  },
  {
    id: "v29",
    word: "deteriorate",
    phonetic: "/dɪˈtɪriəreɪt/",
    scene: "crisis",
    polarity: "caution",
    formality: 78,
    firmness: 72,
    coreFeel: "狀況每況愈下、一路惡化下去",
    mentalImage: "原本只是屋頂漏一點小水、或是兩邊關係有點小摩擦，結果沒人管，隨著時間「越來越糟、一路往下坡爛下去」——天氣、路況、財報、交情惡化都能用！",
    hotspots: ["建築與設備老化", "天候與路況轉壞", "市場景氣或關係惡化"],
    scenario: {
      contextTag: "工程巡檢報告",
      sentence: "Without waterproof coating, the bridge's concrete pillars will rapidly deteriorate in coastal humidity.",
      highlight: "rapidly deteriorate",
      translation: "若沒有塗上防水塗層，橋樑的水泥橋墩在海邊潮濕環境下將會迅速腐蝕惡化。",
      vibeQuestion: "這份報告在警告什麼後果？",
      vibeOptions: [
        "海風會讓水泥橋墩越吹越堅固",
        "不加防水層的話，橋墩結構品質會快速變差、每況愈下",
        "防水塗層會害橋樑變色影響美觀",
        "橋樑已經在昨天倒塌了"
      ],
      vibeAnswer: 1,
      vibeWhy: "deteriorate 就是「品質、健康、天氣或局勢從還行一路走下坡變糟」。"
    },
    chunks: [
      { en: "rapidly deteriorating weather", zh: "迅速惡化的天候狀況" },
      { en: "relations began to deteriorate", zh: "雙方關係開始每況愈下" },
      { en: "prevent further deterioration", zh: "防止狀況進一步惡化" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "Outdoor concerts were halted after weather conditions began to ________ late in the afternoon.",
      options: [
        "deteriorate",
        "spoil",
        "corrupt",
        "pollute"
      ],
      answer: 0,
      note: "spoil 是牛奶食物放到臭酸（或寵壞小孩）；corrupt 是貪腐或檔案損毀；形容天氣、健康、關係「轉壞惡化」最自然就是 deteriorate！"
    },
    nuance: {
      rival: "worsen / spoil",
      diff: "deteriorate 比 get worse 更正式，而且特別強調「結構、品質或關係隨時間逐漸崩壞退化」的過程。"
    }
  },
  {
    id: "v30",
    word: "backorder",
    phonetic: "/ˈbækɔːrdər/",
    scene: "crisis",
    polarity: "caution",
    formality: 66,
    firmness: 50,
    coreFeel: "缺貨中先記帳排隊、貨一到馬上補寄",
    mentalImage: "你下單買熱門人體工學椅，結果倉庫目前賣光了，但訂單沒有被取消，而是「掛在後台排隊等補貨，工廠一交貨就優先補寄給你」！",
    hotspots: ["電商缺貨通知信", "採購進貨追蹤", "分批出貨單"],
    scenario: {
      contextTag: "訂單出貨通知",
      sentence: "Your desk lamp has shipped today, while the matching bulb is currently on backorder until June 12.",
      highlight: "on backorder until June 12",
      translation: "您的檯燈已於今日出貨，至於搭配的燈泡目前缺貨待補，預計 6 月 12 日到貨後補寄。",
      vibeQuestion: "買家今天收包裹時會發生什麼事？",
      vibeOptions: [
        "檯燈跟燈泡今天都會一起收到",
        "會先收到檯燈；燈泡因為暫時缺貨排隊中，等 6 月 12 日有貨再補寄過來",
        "整筆訂單都被系統強制退錢取消了",
        "買家必須自己去工廠載燈泡"
      ],
      vibeAnswer: 1,
      vibeWhy: "on backorder 是多益閱讀超常考的電商真實詞彙：「目前已訂購但暫時缺貨，等進貨後補寄」。"
    },
    chunks: [
      { en: "currently on backorder", zh: "目前缺貨排隊待補中" },
      { en: "backordered items ship free", zh: "缺貨補寄商品免收運費" },
      { en: "clear the backorder queue", zh: "消化掉積壓的缺貨待補訂單" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "Due to high demand, the titanium watchband is ________ and will ship separately in two weeks.",
      options: [
        "on backorder",
        "behind menu",
        "under receipt",
        "after cart"
      ],
      answer: 0,
      note: "「暫時缺貨待補、之後另外分批寄出」，整個英文電商界都固定寫 is on backorder！"
    },
    nuance: {
      rival: "discontinued / out of stock",
      diff: "discontinued 是永久停產買不到了；out of stock 是架上沒貨不給買；on backorder 是「你已經下單成功卡位，等補貨到就會寄給你」。"
    }
  },

  // ==================== 4. 預算、報銷與營收波動 (finance) ====================
  {
    id: "v31",
    word: "reimburse",
    phonetic: "/ˌriːɪmˈbɜːrs/",
    scene: "finance",
    polarity: "positive",
    formality: 78,
    firmness: 55,
    coreFeel: "你先自掏腰包代墊、公司事後實報實銷",
    mentalImage: "字根 burse 就是錢包（purse）——你出差幫公司先從自己錢包掏錢買機票住飯店，回來貼發票請款，公司再「把錢塞回你的錢包裡（實報實銷）」！",
    hotspots: ["員工出差報帳", "保險理賠核銷", "客戶代墊補償"],
    scenario: {
      contextTag: "人資差旅規範",
      sentence: "Employees will be reimbursed for airport taxi fares only if original printed receipts are attached.",
      highlight: "reimbursed for airport taxi fares",
      translation: "員工唯有附上紙本收據正本，方可報銷領回代墊的機場計程車資。",
      vibeQuestion: "員工搭機場計程車時怎麼付錢才拿得回車資？",
      vibeOptions: [
        "上車不用付錢，叫司機直接開去公司找老闆要",
        "自己先付車資並記得拿紙本收據正本，回公司才能報帳領回這筆錢",
        "不管有沒有收據，公司每個月都會自動多發五千元車馬費",
        "計程車費一律不准報公帳"
      ],
      vibeAnswer: 1,
      vibeWhy: "看到 reimburse A for B，畫面永遠是「A 先代墊了 B 的錢，事後憑單據報銷領回」。"
    },
    chunks: [
      { en: "reimburse travel expenses", zh: "報銷核發差旅代墊費用" },
      { en: "reimburse you in full", zh: "全額實報實銷退還給您" },
      { en: "submit a reimbursement claim", zh: "送出費用報銷申請單" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "Keep your parking ticket so accounting can ________ you on next month's payroll.",
      options: [
        "reimburse",
        "ransom",
        "bribe",
        "tip"
      ],
      answer: 0,
      note: "留著停車收據讓會計下個月隨薪水「報銷歸墊」給你，全職場唯一的標準字就是 reimburse！"
    },
    nuance: {
      rival: "refund",
      diff: "reimburse 是員工代墊找公司報帳（或保險核銷）；refund 是買東西退貨找店家退錢，千萬別講反！"
    }
  },
  {
    id: "v32",
    word: "incur",
    phonetic: "/ɪnˈkɜːr/",
    scene: "finance",
    polarity: "caution",
    formality: 84,
    firmness: 76,
    coreFeel: "因為某個舉動而招致一筆費用或罰款",
    mentalImage: "後面接的幾乎都不是好東西——因為遲交帳單、超重行李或臨時改期，結果「惹上、衍生出一筆額外開銷、債務或違約罰金」落到自己頭上！",
    hotspots: ["合約違約金條款", "信用卡循環利息", "差旅衍生開銷"],
    scenario: {
      contextTag: "訂房條款小字",
      sentence: "Changes made within 24 hours of check-in will incur a one-night room charge.",
      highlight: "incur a one-night room charge",
      translation: "入住前 24 小時內才變更訂房，將會產生（被收取）一晚房費的費用。",
      vibeQuestion: "如果你在入住前 10 小時突然打電話說要改期，會怎樣？",
      vibeOptions: [
        "飯店免費幫你改期還送一晚住宿",
        "會因此觸發規定，被扣收一晚房費當作改期代價",
        "飯店會退還你兩倍房費",
        "完全不會產生任何費用"
      ],
      vibeAnswer: 1,
      vibeWhy: "will incur a fee / penalty 是合約小字最愛用的警語：「將會招致／衍生出一筆費用或罰金」。"
    },
    chunks: [
      { en: "incur an additional fee", zh: "衍生出額外費用" },
      { en: "expenses incurred during travel", zh: "出差期間所產生的各項開銷" },
      { en: "incur heavy financial losses", zh: "蒙受慘重的財務損失" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "Canceling your telecom plan early may ________ an early termination penalty of $120.",
      options: [
        "incur",
        "invite",
        "harvest",
        "earn"
      ],
      answer: 0,
      note: "提早解約會「招致、產生」違約金——不能用賺錢的 earn，正式條款固定寫 incur a penalty / fee！"
    },
    nuance: {
      rival: "earn / cost",
      diff: "earn 是努力賺到好東西（薪水、口碑）；incur 則是「招惹、背上得自己買單的開銷、罰款或損失」。"
    }
  },
  {
    id: "v33",
    word: "offset",
    phonetic: "/ˌɔːfˈset/",
    scene: "finance",
    polarity: "dynamic",
    formality: 75,
    firmness: 58,
    coreFeel: "一正一負剛好抵銷、把缺口補平",
    mentalImage: "天平左邊因為原物料漲價往下沉，你在右邊放上調漲售價或省電省下的錢，「剛好一正一負把虧損扯平抵銷掉（連碳排抵換 carbon offset 也是這個畫面）」！",
    hotspots: ["財報成本分析", "漲價原因說明", "ESG 碳中和抵換"],
    scenario: {
      contextTag: "季報電話會議",
      sentence: "Higher raw material costs were largely offset by strong online sales in our skincare division.",
      highlight: "largely offset by",
      translation: "原物料成本上漲的壓力，大部分已被保養品部門強勁的線上業績給抵銷掉了。",
      vibeQuestion: "這間公司這一季整體的獲利狀況如何？",
      vibeOptions: [
        "被原物料漲價徹底壓垮，面臨破產",
        "雖然原料變貴，但靠保養品網購大賣把成本缺口補回來了，整體穩住沒傷到筋骨",
        "保養品部門也跟著大虧損",
        "公司決定關閉保養品網購平台"
      ],
      vibeAnswer: 1,
      vibeWhy: "offset 就是「拿這邊的多賺／多省，去把那邊的多花／虧損給補平抵銷」。"
    },
    chunks: [
      { en: "offset rising fuel costs", zh: "抵銷不斷上漲的燃油成本" },
      { en: "more than offset the losses", zh: "不僅補平虧損還倒賺一筆" },
      { en: "carbon offset programs", zh: "碳排抵換計畫" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "To ________ higher import tariffs, the automaker shifted assembly to a local plant.",
      options: [
        "offset",
        "erase",
        "delete",
        "rewind"
      ],
      answer: 0,
      note: "關稅你沒辦法自己「刪除（delete）」，只能靠在地組裝省下的錢去「抵銷、打平（offset）」關稅成本！"
    },
    nuance: {
      rival: "cancel / reduce",
      diff: "reduce 是把那個費用本身變少；offset 是「那個費用照付沒少，但靠另一頭賺的或省的把帳面扯平」。"
    }
  },
  {
    id: "v34",
    word: "allocate",
    phonetic: "/ˈæləkeɪt/",
    scene: "finance",
    polarity: "dynamic",
    formality: 78,
    firmness: 64,
    coreFeel: "把大餅切塊、指定配發給各單位",
    mentalImage: "手上一整塊年度預算或人力大餅只有這麼多，管理層拿刀精準切塊：「這一塊指定撥給研發部、那一塊撥給行銷部，專款專用」！",
    hotspots: ["年度預算編列", "專案人力調度", "座位或資源分配"],
    scenario: {
      contextTag: "年度預算會議",
      sentence: "The committee voted to allocate 30% of next year's R&D budget to AI quality inspection tools.",
      highlight: "allocate 30% of next year's R&D budget",
      translation: "委員會表決通過，將明年研發預算的 30% 撥給 AI 品管檢測工具專案。",
      vibeQuestion: "這句話代表明年研發預算怎麼安排？",
      vibeOptions: [
        "明年研發總預算直接被砍掉 30%",
        "從研發大餅裡切出 30% 專款配給 AI 品管工具使用",
        "AI 品管專案因為太貴被退件",
        "要求員工自費出 30% 買工具"
      ],
      vibeAnswer: 1,
      vibeWhy: "allocate X to Y 就是管理階層最常講的「把資源／預算／時間 X 撥給 Y」。"
    },
    chunks: [
      { en: "allocate funds to marketing", zh: "將經費撥給行銷部門" },
      { en: "allocate resources efficiently", zh: "高效率配置資源" },
      { en: "budget allocation for Q4", zh: "第四季的預算分配額度" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "We need to ________ two more senior engineers to the mobile banking project this month.",
      options: [
        "allocate",
        "scatter",
        "sprinkle",
        "donate"
      ],
      answer: 0,
      note: "在公司內部把人力、預算或時間「調配、指派」給特定專案，最精準的商務動詞就是 allocate。"
    },
    nuance: {
      rival: "share / distribute",
      diff: "distribute 是發傳單或把貨鋪出去；allocate 是「有計畫地切分有限資源，指定這一塊專門給誰用」。"
    }
  },
  {
    id: "v35",
    word: "fluctuate",
    phonetic: "/ˈflʌktʃueɪt/",
    scene: "finance",
    polarity: "dynamic",
    formality: 74,
    firmness: 48,
    coreFeel: "像海浪或雲霄飛車一樣忽高忽低波動",
    mentalImage: "字根 flu 是流動的水波——股價、匯率、油價或室溫沒有固定停在一個點，而是「一會兒衝上去、一會兒掉下來，上上下下來回震盪起伏」！",
    hotspots: ["匯率與原物料報價", "淡旺季訂單量", "機房溫度監控"],
    scenario: {
      contextTag: "國際採購報價單",
      sentence: "Because copper prices fluctuate daily, this quotation remains valid for only seven business days.",
      highlight: "copper prices fluctuate daily",
      translation: "由於銅價每天都在上下波動，本報價單有效期限僅為七個工作天。",
      vibeQuestion: "為什麼廠商不敢給一個月以上的固定報價？",
      vibeOptions: [
        "因為銅價已經連續三年一毛錢都沒變過",
        "因為銅價天天忽漲忽跌變動太大，鎖太久怕賠錢",
        "因為銅礦已經徹底停產買不到了",
        "因為廠商下禮拜就要歇業"
      ],
      vibeAnswer: 1,
      vibeWhy: "fluctuate 腦中畫面就是折線圖「鋸齒狀上上下下跳動 W 曲線」。"
    },
    chunks: [
      { en: "exchange rates fluctuate wildly", zh: "匯率劇烈上下震盪" },
      { en: "fluctuate between $50 and $65", zh: "在 50 到 65 美元之間來回波動" },
      { en: "seasonal demand fluctuations", zh: "季節性的需求起伏波動" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "Hotel room rates ________ significantly depending on whether a major convention is in town.",
      options: [
        "fluctuate",
        "shiver",
        "wobble",
        "stutter"
      ],
      answer: 0,
      note: "shiver 是冷到發抖；wobble 是桌子搖晃不穩；價格、匯率、需求量「高低起伏波動」，一定用 fluctuate！"
    },
    nuance: {
      rival: "increase / plummet",
      diff: "increase 是一路往上；plummet 是一路暴跌；fluctuate 是「有上有下、來回擺盪不定」。"
    }
  },
  {
    id: "v36",
    word: "plummet",
    phonetic: "/ˈplʌmɪt/",
    scene: "finance",
    polarity: "caution",
    formality: 72,
    firmness: 84,
    coreFeel: "像鉛錘掉下懸崖一樣垂直暴跌",
    mentalImage: "原本是建築工人綁著鉛塊（plumb）往下丟測垂直線——所以它不是慢慢跌 2%，而是股價、氣溫或民調「咻——啪！直線自由落體大暴跌」！",
    hotspots: ["財經新聞股價崩跌", "寒流氣溫驟降", "公關危機後銷量暴跌"],
    scenario: {
      contextTag: "財經頭條",
      sentence: "Shares of the airline plummeted 18% this morning after management warned of a third-quarter loss.",
      highlight: "plummeted 18%",
      translation: "在經營層預警第三季將出現虧損後，該航空公司股價今早暴跌了 18%。",
      vibeQuestion: "今早這家航空公司的股價走勢長怎樣？",
      vibeOptions: [
        "溫和微跌了一點點，幾乎看不出來",
        "像斷線風箏一樣重挫跳水，瞬間蒸發近兩成",
        "開低走高大漲創新高",
        "停牌一整天沒有交易"
      ],
      vibeAnswer: 1,
      vibeWhy: "plummet（反義飆升是 soar / surge）不用加副詞，單單一個字就自帶「垂直跳水暴跌」的震撼感！"
    },
    chunks: [
      { en: "stock prices plummeted", zh: "股價跳水暴跌" },
      { en: "temperatures will plummet tonight", zh: "今晚氣溫將直線驟降" },
      { en: "consumer confidence plummeted", zh: "消費者信心跌落谷底" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "Foot traffic at downtown malls ________ during the weeklong transit strike.",
      options: [
        "plummeted",
        "knelt",
        "ducked",
        "bowed"
      ],
      answer: 0,
      note: "大眾運輸罷工一週，百貨公司人流「斷崖式暴跌」——用 plummeted 最傳神有力！"
    },
    nuance: {
      rival: "decline / dip",
      diff: "dip 是稍微往下沾一下就回來；decline 是緩步下滑；plummet 是「驚心動魄的垂直重挫暴跌」。"
    }
  },
  {
    id: "v37",
    word: "nominal",
    phonetic: "/ˈnɑːmɪnl/",
    scene: "finance",
    polarity: "positive",
    formality: 78,
    firmness: 42,
    coreFeel: "象徵性收一點點、便宜到幾乎等於免費",
    mentalImage: "字根 nom 是名字（name）——「名義上收個意思意思的工本費（例如辦卡收 50 元、博物館收 1 塊美金），不是為了賺你錢，只是象徵性收一點點防濫用」！",
    hotspots: ["活動報名工本費", "場地清潔費", "掛名不管事的職銜"],
    scenario: {
      contextTag: "社區講座公告",
      sentence: "The chamber seminar is open to the public for a nominal fee of $5 to cover refreshments.",
      highlight: "a nominal fee of $5",
      translation: "本商會講座開放大眾參加，僅象徵性收取 5 美元茶水工本費。",
      vibeQuestion: "看到 nominal fee，參加者心裡該怎麼理解這筆費用？",
      vibeOptions: [
        "貴得離譜的天價門票",
        "只是意思意思收一點點茶水工本費，非常划算親民",
        "這只是訂金，現場還要再補繳 500 美元",
        "只有公司負責人（掛名者）才需要付費"
      ],
      vibeAnswer: 1,
      vibeWhy: "多益超愛考 a nominal fee！很多考生看到名義上就卡住，其實語感就是「象徵性收個零頭小錢」！"
    },
    chunks: [
      { en: "charge a nominal fee", zh: "僅象徵性收取微薄工本費" },
      { en: "for a nominal sum", zh: "只花極少許的象徵性金額" },
      { en: "the nominal head of the committee", zh: "委員會掛名的名義主席" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "Museum members get free admission and can bring a guest for a ________ charge of $3.",
      options: [
        "nominal",
        "notorious",
        "enormous",
        "hostile"
      ],
      answer: 0,
      note: "只收 3 塊美金就能帶朋友入場——這種「意思意思收個工本費」，英文固定叫 a nominal fee / charge！"
    },
    nuance: {
      rival: "cheap",
      diff: "廣告寫 cheap fee 聽起來很廉價沒質感；寫 for a nominal fee 瞬間變成高雅體面的「僅酌收象徵性工本費」。"
    }
  },
  {
    id: "v38",
    word: "substantial",
    phonetic: "/səbˈstænʃl/",
    scene: "finance",
    polarity: "dynamic",
    formality: 76,
    firmness: 68,
    coreFeel: "很有份量、相當可觀的一大筆",
    mentalImage: "跟實體物質（substance）同源——拿在手裡沉甸甸的、絕不是虛晃一招！不管是「相當可觀的折扣、很有感的加薪、還是大幅度的改版」，都是真材實料一大筆！",
    hotspots: ["大宗採購折扣", "財報營收成長", "重大工程進度"],
    scenario: {
      contextTag: "人資招募亮點",
      sentence: "Besides base pay, top performers receive a substantial year-end bonus tied to profit growth.",
      highlight: "a substantial year-end bonus",
      translation: "除了底薪之外，績效頂尖的員工還能領到一筆相當可觀的年終分紅獎金。",
      vibeQuestion: "這筆年終獎金聽起來大概是什麼水準？",
      vibeOptions: [
        "只有一張兩百元超商禮券意思一下",
        "很有份量、數字相當豐厚可觀的一大筆獎金",
        "看老闆心情可能一毛都沒有",
        "必須分十年慢慢領的股票"
      ],
      vibeAnswer: 1,
      vibeWhy: "substantial 跟剛才的 nominal 剛好是一對死對頭：nominal 是微乎其微意思一下，substantial 是沉甸甸超有感的一大筆！"
    },
    chunks: [
      { en: "a substantial discount", zh: "幅度相當可觀的優惠折扣" },
      { en: "made substantial progress", zh: "取得了重大且實質的進展" },
      { en: "require substantial investment", zh: "需要投入相當龐大的資金" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "Upgrading the insulation resulted in ________ savings on our winter heating bills.",
      options: [
        "substantial",
        "chubby",
        "crowded",
        "swollen"
      ],
      answer: 0,
      note: "形容省下的錢、折扣、成長幅度「相當可觀、很有份量」，商務寫作最愛用 substantial（絕不用形容人胖的 chubby）！"
    },
    nuance: {
      rival: "big / nominal",
      diff: "商務簡報寫 big savings 太像小學生作文；換成 substantial savings 立刻充滿專業說服力（反義詞就是 nominal）。"
    }
  },
  {
    id: "v39",
    word: "withhold",
    phonetic: "/wɪðˈhoʊld/",
    scene: "finance",
    polarity: "caution",
    formality: 82,
    firmness: 80,
    coreFeel: "先扣住握在手裡不發、暫時保留不給",
    mentalImage: "錢或資訊明明就在我手裡，但我刻意「握住（hold）不放出去」——例如發薪水前公司依法先「代扣所得稅（withhold tax）」、或是驗收沒過前先「扣留尾款不撥款」！",
    hotspots: ["薪資單代扣稅款", "工程驗收保留尾款", "保密不透露姓名"],
    scenario: {
      contextTag: "工程合約條款",
      sentence: "The client reserves the right to withhold the final 20% payment until all safety inspections pass.",
      highlight: "withhold the final 20% payment",
      translation: "客戶保留暫扣最後 20% 尾款的權利，直到所有安全檢驗全數通過為止。",
      vibeQuestion: "如果安全檢驗還沒過關，承包商拿得到最後那 20% 的錢嗎？",
      vibeOptions: [
        "拿得到，而且還會多拿 20% 獎金",
        "拿不到，客戶會先把這筆尾款扣在手裡不放行，等驗收過才給",
        "這 20% 會直接捐給市政府",
        "承包商必須倒賠客戶 80%"
      ],
      vibeAnswer: 1,
      vibeWhy: "withhold payment / tax / approval 就是「先把該給的錢或點頭權扣住不放」。"
    },
    chunks: [
      { en: "withhold final payment", zh: "暫扣尾款不予撥付" },
      { en: "income tax withheld", zh: "薪資預先代扣的所得稅" },
      { en: "withhold judgment for now", zh: "暫且保留評論不下定論" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "Employers are legally required to ________ federal income tax from monthly paychecks.",
      options: [
        "withhold",
        "kidnap",
        "swallow",
        "hijack"
      ],
      answer: 0,
      note: "從薪水裡依法「預扣、代扣」稅款，全球薪資單上的標準字就是 withhold（withholding tax 扣繳稅額）！"
    },
    nuance: {
      rival: "keep / deduct",
      diff: "withhold 強調「原本要發出去給你的東西，先攔截扣住不給（可能是代繳給政府，或等條件達標再放行）」。"
    }
  },
  {
    id: "v40",
    word: "incentive",
    phonetic: "/ɪnˈsentɪv/",
    scene: "finance",
    polarity: "positive",
    formality: 70,
    firmness: 52,
    coreFeel: "讓人眼睛一亮更有幹勁的甜頭誘因",
    mentalImage: "掛在驢子前面的紅蘿蔔——不是拿棍子逼你做，而是擺出「早鳥禮、達標分紅、減稅優惠」當甜頭誘因，讓你自己心甘情願衝第一！",
    hotspots: ["業務達標獎金", "政府綠能減稅補助", "續約早鳥贈品"],
    scenario: {
      contextTag: "業務激勵方案",
      sentence: "As an added incentive to renew early, subscribers receive two extra months at no charge.",
      highlight: "added incentive to renew early",
      translation: "作為鼓勵提早續約的額外誘因，訂戶將可免費多享兩個月會籍。",
      vibeQuestion: "免費送兩個月在這個方案裡扮演什麼角色？",
      vibeOptions: [
        "對遲繳會費客戶的懲罰",
        "吸引訂戶趁早點頭續約的甜頭誘因",
        "系統算錯帳的補償金",
        "員工內部的資遣費"
      ],
      vibeAnswer: 1,
      vibeWhy: "incentive to V 就是「吸引人願意去做某件事的甜頭誘因或獎勵」。"
    },
    chunks: [
      { en: "financial incentives", zh: "金錢獎勵／財務誘因" },
      { en: "government tax incentives", zh: "政府提供的減稅優惠誘因" },
      { en: "little incentive to switch", zh: "幾乎沒有讓人想跳槽／換家的誘因" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "The city offers generous tax ________ to tech startups that hire local graduates.",
      options: [
        "incentives",
        "baits",
        "traps",
        "bribes"
      ],
      answer: 0,
      note: "bait / trap 是釣魚陷阱，bribe 是違法行賄；正派合法的「獎勵誘因、減稅優惠」一定要用 incentives！"
    },
    nuance: {
      rival: "reward / bonus",
      diff: "reward 是做完好事之後的獎賞；incentive 則是「事前擺出來勾起你動力、引導你去達標的誘因機制」。"
    }
  },

  // ==================== 5. 差旅、招待與現場動線 (travel) ====================
  {
    id: "v41",
    word: "complimentary",
    phonetic: "/ˌkɑːmplɪˈmentri/",
    scene: "travel",
    polarity: "positive",
    formality: 74,
    firmness: 25,
    coreFeel: "店家禮遇免費招待、不用掏錢的",
    mentalImage: "比講 free 高級十倍的飯店航空專用字！記住中間是字母 i（請『我』的）——走進飯店房間看到水瓶掛著 Complimentary，安心打開喝就對了，完全免費招待！",
    hotspots: ["飯店早餐與瓶裝水", "機場接駁巴士", "貴賓迎賓飲料與升等"],
    scenario: {
      contextTag: "飯店入住須知",
      sentence: "Hotel guests enjoy complimentary shuttle service to the convention center every 20 minutes.",
      highlight: "complimentary shuttle service",
      translation: "本飯店房客皆可免費搭乘每 20 分鐘一班前往會展中心的禮遇接駁車。",
      vibeQuestion: "房客搭這班接駁車去會展中心要付多少錢？",
      vibeOptions: [
        "每趟要刷卡付 20 美元",
        "一毛錢都不用付，是飯店免費招待房客的服務",
        "去程免費，回程要付雙倍車資",
        "只有買商務艙機票的人才能搭"
      ],
      vibeAnswer: 1,
      vibeWhy: "在多益飯店、航空與餐廳題，complimentary 99% 都不是在稱讚人，而是「免費招待贈送（free of charge）」！"
    },
    chunks: [
      { en: "complimentary buffet breakfast", zh: "免費招待的自助早餐" },
      { en: "two complimentary tickets", zh: "兩張免費招待貴賓券" },
      { en: "complimentary airport transfer", zh: "免費機場接送服務" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "All conference attendees receive a ________ tote bag and wireless charger at registration.",
      options: [
        "complimentary",
        "complementary",
        "compulsory",
        "complicated"
      ],
      answer: 0,
      note: "這四個 comp- 開頭字是多益經典必考題！報到免費送托特包跟充電器，認明中間有 i 的 complimentary（請我的＝免費招待）！"
    },
    nuance: {
      rival: "complementary / free",
      diff: "complimentary（有 i）是免費招待；complementary（有 e，來自 complete）是兩者互補絕配。飯店寫 complimentary 比寫 free 優雅高級太多！"
    }
  },
  {
    id: "v42",
    word: "itinerary",
    phonetic: "/aɪˈtɪnəreri/",
    scene: "travel",
    polarity: "tactful",
    formality: 72,
    firmness: 50,
    coreFeel: "幾點飛哪、住哪、拜訪誰的完整行程表",
    mentalImage: "出差或旅行前秘書寄給你的那份總表——上面從航班號碼、飯店地址、幾點去哪家工廠參訪全都按時間排得好好的，這整份「出差／旅遊詳細行程表」就叫 itinerary！",
    hotspots: ["商務出差行前通知", "旅行社團體行程單", "外賓參訪時間表"],
    scenario: {
      contextTag: "秘書行前確認",
      sentence: "I've updated your Munich travel itinerary to include a Thursday morning tour of the assembly plant.",
      highlight: "updated your Munich travel itinerary",
      translation: "我已更新您的慕尼黑出差行程表，把週四早上的組裝廠參訪加進去了。",
      vibeQuestion: "秘書幫主管改了哪一份文件？",
      vibeOptions: [
        "慕尼黑分公司的年度稅務報表",
        "整趟出差每天幾點去哪裡的詳細行程規劃表",
        "護照上的個人出生年月日",
        "組裝廠機器的維修說明書"
      ],
      vibeAnswer: 1,
      vibeWhy: "travel itinerary 是多益聽力與閱讀天天見面的老朋友，一聽到腦中就浮現「航班＋飯店＋拜訪時程總表」。"
    },
    chunks: [
      { en: "finalize the travel itinerary", zh: "敲定最終出差／旅遊行程表" },
      { en: "a packed three-day itinerary", zh: "排得滿滿的三天緊湊行程" },
      { en: "send a copy of your itinerary", zh: "寄一份您的行程表副本" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "Please review the attached ________ for flight numbers, hotel check-in times, and client dinner venues.",
      options: [
        "itinerary",
        "recipe",
        "prescription",
        "transcript"
      ],
      answer: 0,
      note: "同時包辦航班號碼、飯店入住時間跟客戶晚宴地點的那份表，除了 itinerary 沒有別人！"
    },
    nuance: {
      rival: "schedule / agenda",
      diff: "agenda 是「一場會議裡要討論的議程清單」；itinerary 則是「跨地點移動的出差或旅遊完整行程表」。"
    }
  },
  {
    id: "v43",
    word: "premises",
    phonetic: "/ˈpremɪsɪz/",
    scene: "travel",
    polarity: "caution",
    formality: 82,
    firmness: 74,
    coreFeel: "這家店或公司圍牆內的營業場所範圍",
    mentalImage: "永遠要加 s！想像工廠、餐廳或辦公大樓「大門跟圍牆圈起來的整片場地與建築範圍」——公告寫 No smoking on the premises，意思就是連公司停車場跟後院都不准抽！",
    hotspots: ["場區禁菸與安檢告示", "商辦保全巡邏", "外帶與內用規範"],
    scenario: {
      contextTag: "廠區訪客規定",
      sentence: "Visitors must wear their temporary ID badges visibly at all times while on company premises.",
      highlight: "on company premises",
      translation: "訪客只要身處本公司廠區／辦公場所範圍內，全程皆須將臨時識別證配戴於明顯處。",
      vibeQuestion: "這條規定適用的地點是哪裡？",
      vibeOptions: [
        "只有在跟董事長握手的那一秒鐘",
        "只要踏進這間公司的建築與廠區地界內，不管走廊、茶水間或中庭都算",
        "離開公司搭捷運回家的路上也要戴著",
        "只有線上視訊開會時要掛在脖子上"
      ],
      vibeAnswer: 1,
      vibeWhy: "on the premises = 「在本公司／本場所範圍內」；off the premises = 「帶離現場外」。記住一定有 s（單數 premise 是邏輯前提，完全不同字感）！"
    },
    chunks: [
      { en: "strictly prohibited on the premises", zh: "本場所範圍內嚴格禁止" },
      { en: "escorted off the premises", zh: "被保全請出營業場所外" },
      { en: "relocate to larger premises", zh: "搬遷至更寬敞的營業場址" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "For security reasons, laptops containing client data may not be taken ________ without IT approval.",
      options: [
        "off the premises",
        "out the logic",
        "away the theory",
        "beyond the excuse"
      ],
      answer: 0,
      note: "把存有機密的筆電「帶出公司廠區／辦公場所外」，道地商務語塊就是 take ... off the premises！"
    },
    nuance: {
      rival: "premise (單數) / building",
      diff: "premise（沒 s）是推理的「假設前提」；premises（有 s）才是「建築連同周邊地界的營業場所範圍」！"
    }
  },
  {
    id: "v44",
    word: "adjacent",
    phonetic: "/əˈdʒeɪsnt/",
    scene: "travel",
    polarity: "tactful",
    formality: 74,
    firmness: 45,
    coreFeel: "就在隔壁緊挨著、走兩步就到",
    mentalImage: "比 next to 更有空間導覽感的字——飯店隔壁緊挨著停車場、A 會議室隔壁就是 B 休息廳，中間沒有隔三條街，走兩步推開門就在旁邊！",
    hotspots: ["會展攤位平面圖", "飯店設施指引", "土地與廠房擴建"],
    scenario: {
      contextTag: "會議場地指引",
      sentence: "Afternoon coffee and pastries will be served in the lounge adjacent to Ballroom B.",
      highlight: "adjacent to Ballroom B",
      translation: "下午茶咖啡與糕點將於緊鄰 B 宴會廳隔壁的交誼廳供應。",
      vibeQuestion: "剛在 B 宴會廳聽完演講的人，要怎麼去拿咖啡？",
      vibeOptions: [
        "得搭計程車跨過半個城市去分館",
        "走出 B 宴會廳到緊挨在隔壁的交誼廳就能拿到",
        "必須爬到頂樓直升機停機坪",
        "咖啡已經取消供應了"
      ],
      vibeAnswer: 1,
      vibeWhy: "adjacent to... 是多益聽力地圖題與場地公告超愛的聲音塊，一聽到就往「緊挨在隔壁」看！"
    },
    chunks: [
      { en: "in the adjacent building", zh: "在緊鄰隔壁的那棟大樓" },
      { en: "parking lot adjacent to the hotel", zh: "緊挨著飯店旁邊的停車場" },
      { en: "purchased the adjacent parcel of land", zh: "買下了隔壁相連的那塊地" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "Overflow seating is available in Seminar Room 4, directly ________ the main auditorium.",
      options: [
        "adjacent to",
        "attached on",
        "neighboring with",
        "touching at"
      ],
      answer: 0,
      note: "記住整個聲音黏在一起：adjacent to（緊鄰著⋯⋯隔壁），耳朵唸順了連介系詞題都秒殺！"
    },
    nuance: {
      rival: "nearby",
      diff: "nearby 只要在附近走五到十分鐘都算；adjacent 則是「就在正隔壁、邊界相連緊挨著」。"
    }
  },
  {
    id: "v45",
    word: "patronize",
    phonetic: "/ˈpeɪtrənaɪz/",
    scene: "travel",
    polarity: "positive",
    formality: 75,
    firmness: 40,
    coreFeel: "常去某家店捧場光顧當老主顧",
    mentalImage: "在商店與餐廳感謝信裡，patron 就是「衣食父母老主顧」，所以 patronize a shop 就是「常來小店捧場惠顧」！（小提醒：如果對同事說 don't patronize me，意思會變成「少用高高在上把人當笨蛋的口氣敷衍我」喔！）",
    hotspots: ["店家裝修感謝公告", "在地商圈消費調查", "會員感謝函"],
    scenario: {
      contextTag: "烘焙坊搬遷公告",
      sentence: "Thank you for patronizing Harbor Bakery over the past decade—we look forward to welcoming you at our new Elm Street shop!",
      highlight: "Thank you for patronizing",
      translation: "感謝您過去十年來對海港烘焙坊的惠顧與捧場——期待在榆樹街新店繼續為您服務！",
      vibeQuestion: "店家寫這句話是在感謝顧客什麼？",
      vibeOptions: [
        "感謝顧客借錢投資烘焙坊當股東",
        "感謝老主顧十年來一路買麵包捧場支持",
        "抱怨顧客態度高傲難伺候",
        "感謝顧客幫忙裝潢新店面"
      ],
      vibeAnswer: 1,
      vibeWhy: "多益店面公告最後一句超愛寫 Thank you for patronizing... 或 Thank you for your patronage（感謝您的惠顧）！"
    },
    chunks: [
      { en: "patronize local businesses", zh: "多多光顧捧場在地商家" },
      { en: "thank you for your continued patronage", zh: "感謝您長久以來的惠顧支持" },
      { en: "loyal patrons of the theater", zh: "劇院的忠實常客／贊助老主顧" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "During road construction, Main Street cafés remain open and appreciate residents continuing to ________ them.",
      options: [
        "patronize",
        "babysit",
        "command",
        "colonize"
      ],
      answer: 0,
      note: "道路施工期間店家照常營業，感謝居民繼續來「捧場光顧」——用 patronize 道地又有人情味！"
    },
    nuance: {
      rival: "visit / shop",
      diff: "visit 只是去看看不一定花錢；patronize 則是「花錢消費捧場、當店家的衣食父母」。"
    }
  },
  {
    id: "v46",
    word: "renovate",
    phonetic: "/ˈrenəveɪt/",
    scene: "travel",
    polarity: "dynamic",
    formality: 68,
    firmness: 55,
    coreFeel: "把老舊空間翻修裝潢得煥然一新",
    mentalImage: "字根 nov 是新（new）——不是整棟打掉重蓋，而是把老飯店大廳、舊辦公室或百年車站「拉皮重新裝潢翻新，讓它恢復活力變超美」！",
    hotspots: ["飯店大廳施工公告", "商辦空間改裝", "古蹟活化重開張"],
    scenario: {
      contextTag: "飯店住客通知",
      sentence: "Our rooftop pool is closed through April while crews renovate the deck and changing rooms.",
      highlight: "renovate the deck and changing rooms",
      translation: "在施工團隊翻修池畔露台與更衣室期間，頂樓泳池將暫停開放至四月底。",
      vibeQuestion: "頂樓泳池五月初重新開放時會變成什麼樣子？",
      vibeOptions: [
        "整座泳池被填平改成倉庫",
        "池畔露台跟更衣室翻修裝潢得煥然一新，重新迎接房客",
        "維持原本破舊漏水的樣子完全沒動",
        "變成只賣給私人住戶的公寓"
      ],
      vibeAnswer: 1,
      vibeWhy: "closed for renovations（內部翻修暫停營業）幾乎是每次多益考試必出題的場景！"
    },
    chunks: [
      { en: "closed for renovations", zh: "內部翻修裝潢中，暫停開放" },
      { en: "newly renovated guest rooms", zh: "全新翻修裝潢好的客房" },
      { en: "undergo extensive renovation", zh: "進行大規模翻新工程" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "The historic train terminal was carefully ________ to add modern elevators while preserving its brick facade.",
      options: [
        "renovated",
        "invented",
        "rehearsed",
        "inflated"
      ],
      answer: 0,
      note: "保留歷史磚牆外觀並加裝現代電梯的「翻修整建」，標準動詞就是 renovated！"
    },
    nuance: {
      rival: "innovate / repair",
      diff: "長很像別搞混！renovate 是翻修「實體建築空間」；innovate 是研發「創新科技或商業點子」；repair 只是東西壞了修好。"
    }
  },
  {
    id: "v47",
    word: "exempt",
    phonetic: "/ɪɡˈzempt/",
    scene: "travel",
    polarity: "positive",
    formality: 80,
    firmness: 62,
    coreFeel: "別人要守規矩或繳稅、你獲准豁免不用",
    mentalImage: "海關或法規設了一道收費站，大家都得排隊繳稅或考試，但因為你符合特定身分（例如外交官、免稅非營利組織、12 歲以下兒童），守衛打開綠色通道說：「這條規定你豁免不用！」",
    hotspots: ["免稅資格認定", "加班費責任制分類", "免除考試或安檢門檻"],
    scenario: {
      contextTag: "機場稅務規定",
      sentence: "Transit passengers staying less than 24 hours are exempt from the $25 airport departure tax.",
      highlight: "exempt from the $25 airport departure tax",
      translation: "停留未滿 24 小時的轉機旅客，可豁免免繳 25 美元的機場離境稅。",
      vibeQuestion: "只轉機停留 4 小時的旅客需要付這 25 美元嗎？",
      vibeOptions: [
        "要付，而且還要加收轉機服務費",
        "不用付，這條規定直接豁免了未滿 24 小時的轉機客",
        "要先付現，一年後再寫信去退稅",
        "只有買頭等艙的人才能免付"
      ],
      vibeAnswer: 1,
      vibeWhy: "be exempt from... = 「免於⋯⋯義務／不用繳⋯⋯」，聽到它就像拿到免死金牌！"
    },
    chunks: [
      { en: "exempt from import duties", zh: "豁免進口關稅" },
      { en: "tax-exempt charitable status", zh: "免稅慈善機構資格" },
      { en: "apply for an exemption", zh: "申請豁免資格" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "Children under six accompanied by an adult are ________ the museum entry fee.",
      options: [
        "exempt from",
        "escaped out",
        "absent at",
        "vacant of"
      ],
      answer: 0,
      note: "整個聲音區塊一起記：be exempt from（獲准豁免、免繳⋯⋯），順口唸三次就永遠不會配錯字！"
    },
    nuance: {
      rival: "waive",
      diff: "waive 主詞是「店家／官方主動揮手免掉你的費用（We waived the fee）」；exempt 常用在「制度上這類人本身就享有豁免身分（You are exempt from the fee）」。"
    }
  },
  {
    id: "v48",
    word: "eligible",
    phonetic: "/ˈelɪdʒəbl/",
    scene: "travel",
    polarity: "positive",
    formality: 75,
    firmness: 58,
    coreFeel: "條件門檻都達標了、有資格領取或參加",
    mentalImage: "不是你有沒有能力做，而是「年資滿一年了沒？消費滿三千了沒？勾勾都打滿了——恭喜你符合資格（eligible），可以領補助／升等／報名了」！",
    hotspots: ["員工福利與退休金門檻", "信用卡升等回饋", "抽獎與補助申請資格"],
    scenario: {
      contextTag: "員工福利手冊",
      sentence: "Full-time staff become eligible for dental insurance and tuition subsidies after 90 days of employment.",
      highlight: "eligible for dental insurance",
      translation: "全職員工在到職滿 90 天後，即符合享有牙科保險與進修補助的資格。",
      vibeQuestion: "剛到職滿一個月的新人可以申請進修補助嗎？",
      vibeOptions: [
        "可以，進公司第一天就能領全額",
        "還不行，要等滿 90 天跨過門檻後才具備申請資格",
        "只要是兼職工讀生就能馬上領",
        "公司已經取消所有保險福利了"
      ],
      vibeAnswer: 1,
      vibeWhy: "eligible for + 好康福利 / 升遷 / 退費，就是在講「跨過規定門檻、具備享有這份權益的資格」。"
    },
    chunks: [
      { en: "eligible for a full refund", zh: "符合全額退費資格" },
      { en: "eligible to apply for promotion", zh: "具備申請升遷的資格" },
      { en: "check your eligibility online", zh: "線上查詢您是否符合資格" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "Only orders placed between November 1 and 15 are ________ the holiday cashback rebate.",
      options: [
        "eligible for",
        "capable of",
        "talented at",
        "legible to"
      ],
      answer: 0,
      note: "千萬別選長超像的 legible（字跡清楚看得懂）！也別選形容人有才華能力的 capable / talented；訂單「符合回饋資格」永遠是 eligible for！"
    },
    nuance: {
      rival: "qualified / legible",
      diff: "qualified 偏重你有沒有專業證照跟實力；eligible 偏重「年資、年齡、消費日期有沒有跨過規則門檻」；legible 則是手寫字跡清不清楚！"
    }
  },
  {
    id: "v49",
    word: "prohibit",
    phonetic: "/prəˈhɪbɪt/",
    scene: "travel",
    polarity: "caution",
    formality: 86,
    firmness: 96,
    coreFeel: "官方或法規明令嚴禁、絕對不准做",
    mentalImage: "紅色大圓圈畫一條粗斜線🚫——不是勸你少做一點，而是法律、航空安全或廠規「鐵腕明令禁止，誰敢踩線就開罰或趕出去」！",
    hotspots: ["機艙與高鐵安全廣播", "實驗室與工廠禁令", "版權翻拍警告"],
    scenario: {
      contextTag: "劇院入場廣播",
      sentence: "Flash photography and audio recording are strictly prohibited throughout the performance.",
      highlight: "strictly prohibited",
      translation: "演出全程嚴格禁止使用閃光燈拍照及錄音。",
      vibeQuestion: "觀眾在演出中開閃光燈拍照會違反什麼等級的規定？",
      vibeOptions: [
        "只是小小不禮貌，工作人員不會管",
        "踩到場館明令嚴禁的紅線，會被工作人員立刻制止",
        "坐在第一排的觀眾可以破例開閃光燈",
        "只要不錄影就可以盡情開閃光燈"
      ],
      vibeAnswer: 1,
      vibeWhy: "strictly prohibited 是英文告示牌強硬度 96 分的鐵律：「嚴格禁止、毫無商量餘地」。"
    },
    chunks: [
      { en: "strictly prohibited by law", zh: "法律明令嚴格禁止" },
      { en: "prohibit unauthorized access", zh: "嚴禁未經授權人員進入" },
      { en: "prohibited items in carry-on bags", zh: "隨身行李違禁品" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "Safety regulations ________ employees from operating forklifts without valid certification.",
      options: [
        "prohibit",
        "persuade",
        "hesitate",
        "exhibit"
      ],
      answer: 0,
      note: "記住超順口的聲音結構：prohibit 某人 from 某事（嚴禁某人做某事），別跟展覽 exhibit 搞混囉！"
    },
    nuance: {
      rival: "discourage / ban",
      diff: "discourage 只是不鼓勵、勸退；prohibit 是最正式的官方／法規明令嚴禁（口語新聞標題則常用短字 ban）。"
    }
  },
  {
    id: "v50",
    word: "occupancy",
    phonetic: "/ˈɑːkjəpənsi/",
    scene: "travel",
    polarity: "dynamic",
    formality: 78,
    firmness: 60,
    coreFeel: "房間或場地目前被人住滿／坐滿的比例",
    mentalImage: "搭電梯看到牌子寫 Maximum Occupancy: 15 Persons（最大容留人數 15 人）；飯店經理開早會看本週末 Occupancy Rate: 94%（住房率高達九成四）——就是「空間裡面實際住人／佔用」的狀態！",
    hotspots: ["飯店住房率報表", "電梯與會議室人數上限牌", "商辦大樓招租率"],
    scenario: {
      contextTag: "觀光產業報導",
      sentence: "Thanks to the international film festival, beachfront hotels reached nearly 100% occupancy all week.",
      highlight: "nearly 100% occupancy",
      translation: "受惠於國際影展，海濱飯店整週幾乎達到百分之百的滿房住房率。",
      vibeQuestion: "這週如果想臨時去海邊飯店現場找空房，狀況會如何？",
      vibeOptions: [
        "整排飯店空蕩蕩，隨便挑都有特價房",
        "幾乎一房難求，所有房間都被影展旅客住滿了",
        "飯店全部在裝修沒有營業",
        "每間房只准住一個人"
      ],
      vibeAnswer: 1,
      vibeWhy: "100% occupancy 在飯店業就是最夢幻的「全館客滿（No Vacancy）」！"
    },
    chunks: [
      { en: "high hotel occupancy rates", zh: "極高的飯店住房率" },
      { en: "maximum room occupancy", zh: "空間最大容留人數上限" },
      { en: "based on double occupancy", zh: "（旅遊報價）以兩人同住一房計算" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "Fire code signs by the ballroom door state that maximum ________ may not exceed 240 people.",
      options: [
        "occupancy",
        "occupation",
        "obsession",
        "occasion"
      ],
      answer: 0,
      note: "超級陷阱對決！occupation 是你填表格寫的「職業（工程師、老師）」；場地能裝多少人、飯店住房率，永遠是 occupancy！"
    },
    nuance: {
      rival: "occupation",
      diff: "只差字尾意思差十萬八千里：occupation 是「職業工作」；occupancy 才是「房屋場地被居住／佔用的狀態或人數上限」。"
    }
  },

  // ==================== 6. 專案進度、審核與制度 (project) ====================
  {
    id: "v51",
    word: "stringent",
    phonetic: "/ˈstrɪndʒənt/",
    scene: "project",
    polarity: "caution",
    formality: 85,
    firmness: 88,
    coreFeel: "審核或法規嚴苛到一絲不苟、絕不放水",
    mentalImage: "像把吉他弦或繩子（string）繃到最緊、連一根頭髮都塞不過去——專門形容「食品安檢、環保法規、資安標準嚴格到極點，想打馬虎眼絕對過不了關」！",
    hotspots: ["藥品與食品安全檢驗", "歐盟環保與隱私法規", "航空飛安標準"],
    scenario: {
      contextTag: "品管認證簡報",
      sentence: "Our solar panels passed the industry's most stringent durability tests under extreme heat and hail.",
      highlight: "most stringent durability tests",
      translation: "我們的太陽能板通過了業界在極端高溫與冰雹下最嚴苛的耐用度測試。",
      vibeQuestion: "這句話想向客戶證明什麼？",
      vibeOptions: [
        "測試標準很寬鬆，隨便做做就過了",
        "就算用業界最吹毛求疵、最嚴苛不放水的標準來虐，我們的板子照樣過關！",
        "太陽能板一遇到冰雹就碎光了",
        "測試過程因為太貴而取消"
      ],
      vibeAnswer: 1,
      vibeWhy: "stringent standards / regulations / tests 一出場，就代表「高標準嚴格把關，絕不含糊」。"
    },
    chunks: [
      { en: "stringent safety standards", zh: "極度嚴格的安全標準" },
      { en: "subject to stringent regulations", zh: "受到嚴苛法規的規範把關" },
      { en: "stringent background checks", zh: "一絲不苟的身家背景審查" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "Pharmaceutical exports must meet ________ quality-control criteria before entering the market.",
      options: [
        "stringent",
        "cruel",
        "furious",
        "stingy"
      ],
      answer: 0,
      note: "cruel 是殘忍虐待；stingy 是小氣鬼不請客；形容法規與品管標準「嚴謹嚴苛不放水」，最道地的字就是 stringent！"
    },
    nuance: {
      rival: "strict / harsh",
      diff: "strict 可以形容虎媽或嚴師；stringent 則幾乎專門用在「制度、法規、檢驗條件嚴密到滴水不漏」。"
    }
  },
  {
    id: "v52",
    word: "mandatory",
    phonetic: "/ˈmændətɔːri/",
    scene: "project",
    polarity: "caution",
    formality: 80,
    firmness: 92,
    coreFeel: "硬性規定非做不可、沒有選修空間",
    mentalImage: "對面站著它的反義詞 optional（自由選參加）——只要標上 mandatory，就是「公司命令／法律強制規定全體都要做，不准請假說不去」！",
    hotspots: ["資安與工安必修課", "工地安全帽規範", "機場強制安檢"],
    scenario: {
      contextTag: "人資全體公告",
      sentence: "Completing the online data-privacy workshop by Friday is mandatory for all staff handling client records.",
      highlight: "is mandatory for all staff",
      translation: "所有經手客戶資料的員工，皆強制規定必須於週五前完成線上資料隱私培訓課程。",
      vibeQuestion: "經手客戶資料的業務小陳如果很忙，可以跳過這堂線上課嗎？",
      vibeOptions: [
        "可以，有空再看錄影檔就好",
        "不行！這是硬性強制必修，週五前非完成不可",
        "只有新進實習生才需要上",
        "多繳五百元罰款就可以不用上"
      ],
      vibeAnswer: 1,
      vibeWhy: "mandatory = 「硬性強制必修／必做」，看到它就知道完全沒有討價還價的空間。"
    },
    chunks: [
      { en: "mandatory safety training", zh: "強制必修的安全教育訓練" },
      { en: "attendance is mandatory", zh: "強制規定必須出席" },
      { en: "mandatory retirement age", zh: "法定強制屆齡退休年齡" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "Hard hats are ________ beyond this gate, while ear protection is optional in low-noise zones.",
      options: [
        "mandatory",
        "bossy",
        "violent",
        "greedy"
      ],
      answer: 0,
      note: "看到後半句對比 optional（自由選戴），前半句安全帽「強制規定必戴」一秒直覺就是 mandatory！"
    },
    nuance: {
      rival: "optional / recommended",
      diff: "recommended 是強烈建議你做但沒強制；mandatory 是「規定死命令，沒做就算違規」。"
    }
  },
  {
    id: "v53",
    word: "feasible",
    phonetic: "/ˈfiːzəbl/",
    scene: "project",
    polarity: "dynamic",
    formality: 74,
    firmness: 56,
    coreFeel: "盤點時間跟資源後，做起來切實可行",
    mentalImage: "老闆問：「三週內把這套系統改好上線，做不做得到？」工程主管算完人力跟時程點頭說：「雖然緊，但技術跟資源上做得到（feasible）！」",
    hotspots: ["專案時程可行性評估", "新廠選址調查", "替代工程方案"],
    scenario: {
      contextTag: "工程進度會議",
      sentence: "Before committing to a May launch, we commissioned a study to see if the timeline is technically feasible.",
      highlight: "technically feasible",
      translation: "在承諾五月上市之前，我們委託了一項評估研究，確認這份時程在技術上是否切實可行。",
      vibeQuestion: "這項研究想搞清楚的核心問題是什麼？",
      vibeOptions: [
        "五月上市的廣告標語好不好聽",
        "以目前的技術條件與時間，五月準時做出來到底辦不辦得到",
        "競爭對手去年賺了多少錢",
        "要不要把公司改名"
      ],
      vibeAnswer: 1,
      vibeWhy: "feasibility study（可行性評估）與 technically / economically feasible 是專案管理天天掛在嘴邊的核心語塊！"
    },
    chunks: [
      { en: "conduct a feasibility study", zh: "進行可行性評估研究" },
      { en: "technically feasible", zh: "在技術上切實做得到的" },
      { en: "the most feasible option", zh: "目前最切實可行的方案" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "Given our limited warehouse crew, shipping 10,000 custom gift boxes overnight simply isn't ________.",
      options: [
        "feasible",
        "edible",
        "audible",
        "visible"
      ],
      answer: 0,
      note: "人手就這麼一點，要一晚出完一萬箱客製禮盒「現實上根本辦不到」——isn't feasible 一句話講得理性又清楚！"
    },
    nuance: {
      rival: "possible / viable",
      diff: "possible 只要有 0.01% 機率（中樂透也是 possible）；feasible 是「評估手邊人力預算後，實務上真的推得動、辦得到」。"
    }
  },
  {
    id: "v54",
    word: "streamline",
    phonetic: "/ˈstriːmlaɪn/",
    scene: "project",
    polarity: "positive",
    formality: 72,
    firmness: 62,
    coreFeel: "砍掉繁文縟節、把流程瘦身變超順暢",
    mentalImage: "原本是把飛機或高鐵車頭設計成「流線型（streamline）」減少風阻——放到辦公室裡，就是把原本要蓋八個章的公文「砍掉多餘關卡、簡化瘦身成一鍵秒過」！",
    hotspots: ["數位轉型與自動化", "報帳與簽核流程優化", "組織扁平化"],
    scenario: {
      contextTag: "營運改善專案",
      sentence: "Our new cloud portal streamlined vendor onboarding from three weeks of paperwork down to two days.",
      highlight: "streamlined vendor onboarding",
      translation: "我們的新雲端平台將供應商建檔流程大幅精簡瘦身，從原本三週的紙本往返縮短到只需兩天。",
      vibeQuestion: "新雲端平台帶來了什麼改變？",
      vibeOptions: [
        "把供應商審核變得更繁瑣，要多填十份表",
        "砍掉拖泥帶水的紙本關卡，讓整個流程像流線型高鐵一樣順暢快速",
        "裁掉了所有外部供應商",
        "把建檔時間從兩天拉長到三週"
      ],
      vibeAnswer: 1,
      vibeWhy: "履歷表跟多益閱讀第一名的效率神字就是 streamline：只要看到「省時、砍冗員冗步驟、變順暢」選它就對了！"
    },
    chunks: [
      { en: "streamline the approval process", zh: "精簡簽核流程、讓效率變順" },
      { en: "streamline warehouse operations", zh: "優化精簡倉儲作業動線" },
      { en: "a streamlined checkout experience", zh: "順暢不卡關的結帳體驗" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "Merging the two databases will ________ inventory tracking and eliminate duplicate data entry.",
      options: [
        "streamline",
        "complicate",
        "entangle",
        "paralyze"
      ],
      answer: 0,
      note: "消除重複輸入、讓庫存追蹤「精簡順暢化」，整句滿滿正面效率感，主角當然是 streamline！"
    },
    nuance: {
      rival: "simplify",
      diff: "simplify 只是把難題變簡單（例如給小孩看的簡化版）；streamline 專門指「把組織或工作流程砍掉阻力、變得精實又高效」。"
    }
  },
  {
    id: "v55",
    word: "scrutinize",
    phonetic: "/ˈskruːtənaɪz/",
    scene: "project",
    polarity: "caution",
    formality: 82,
    firmness: 78,
    coreFeel: "拿放大鏡逐字逐條仔細檢視挑毛病",
    mentalImage: "不是隨便翻兩頁瞄一眼（skim），而是像海關查假護照或會計師查假帳一樣——「拿著十倍放大鏡一字一句盯著看，連一個小數點都不放過」！",
    hotspots: ["國稅局與外部稽核", "法務審閱併購合約", "媒體檢視企業財報"],
    scenario: {
      contextTag: "法務審約進度",
      sentence: "External auditors are scrutinizing every overseas expense claim exceeding $500 from the past fiscal year.",
      highlight: "scrutinizing every overseas expense claim",
      translation: "外部稽核員正拿放大鏡嚴密審視上個會計年度每一筆超過 500 美元的海外報銷單。",
      vibeQuestion: "稽核員現在是怎麼查這些海外報銷單的？",
      vibeOptions: [
        "隨便抽兩張瞄一眼就蓋章通過",
        "逐筆細查單據與明細，一點可疑瑕疵都不放過",
        "把超過 500 美元的收據全部丟進碎紙機",
        "幫員工把報銷金額自動加倍"
      ],
      vibeAnswer: 1,
      vibeWhy: "scrutinize（名詞 under close scrutiny 受到嚴密檢視）畫面感極強：就是「被架在聚光燈跟放大鏡底下細細檢查」！"
    },
    chunks: [
      { en: "scrutinize the fine print", zh: "逐字細讀合約小字條款" },
      { en: "come under close scrutiny", zh: "受到外界放大鏡般的嚴密檢視" },
      { en: "scrutinize financial records", zh: "嚴密查核財務紀錄" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "Regulators will closely ________ the proposed acquisition to ensure it doesn't create a monopoly.",
      options: [
        "scrutinize",
        "glance",
        "overlook",
        "daydream"
      ],
      answer: 0,
      note: "主管機關怕造成壟斷，當然會嚴密「放大鏡檢視審查（closely scrutinize）」這樁收購案；overlook 是漏看忽略，剛好相反！"
    },
    nuance: {
      rival: "check / browse",
      diff: "browse 是逛街隨便翻翻；check 是一般確認；scrutinize 是「高度懷疑或極度嚴謹地逐一細查到底」。"
    }
  },
  {
    id: "v56",
    word: "delegate",
    phonetic: "/ˈdelɪɡeɪt/",
    scene: "project",
    polarity: "dynamic",
    formality: 74,
    firmness: 60,
    coreFeel: "主管不自己全扛，把任務放手交辦出去",
    mentalImage: "新手主管最常累死自己就是因為不會這個字！懂得「把例行工作跟權責切出來，放心交辦委派給底下適合的組員去做」，才騰得出腦袋想大策略！（當人講時唸 /ˈdelɪɡət/，則是派去開大會的『代表團成員』！）",
    hotspots: ["主管領導力培訓", "專案分工指派", "國際會議代表團"],
    scenario: {
      contextTag: "領導力教練回饋",
      sentence: "Now that you lead a team of twelve, learn to delegate routine reporting instead of doing everything yourself.",
      highlight: "delegate routine reporting",
      translation: "既然你現在帶十二個人的團隊了，要學會把例行報表工作交辦出去，別什麼事都自己扛。",
      vibeQuestion: "教練建議這位新主管怎麼改變工作方式？",
      vibeOptions: [
        "每天加班到半夜把十二個人的報表全寫完",
        "放手把例行報表任務授權分派給組員負責，自己專注帶方向",
        "直接廢除公司所有的報表制度",
        "把十二個組員全部資遣"
      ],
      vibeAnswer: 1,
      vibeWhy: "delegate tasks to team members 就是管理學最核心的「授權交辦、分工委派」。"
    },
    chunks: [
      { en: "delegate routine tasks", zh: "把例行庶務交辦給部屬" },
      { en: "delegate authority to local managers", zh: "將決策權下放授權給在地經理" },
      { en: "300 delegates attended the summit", zh: "300 名與會代表出席了高峰會" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "Effective project directors know which decisions to keep and which tasks to ________ to specialists.",
      options: [
        "delegate",
        "dump",
        "confess",
        "worship"
      ],
      answer: 0,
      note: "dump 是不負責任地把爛攤子丟給別人；有制度地「授權交辦給專業部屬」，一定要用 delegate！"
    },
    nuance: {
      rival: "assign / dump",
      diff: "assign 是一般派工（老師派作業也叫 assign）；delegate 專指「原本在主管身上的權責，信任並下放交給部屬代為執行」。"
    }
  },
  {
    id: "v57",
    word: "prerequisite",
    phonetic: "/ˌpriːˈrekwəzɪt/",
    scene: "project",
    polarity: "caution",
    formality: 80,
    firmness: 76,
    coreFeel: "想進下一關前必須先解鎖的前置條件",
    mentalImage: "打電動要打魔王關之前，系統跳出提示：「必須先通過新手村並拿到銀鑰匙！」——pre（在前面）+ requisite（必備物），沒先達成這個前置門檻，後面免談！",
    hotspots: ["進階課程先修門檻", "職缺必備證照", "合作案啟動前提"],
    scenario: {
      contextTag: "內訓報名簡章",
      sentence: "Passing Level 1 Cloud Basics is a prerequisite for enrolling in the Advanced Security Bootcamp.",
      highlight: "a prerequisite for enrolling",
      translation: "先通過第一級雲端基礎測驗，是報名進階資安實戰營的必備先決條件。",
      vibeQuestion: "如果你還沒考過第一級雲端基礎測驗，能直接報進階營嗎？",
      vibeOptions: [
        "可以，進階營完全不看基礎直接收",
        "不行，第一級是必備前置門檻，得先考過才能解鎖報名",
        "只要多繳報名費就能跳級",
        "上完進階營才需要回頭考第一級"
      ],
      vibeAnswer: 1,
      vibeWhy: "a prerequisite for... 一看開頭的 pre- 就抓到精髓：「排在最前面、非先具備不可的門檻」。"
    },
    chunks: [
      { en: "a prerequisite for admission", zh: "入學／入場的必備先決條件" },
      { en: "meet all course prerequisites", zh: "符合所有先修門檻要求" },
      { en: "trust is a prerequisite for teamwork", zh: "信任是團隊合作的先決基礎" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "Three years of site supervision experience is a strict ________ for the senior inspector role.",
      options: [
        "prerequisite",
        "souvenir",
        "afterthought",
        "leftover"
      ],
      answer: 0,
      note: "應徵資深檢驗員之前「必須先具備的前置資歷門檻」，就是 strict prerequisite！"
    },
    nuance: {
      rival: "perk / perquisite",
      diff: "千萬別被拼法騙了！prerequisite（有 pre-）是「必備前置門檻」；perquisite（簡稱 perk）則是「額外享有的好康福利（如配車、免費下午茶）」！"
    }
  },
  {
    id: "v58",
    word: "redundant",
    phonetic: "/rɪˈdʌndənt/",
    scene: "project",
    polarity: "caution",
    formality: 78,
    firmness: 68,
    coreFeel: "多餘重複疊床架屋／因組織重整被裁撤",
    mentalImage: "兩個畫面都超常考：① 兩套系統做一模一樣的事「多餘重複了、砍掉一個也不影響」（不過在機房工程裡，備援主機 redundancy 反而是救命雙保險喔）；② 英式與跨國職場委婉說人「因部門合併職位重疊而被資遣（made redundant）」！",
    hotspots: ["併購後組織瘦身裁員", "刪除重複作業步驟", "伺服器備援架構"],
    scenario: {
      contextTag: "併購整合報告",
      sentence: "Automating invoice matching eliminated three redundant data-entry steps across accounting.",
      highlight: "three redundant data-entry steps",
      translation: "發票比對自動化之後，消除了會計部門裡三個多餘重複的資料輸入步驟。",
      vibeQuestion: "被砍掉的那三個步驟原本是什麼性質？",
      vibeOptions: [
        "決定公司生死的最核心機密步驟",
        "疊床架屋、重複做白工的多餘步驟，砍掉反而更清爽",
        "客戶最喜歡的三項售後服務",
        "法律強制規定不能省的步驟"
      ],
      vibeAnswer: 1,
      vibeWhy: "redundant = 「已經有了還多出來重複、不需要的」；而員工 be made redundant 就是「職位重疊被裁員（不是員工做錯事被開除 fired）」。"
    },
    chunks: [
      { en: "eliminate redundant processes", zh: "消除疊床架屋的多餘流程" },
      { en: "70 staff were made redundant", zh: "70 名員工因組織重整職位重疊遭資遣" },
      { en: "built-in power redundancy", zh: "內建雙重電力備援機制（工程正面用法）" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "After the two regional offices merged, several overlapping administrative roles became ________.",
      options: [
        "redundant",
        "radiant",
        "reluctant",
        "fragrant"
      ],
      answer: 0,
      note: "兩個辦公室合併後，重疊（overlapping）的行政職位就變得「多餘重複（redundant）」了——語境線索超明顯！"
    },
    nuance: {
      rival: "fired / extra",
      diff: "be fired 是你出大包被開除；be made redundant 是「你沒做錯事，純粹因為公司改組或自動化，這個職位多出來不需要了而資遣」。"
    }
  },
  {
    id: "v59",
    word: "oversee",
    phonetic: "/ˌoʊvərˈsiː/",
    scene: "project",
    polarity: "dynamic",
    formality: 76,
    firmness: 66,
    coreFeel: "站在高處統籌督導整個團隊或大案子",
    mentalImage: "站在制高點（over）往下看顧全場（see）——這是總監、廠長在履歷表跟人事公告裡最霸氣的動詞：「統籌掌管、監督指導整個部門或跨國工程」！千萬別跟它失散多年的雙胞胎死對頭 overlook（漏看忽略）搞反了！",
    hotspots: ["新任主管人事布達", "大型工程監造", "履歷表管理經驗"],
    scenario: {
      contextTag: "高層人事公告",
      sentence: "As Vice President of Operations, Ms. Lin will oversee supply chain logistics across twelve Asian plants.",
      highlight: "oversee supply chain logistics",
      translation: "身為營運副總，林女士將統籌督導亞洲十二座工廠的供應鏈物流業務。",
      vibeQuestion: "林副總接下來的工作職責是什麼？",
      vibeOptions: [
        "故意假裝沒看到亞洲十二座工廠的物流問題",
        "站在高層統籌掌管並督導這十二座工廠的供應鏈運作",
        "親自開貨車去十二座工廠送貨",
        "把亞洲十二座工廠全部賣掉"
      ],
      vibeAnswer: 1,
      vibeWhy: "多益最愛拿 oversee（統籌監督）跟 overlook（不小心漏看／俯瞰風景）設陷阱：林副總是去掌管大局，不是去漏看問題的！"
    },
    chunks: [
      { en: "oversee daily operations", zh: "統籌督導日常營運" },
      { en: "oversee the construction project", zh: "負責監造統籌整項營建工程" },
      { en: "regulatory oversight committee", zh: "法規監督委員會（名詞也是正面監督！）" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "We hired an experienced culinary director to ________ menu development for all eight hotel restaurants.",
      options: [
        "oversee",
        "overlook",
        "overhear",
        "oversleep"
      ],
      answer: 0,
      note: "聘請餐飲總監來「統籌督導」八間餐廳的菜單研發，認明 oversee！overlook 是粗心漏看，overhear 是無意間偷聽到。"
    },
    nuance: {
      rival: "overlook",
      diff: "oversee = 站在上面看顧全場（統籌督導）；overlook = 視線從上面滑過去沒看到（粗心漏掉忽略）！名詞 oversight 更妙，看上下文可指「監督」也可指「一時疏忽漏看」！"
    }
  },
  {
    id: "v60",
    word: "benchmark",
    phonetic: "/ˈbentʃmɑːrk/",
    scene: "project",
    polarity: "positive",
    formality: 74,
    firmness: 64,
    coreFeel: "拿來當業界標竿、衡量好壞的基準線",
    mentalImage: "以前測量員在石頭上刻一條水平基準刻痕（mark），之後量高度都拿它來比——在商場上，就是「我們到底做得好不好？拿業界第一名的標竿（benchmark）當尺來量量看就知道」！",
    hotspots: ["產品效能評測", "薪資與福利業界對標", "服務品質新標竿"],
    scenario: {
      contextTag: "產品發表會",
      sentence: "With a 30-hour battery life, the new laptop sets a new industry benchmark for ultraportable notebooks.",
      highlight: "sets a new industry benchmark",
      translation: "憑藉長達 30 小時的電池續航力，這款新筆電為極致輕薄筆電樹立了全新的業界標竿。",
      vibeQuestion: "這台新筆電在市場上的地位如何？",
      vibeOptions: [
        "續航力墊底，連平均水準都不到",
        "表現太強了，直接變成同業以後都要拿來追趕對照的新天花板標竿",
        "只是一張放在公園長椅上的廣告單",
        "因為電池太重沒人想買"
      ],
      vibeAnswer: 1,
      vibeWhy: "set a new benchmark 就是產品發表會最霸氣的宣言：「樹立全業界的新標竿、新標準線」！"
    },
    chunks: [
      { en: "set a new industry benchmark", zh: "樹立全新的業界標竿" },
      { en: "benchmark our salaries against peers", zh: "將公司薪資與同業水準對標比較" },
      { en: "exceed performance benchmarks", zh: "超越各項績效基準指標" }
    ],
    chunkQuiz: {
      sentenceWithBlank: "Annual surveys help HR ________ our employee benefits against top competitors in the tech sector.",
      options: [
        "benchmark",
        "bookmark",
        "watermark",
        "birthmark"
      ],
      answer: 0,
      note: "bookmark 是書籤；watermark 是浮水印；拿自家福利跟頂尖同業「對標衡量比較」，動詞名詞都叫 benchmark！"
    },
    nuance: {
      rival: "average / goal",
      diff: "average 只是平庸的平均值；goal 是自己喊的目標；benchmark 是「有公信力、拿來當尺對照比較的外部標竿基準」。"
    }
  }
];
