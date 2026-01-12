"use client";

import { useState } from "react";
import type { TabType } from "../types/local-search.types";

export function useTabs(initialTab: TabType = "add") {
  const [activeTab, setActiveTab] = useState<TabType>(initialTab);

  return {
    activeTab,
    setActiveTab,
  };
}
