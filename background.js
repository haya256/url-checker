const ALARM_NAME = "workflow-check";
const DEFAULT_INTERVAL = 10;

async function ensureAlarm() {
    const { checkInterval } = await chrome.storage.sync.get("checkInterval");
    const interval = checkInterval ?? DEFAULT_INTERVAL;
    const alarm = await chrome.alarms.get(ALARM_NAME);
    if (!alarm || alarm.periodInMinutes !== interval) {
        await chrome.alarms.clear(ALARM_NAME);
        chrome.alarms.create(ALARM_NAME, {
            periodInMinutes: interval
        });
    }
}

chrome.runtime.onInstalled.addListener(ensureAlarm);
chrome.runtime.onStartup.addListener(ensureAlarm);

chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "sync" && changes.checkInterval) {
        ensureAlarm();
    }
});

chrome.alarms.onAlarm.addListener(async (alarm) => {
    if (alarm.name !== ALARM_NAME) return;
    try {
        const { watchUrl } = await chrome.storage.sync.get("watchUrl");
        if (!watchUrl) {
            console.log("watch URL not set");
            return;
        }
        const currentSnapshot = await fetchWorkFlowPage(watchUrl);
        const { lastSnapshot } = await chrome.storage.local.get("lastSnapshot");

        if (lastSnapshot && lastSnapshot !== currentSnapshot) {
            notifyChange();
        }

        await chrome.storage.local.set({
            lastSnapshot: currentSnapshot
        });
    } catch (e) {
        console.error("workflow check failed", e);
    }
});

async function fetchWorkFlowPage(url) {
    const res = await fetch(url, {
        credentials: "include",
        cache: "no-store"
    });
    if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
    }
    return await res.text();
}

function notifyChange() {
    chrome.notifications.create({
        type: "basic",
        iconUrl: "icons/icon.png",
        title: "更新通知",
        message: "変更ありました"
    });
}
