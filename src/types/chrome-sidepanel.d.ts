declare namespace chrome {
  namespace runtime {
    const lastError: { message?: string } | undefined;
  }

  namespace tabs {
    interface Tab {
      url?: string;
    }

    interface TabChangeInfo {
      status?: string;
      url?: string;
    }

    interface QueryInfo {
      active?: boolean;
      currentWindow?: boolean;
    }

    const onUpdated: {
      addListener(
        callback: (tabId: number, changeInfo: TabChangeInfo, tab: Tab) => void
      ): void;
    };

    function query(queryInfo: QueryInfo, callback: (result: Tab[]) => void): void;
  }

  interface SidePanel {
    setPanelBehavior(
      options: { openPanelOnActionClick: boolean },
      callback?: () => void
    ): void;
    setOptions(
      options: { tabId: number; path?: string; enabled?: boolean },
      callback?: () => void
    ): void;
  }

  const sidePanel: SidePanel;
}

declare const chrome: {
  runtime: typeof chrome.runtime;
  tabs: typeof chrome.tabs;
  sidePanel: chrome.SidePanel;
};
