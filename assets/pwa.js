(() => {
    'use strict';
    let registration = null;
    let installPrompt = null;
    let offlineReady = false;
    let registrationFailed = false;
    let applyingUpdate = false;
    let lastUpdateCheck = 0;
    const standalone = window.matchMedia('(display-mode: standalone)');
    const installed = () => standalone.matches || navigator.standalone === true;
    const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) ||
        (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const find = id => document.getElementById(id);

    function renderStatus() {
        const status = find('pwa-status');
        const installButton = find('pwa-install');
        const offline = !navigator.onLine;
        find('pwa-offline-status').hidden = !offline;
        if (!window.isSecureContext) status.textContent = 'HTTPS로 접속하면 앱 설치와 오프라인 사용을 지원합니다.';
        else if (!('serviceWorker' in navigator)) status.textContent = '이 브라우저에서는 오프라인 사용을 지원하지 않습니다.';
        else if (registrationFailed) status.textContent = '오프라인 준비에 실패했습니다. 연결을 확인한 뒤 다시 열어주세요.';
        else if (registration?.waiting) status.textContent = '새 버전이 준비되었습니다. 편한 때 업데이트해주세요.';
        else if (offlineReady) status.textContent = offline ? '오프라인 · 저장된 일정과 정보를 사용할 수 있어요.' : '오프라인 사용 준비 완료 · 최신 정보는 인터넷 연결이 필요해요.';
        else status.textContent = '오프라인 사용을 준비하고 있어요…';
        installButton.textContent = installed() ? '설치된 앱으로 사용 중' : installPrompt ? '앱 설치' : '홈 화면에 추가';
        installButton.disabled = installed();
        find('pwa-update-notice').hidden = !registration?.waiting;
        find('pwa-check-update').disabled = !registration || !navigator.onLine;
    }

    function explainInstall() {
        const message = isIOS()
            ? 'Safari에서 이 페이지를 열고 공유 버튼을 누른 다음, “홈 화면에 추가”를 선택해주세요.'
            : '브라우저 메뉴에서 “앱 설치” 또는 “홈 화면에 추가”를 선택해주세요. 설치 메뉴가 보이지 않으면 Chrome이나 Edge에서 다시 열어주세요.';
        showCustomModal({ title: '앱 설치 안내', message });
    }

    async function install() {
        if (!installPrompt) { explainInstall(); return; }
        const prompt = installPrompt;
        installPrompt = null;
        try { await prompt.prompt(); await prompt.userChoice; }
        catch (error) { console.warn('앱 설치 창을 열지 못했습니다.', error); explainInstall(); }
        finally { renderStatus(); }
    }

    function watchRegistration(value) {
        registration = value;
        value.addEventListener('updatefound', () => {
            const worker = value.installing;
            worker?.addEventListener('statechange', () => {
                if (worker.state === 'installed') renderStatus();
            });
        });
        renderStatus();
    }

    async function checkUpdate(announce = false) {
        if (!registration || !navigator.onLine) return;
        if (!announce && Date.now() - lastUpdateCheck < 60000) return;
        lastUpdateCheck = Date.now();
        try {
            await registration.update();
            if (announce) showCustomModal({ title: '업데이트 확인', message: registration.waiting
                ? '새 버전이 준비되었습니다. 아래의 “업데이트” 버튼을 눌러 적용해주세요.'
                : registration.installing ? '새 버전을 다운로드하고 있어요. 준비되면 알려드릴게요.'
                    : '현재 최신 버전을 사용하고 있어요.' });
        } catch (error) {
            if (announce) showCustomModal({ message: '업데이트를 확인하지 못했습니다. 인터넷 연결을 확인해주세요.' });
        }
        renderStatus();
    }

    async function start() {
        find('pwa-install').addEventListener('click', install);
        find('pwa-check-update').addEventListener('click', () => checkUpdate(true));
        find('pwa-apply-update').addEventListener('click', () => {
            if (!registration?.waiting) return;
            applyingUpdate = true;
            find('pwa-apply-update').disabled = true;
            registration.waiting.postMessage({ type: 'SKIP_WAITING' });
        });
        renderStatus();
        if (!('serviceWorker' in navigator) || !window.isSecureContext) return;
        navigator.serviceWorker.addEventListener('controllerchange', () => {
            if (applyingUpdate) location.reload();
        });
        try {
            watchRegistration(await navigator.serviceWorker.register('./service-worker.js', { updateViaCache: 'none' }));
            await navigator.serviceWorker.ready;
            offlineReady = true;
            renderStatus();
        } catch (error) {
            registrationFailed = true;
            renderStatus();
            console.warn('PWA를 준비하지 못했습니다.', error);
        }
    }

    window.addEventListener('beforeinstallprompt', event => {
        event.preventDefault();
        installPrompt = event;
        renderStatus();
    });
    window.addEventListener('appinstalled', () => { installPrompt = null; renderStatus(); });
    standalone.addEventListener('change', renderStatus);
    window.addEventListener('online', () => { renderStatus(); checkUpdate(); });
    window.addEventListener('offline', renderStatus);
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') checkUpdate();
    });
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
    else start();
})();
