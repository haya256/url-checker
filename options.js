const DEFAULT_INTERVAL = 10;

document.addEventListener("DOMContentLoaded", async () => {
    const { watchUrl, checkInterval } = await chrome.storage.sync.get(["watchUrl", "checkInterval"]);
    if (watchUrl) {
        document.getElementById("watchUrl").value = watchUrl;
    }
    document.getElementById("checkInterval").value = checkInterval ?? DEFAULT_INTERVAL;
});

document.getElementById("save").addEventListener("click", async () => {
    const url = document.getElementById("watchUrl").value.trim();
    const interval = parseInt(document.getElementById("checkInterval").value, 10);
    await chrome.storage.sync.set({
        watchUrl: url,
        checkInterval: interval >= 1 ? interval : DEFAULT_INTERVAL
    });
    const status = document.getElementById("status");
    status.textContent = "保存しました";
    setTimeout(() => { status.textContent = ""; }, 2000);
});
