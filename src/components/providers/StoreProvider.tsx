"use client";

import { useEffect, useState } from "react";
import { Provider } from "react-redux";
import { createAppStore, type AppStore } from "@/store";
import { restoreSession } from "@/store/usersSlice";
import { getCurrentUser, isLaravelApiConfigured } from "@/lib/auth-api";

export default function StoreProvider({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [store, setStore] = useState<AppStore | null>(null);

  useEffect(() => {
    const appStore = createAppStore();
    void Promise.resolve()
      .then(() =>
        isLaravelApiConfigured() ? getCurrentUser() : Promise.resolve(null),
      )
      .then((user) => {
        appStore.dispatch(restoreSession(user));
      })
      .catch((error: unknown) => {
        console.error("Could not restore the Laravel session.", error);
        appStore.dispatch(restoreSession(null));
      })
      .finally(() => setStore(appStore));
  }, []);

  if (!store) {
    return <div className="auth-loading" aria-label="Loading workspace" />;
  }

  return <Provider store={store}>{children}</Provider>;
}
