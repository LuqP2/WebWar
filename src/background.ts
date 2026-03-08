// src/background.ts

const reportSidePanelError = (action: string) => {
  const err = chrome.runtime.lastError;
  if (err) {
    console.error(`${action}: ${err.message}`);
  }
};

// Allows users to open the side panel by clicking the action toolbar icon
chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }, () => {
  reportSidePanelError('setPanelBehavior');
});

chrome.tabs.onUpdated.addListener((tabId: number, _info: chrome.tabs.TabChangeInfo, tab: chrome.tabs.Tab) => {
  if (!tab.url) return;

  // Enable the side panel on any URL
  chrome.sidePanel.setOptions({
    tabId,
    path: 'index.html',
    enabled: true
  }, () => {
    reportSidePanelError('setOptions');
  });
});
