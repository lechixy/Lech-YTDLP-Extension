// Extension yüklendiğinde menü oluştur
chrome.runtime.onInstalled.addListener(() => {
    console.log("Extension yüklendi, menü oluşturuluyor...");
    chrome.contextMenus.create({
        id: "sendToLech",
        title: "Download with Lech YT-DLP",
        contexts: ["all"]
    });
});

// Menü tıklanınca
chrome.contextMenus.onClicked.addListener(async (info) => {
    if (info.menuItemId === "sendToLech") {
        const url = info.pageUrl;

        if (!url) {
            console.error("URL alınamadı");
            return;
        }

        try {
            // Ping at
            await fetch("http://localhost:4789/ping");
        } catch {
            // App kapalı → açmayı dene
            chrome.tabs.create({
                url: "lechytdlp://open"
            });

            // 1 saniye bekle
            await new Promise(r => setTimeout(r, 1000));
        }

        try {
            await fetch("http://localhost:4789/download", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "X-Extension-Version": chrome.runtime.getManifest().version,
                    "X-Extension-Browser": navigator.userAgent.includes("Firefox") ? "Firefox" : "Chrome"
                },
                body: JSON.stringify({ url })
            });

            console.log("Gönderildi");
        } catch (err) {
            console.error("Bağlanılamadı", err);
            chrome.notifications.create({
                title: "Lech YT-DLP",
                message: "Lech YT-DLP uygulamasına bağlanılamadı. Lütfen uygulamanın açık olduğundan emin olun.",
                iconUrl: "images/icon-128.png",
                type: "basic"
            })
        }
    }
});
