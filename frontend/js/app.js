const API_BASE = "http://localhost:8000"; // 배포 시 실제 백엔드 URL로 변경

const targetButtons = document.querySelectorAll(".target-btn");
const inputTextEl = document.getElementById("inputText");
const outputTextEl = document.getElementById("outputText");
const convertBtn = document.getElementById("convertBtn");
const copyBtn = document.getElementById("copyBtn");
const loadingIndicator = document.getElementById("loadingIndicator");
const statusMessage = document.getElementById("statusMessage");

function setStatus(message, type = "") {
  statusMessage.textContent = message;
  statusMessage.className = "status-message";
  if (type) {
    statusMessage.classList.add(type);
  }
}

function setLoading(isLoading) {
  convertBtn.disabled = isLoading;
  loadingIndicator.hidden = !isLoading;
  targetButtons.forEach((btn) => {
    btn.disabled = isLoading;
  });
}

targetButtons.forEach((button) => {
  button.addEventListener("click", () => {
    targetButtons.forEach((btn) => {
      btn.classList.remove("active");
      btn.setAttribute("aria-pressed", "false");
    });
    button.classList.add("active");
    button.setAttribute("aria-pressed", "true");
  });
});

async function convertTone() {
  const text = inputTextEl.value.trim();
  const activeButton = document.querySelector(".target-btn.active");
  const targetAudience = activeButton?.dataset.target;

  if (!text || !targetAudience) {
    setStatus("내용을 입력하고 수신 대상을 선택해주세요.", "is-error");
    inputTextEl.focus();
    return;
  }

  setStatus("");
  setLoading(true);
  copyBtn.disabled = true;

  try {
    const response = await fetch(`${API_BASE}/api/convert`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text,
        target_audience: targetAudience,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "변환 요청 처리 중 오류가 발생했습니다.");
    }

    outputTextEl.value = data.converted_text || "";
    copyBtn.disabled = !outputTextEl.value;
    setStatus("변환이 완료되었습니다.", "is-success");
  } catch (error) {
    setStatus(error.message || "변환 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.", "is-error");
  } finally {
    setLoading(false);
  }
}

async function copyResult() {
  const result = outputTextEl.value;
  if (!result) {
    return;
  }

  try {
    await navigator.clipboard.writeText(result);
    setStatus("클립보드에 복사되었습니다.", "is-success");
  } catch {
    outputTextEl.select();
    document.execCommand("copy");
    setStatus("클립보드에 복사되었습니다.", "is-success");
  }
}

convertBtn.addEventListener("click", convertTone);
copyBtn.addEventListener("click", copyResult);

inputTextEl.addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
    convertTone();
  }
});
