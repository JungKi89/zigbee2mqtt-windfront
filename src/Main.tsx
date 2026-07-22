import NiceModal from "@ebay/nice-modal-react";
import React, { lazy, Suspense, useEffect } from "react";
import { I18nextProvider } from "react-i18next";
import { HashRouter, Route, Routes } from "react-router";
import { useShallow } from "zustand/react/shallow";
import ScrollToTop from "./components/ScrollToTop.js";
import Toasts from "./components/Toasts.js";
import { ErrorBoundary } from "./ErrorBoundary.js";
import i18n from "./i18n/index.js";
import AppLayout from "./layout/AppLayout.js";
import { LoginPage } from "./pages/LoginPage.js";
import { useAppStore } from "./store.js";
import { startWebSocketManager } from "./websocket/WebSocketManager.js";

// 기능 제한 커스텀: 디바이스 목록/상세 페이지만 로드 (나머지 페이지는 라우트에서 제외)
const DevicesPage = lazy(async () => await import("./pages/DevicesPage.js"));
const DevicePage = lazy(async () => await import("./pages/DevicePage.js"));

function App() {
    const authRequired = useAppStore(useShallow((s) => s.authRequired.some((v) => v === true)));

    useEffect(() => {
        // do the initial startup, will determine if LoginPage needs to be shown or not
        startWebSocketManager();
    }, []);

    if (authRequired) {
        return <LoginPage />;
    }

    return (
        <HashRouter>
            <ScrollToTop />
            <AppLayout>
                <Suspense
                    fallback={
                        <div className="flex flex-row justify-center items-center gap-2">
                            <span className="loading loading-infinity loading-xl" />
                        </div>
                    }
                >
                    <Routes>
                        <Route path="/devices" element={<DevicesPage />} />
                        <Route path="/device/:sourceIdx/:deviceId/:tab?" element={<DevicePage />} />
                        {/* 기능 제한 커스텀: 루트/미매칭 경로는 모두 디바이스 목록으로 */}
                        <Route path="/" element={<DevicesPage />} />
                        <Route path="*" element={<DevicesPage />} />
                    </Routes>
                </Suspense>
            </AppLayout>
            <Toasts />
        </HashRouter>
    );
}

export function Main() {
    return (
        <React.StrictMode>
            <ErrorBoundary>
                <NiceModal.Provider>
                    <I18nextProvider i18n={i18n}>
                        <App />
                    </I18nextProvider>
                </NiceModal.Provider>
            </ErrorBoundary>
        </React.StrictMode>
    );
}
