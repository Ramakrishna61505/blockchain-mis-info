// FactVerify Background Service Worker (Manifest V3)

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "factverify-check",
    title: "Verify with FactVerify Web3",
    contexts: ["selection"]
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "factverify-check" && info.selectionText) {
    chrome.tabs.sendMessage(tab.id, {
      action: "FACTVERIFY_ANALYZE",
      text: info.selectionText.trim()
    });
  }
});
