"use client";

import { useSyncExternalStore } from "react";

import { DEFAULT_PREFERENCES, getPreferences, subscribePreferences } from "./preferences";

export const usePreferences = () =>
  useSyncExternalStore(subscribePreferences, getPreferences, () => DEFAULT_PREFERENCES);
