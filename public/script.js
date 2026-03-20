let SERVER_IP = "ls.lucystudio.kr:50270";

function setText(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value || "";
}

function setInputPlaceholder(id, value) {
  const el = document.getElementById(id);
  if (el) el.placeholder = value || "";
}

function renderList(id, items) {
  const list = document.getElementById(id);
  if (!list) return;
  list.innerHTML = "";

  (Array.isArray(items) ? items : []).forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    list.appendChild(li);
  });
}

function copyIP() {
  navigator.clipboard.writeText(SERVER_IP)
    .then(() => {
      alert("서버 주소가 복사되었습니다: " + SERVER_IP);
    })
    .catch(() => {
      alert("복사에 실패했습니다.");
    });
}

function scrollToApply() {
  document.getElementById("apply").scrollIntoView({ behavior: "smooth" });
}

async function loadSettings() {
  try {
    const res = await fetch("/api/settings");
    const data = await res.json();

    SERVER_IP = data.serverAddress || SERVER_IP;

    document.title = data.heroTitle || "레전드야생 서버";
    setText("page-title", data.heroTitle || "레전드야생 서버");
    setText("brand-text", data.brand);
    setText("nav-home", data.navHome);
    setText("nav-info", data.navInfo);
    setText("nav-apply", data.navApply);
    setText("badge-text", data.badge);
    setText("hero-title", data.heroTitle);
    setText("home-desc", data.homeDescription);
    setText("copy-btn", data.copyButtonText);
    setText("apply-btn", data.applyButtonText);
    setText("server-address-label", data.serverAddressLabel);
    setText("server-status-label", data.serverStatusLabel);
    setText("server-players-label", data.serverPlayersLabel);
    setText("pending-count-label", data.pendingCountLabel);
    setText("server-ip", data.serverAddress);
    setText("info-title", data.infoTitle);
    setText("guide-title", data.guideTitle);
    setText("join-mini-title", data.joinMiniTitle);
    setText("join-title", data.joinTitle);
    setText("apply-desc", data.applyDescription);
    setText("player-name-label", data.playerNameLabel);
    setText("submit-btn", data.submitButtonText);
    setInputPlaceholder("playerName", data.playerNamePlaceholder);

    renderList("features-list", data.features);
    renderList("guides-list", data.guides);
  } catch (error) {
    console.error(error);
  }
}

async function checkServer() {
  const statusEl = document.getElementById("server-status");
  const playersEl = document.getElementById("server-players");
  const pendingEl = document.getElementById("pending-count");

  try {
    const res = await fetch("/api/public-stats");
    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || "통계 조회 실패");
    }

    statusEl.textContent = data.displayStatusText || (data.online ? "온라인" : "오프라인");
    playersEl.textContent = `${data.onlineCount ?? 0}/${data.maxPlayers ?? 0}`;
    pendingEl.textContent = String(data.pendingCount ?? 0);
  } catch (error) {
    console.error(error);
    statusEl.textContent = "확인 실패";
    playersEl.textContent = "-";
    pendingEl.textContent = "-";
  }
}

async function submitApplication(event) {
  event.preventDefault();

  const playerName = document.getElementById("playerName").value.trim();
  const messageEl = document.getElementById("apply-message");

  if (!playerName) {
    messageEl.textContent = "닉네임을 입력해주세요.";
    return;
  }

  try {
    const res = await fetch("/api/apply", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ playerName })
    });

    const data = await res.json();

    if (res.ok) {
      messageEl.textContent = data.message || "신청이 완료되었습니다.";
      document.getElementById("apply-form").reset();
      await checkServer();
    } else {
      messageEl.textContent = data.message || "신청에 실패했습니다.";
    }
  } catch {
    messageEl.textContent = "서버 연결 중 오류가 발생했습니다.";
  }
}

document.getElementById("apply-form").addEventListener("submit", submitApplication);

(async function init() {
  await loadSettings();
  await checkServer();
})();
