const FIXED_PROMPT_TEMPLATE = `
睡眠データを参考に、夢の予測・日々のアドバイス・それらの根拠・データ上の注意事項を日本語で作成してください。
夢は創作的な推測として扱い、実際の夢や出来事を断定しないでください。
データに存在しない情報は補わず、不確かな点を明記してください。

睡眠データ:
{{sleep_data_json}}
`.trim();

const MOCK_DREAM_RESULT = {
  imagePath: "assets/dream_sample.png",
  prediction: "睡眠データから創作的に推測した夢で、実際の夢の記録ではありません。ベンチで深くひと休みしたあと、小鳥と並んで軽やかに歩き出す場面です。立ち止まってから進む動きは心身の充電完了を、寄り添う小鳥は嬉しい知らせや新しい発見が近づいていることを象徴しています。",
  advice: [
    "朝起きたら窓辺で光を浴びて、深呼吸をしましょう。",
    "昼間は無理に詰め込まず、短い休憩を挟みましょう。",
    "夜は早めに照明を落とし、静かに過ごす時間を作りましょう。"
  ],
  evidence: [
    "全体の記録時間が349分（5時間49分・計算値）であり、そのうちCoreが228分（約65.3%・計算値）と安定した眠りが中心だったこと → 一定のテンポで軽やかに歩き出す場面の動きに反映しました。",
    "3時台（3:28〜3:50の22分間・計算値）を中心にDeepが合計35分（約10.0%・計算値）記録されていること → ベンチで深くひと休みして心身を充電する場面に反映しました。",
    "5時台（5:06〜5:48の42分間・計算値）にかけてREMがまとまって出現し、合計78分（約22.3%・計算値）あったこと → 後半に小鳥と並んで進む前向きな展開と、朝の光を浴びてリズムを整えるアドバイスに反映しました。",
    "途中3:09〜3:12（3分・計算値）と6:44〜6:49（5分・計算値）の計2回（合計8分・計算値）のAwakeがあったこと → 一度立ち止まってから再び歩き出す動きと、日中のこまめな休憩や就寝前のリラックスを促すアドバイスに反映しました。",
    "夢の内容は睡眠データをもとにした創作であり、実際に見た夢や出来事をデータから断定できるものではありません。"
  ],
  caveats: [
    "すべての行（全22区間）において、各行の end と次の行の start は分単位で隙間なく連続しており、時間の重なりや空白（記録なし）はありません。",
    "記録は2026/02/14 1:19から始まり、同日7:08に終了しているため、日付をまたぐ記録は含まれていません。",
    "タイムゾーンの記載がないため、記録された時刻の地域や基準時は断定できません。",
    "`Core` をはじめとするステージ名の定義や区分基準は、計測に使用したアプリやデバイスごとに異なる可能性があります。",
    "`sleep_score`、`efficiency`、`quality`、`comment` などの項目はこのファイルには含まれないため、推測で補わず不明な値として扱っています。"
  ]
};

const homeView = document.querySelector("#home-view");
const loadingView = document.querySelector("#loading-view");
const resultView = document.querySelector("#result-view");
const loadingTitle = document.querySelector("#loading-title");
const loadingMessage = document.querySelector("#loading-message");
const dreamImage = document.querySelector("#dream-image");
const dreamImageFrame = document.querySelector("#dream-image-frame");
let transitionTimer;
let imageFallbackAttempted = false;

function appendListItems(list, items) {
  const fragment = document.createDocumentFragment();
  items.forEach((text) => {
    const item = document.createElement("li");
    item.textContent = text;
    fragment.append(item);
  });
  list.replaceChildren(fragment);
}

function renderResult() {
  document.querySelector("#prediction-text").textContent = MOCK_DREAM_RESULT.prediction;
  appendListItems(document.querySelector("#advice-list"), MOCK_DREAM_RESULT.advice);
  appendListItems(document.querySelector("#evidence-list"), MOCK_DREAM_RESULT.evidence);
  appendListItems(document.querySelector("#caveats-list"), MOCK_DREAM_RESULT.caveats);

  imageFallbackAttempted = false;
  dreamImageFrame.classList.remove("has-image");
  dreamImage.src = MOCK_DREAM_RESULT.imagePath;
}

function showView(view) {
  [homeView, loadingView, resultView].forEach((section) => {
    section.hidden = section !== view;
  });
}

function startDemo() {
  clearTimeout(transitionTimer);
  showView(loadingView);
  loadingTitle.textContent = "睡眠データを取得中";
  loadingMessage.textContent = "「ショートカット」アプリを起動し、睡眠データを取得しています…";

  transitionTimer = window.setTimeout(() => {
    loadingTitle.textContent = "夢の物語を準備中";
    loadingMessage.textContent = "睡眠データの取得が完了しました。AIが昨夜の夢を予測しています…";

    transitionTimer = window.setTimeout(() => {
      renderResult();
      showView(resultView);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 1500);
  }, 1500);
}

function resetDemo() {
  clearTimeout(transitionTimer);
  showView(homeView);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

dreamImage.addEventListener("load", () => {
  dreamImageFrame.classList.add("has-image");
});

dreamImage.addEventListener("error", () => {
  if (!imageFallbackAttempted) {
    imageFallbackAttempted = true;
    dreamImage.src = "assets/dream_sample.jpg";
    return;
  }

  dreamImageFrame.classList.remove("has-image");
});

document.querySelector("#start-button").addEventListener("click", startDemo);
document.querySelector("#reset-button").addEventListener("click", resetDemo);
