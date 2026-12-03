import { getGlassEngine, stepSpring, SPRINGS, GLOW, GLOW_SMALL, LIGHT, type GlassView, type GlassLens } from './vendor/engine';
import { drawDom, drawAround } from './vendor/dom-snapshot';

// Keep the dashboard's native buttons and drag handlers. Only its material is rendered here.
const BUTTONS = 'button.action-button:not(.date-stepper-arrow):not(.date-stepper-today),button.home-edit-tool,button#home-edit-toggle,#setup-form button';
const SURFACES = '.bottom-nav,.theme-picker,#nav-indicator,.theme-picker-indicator';
const SELECTOR = `${BUTTONS},${SURFACES}`;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const highContrast = matchMedia('(prefers-contrast: more)');
// Keep a press in the same material family instead of washing dark controls white.
GLOW.amount = .28;
GLOW_SMALL.amount = .28;
LIGHT.strength = .08;
LIGHT.strengthDark = .035;

function start() {
    const views = new Map<HTMLElement, { view: GlassView; active: () => boolean; release: () => void; dispose: () => void }>();
    const engine = reducedMotion.matches || highContrast.matches ? null : getGlassEngine();
    let scheduled = false;
    let measurePending = false;
    let sceneVersion = 0;

    const invalidate = (measure = false) => {
        sceneVersion++;
        measurePending ||= measure;
        if (document.hidden) return;
        if (!engine || scheduled) return;
        scheduled = true;
        requestAnimationFrame(() => {
            scheduled = false;
            const needsMeasure = measurePending;
            measurePending = false;
            for (const { view, active } of views.values()) {
                if (view.visible && active()) { if (needsMeasure) view.dirty = true; view.repaint = true; }
            }
            engine.wake();
        });
    };

    const visibility = new IntersectionObserver(entries => {
        for (const entry of entries) {
            const item = views.get(entry.target as HTMLElement);
            if (item) { item.view.visible = entry.isIntersecting; item.view.dirty = true; if (!entry.isIntersecting) item.release(); }
        }
        engine?.wake();
    }, { rootMargin: '32px' });

    const resize = new ResizeObserver(entries => {
        for (const entry of entries) {
            const item = views.get(entry.target as HTMLElement);
            if (item) item.view.dirty = true;
        }
        engine?.wake();
    });

    function attach(host: HTMLElement) {
        if (views.has(host) || host.matches('.nav-item,.theme-choice') || host.closest('#school-search-results')) return;
        const button = host.matches('button');
        const lens = host.matches('#nav-indicator,.theme-picker-indicator');
        const navigationLens = host.id === 'nav-indicator';
        const persistentGlass = host.matches('#home-edit-toggle,#timetable-action-edit');
        host.classList.add('glass-control');
        if (button) host.classList.add('glass-button');
        // Navigation and slider tracks stay CSS; only a moving thumb refracts.
        if (host.matches('.bottom-nav,.theme-picker')) return;
        host.classList.add('glass-refractive');
        if (!engine) return;
        // Modal buttons may be cloned by the dashboard; their old canvas has no live view.
        host.querySelectorAll(':scope > .glass-canvas').forEach(canvas => canvas.remove());
        if (button && !host.querySelector(':scope > .glass-content')) {
            const content = document.createElement('span');
            content.className = 'glass-content';
            content.append(...host.childNodes);
            host.append(content);
        }
        delete host.dataset.glassReady;
        delete host.dataset.glassTint;
        const canvas = document.createElement('canvas');
        canvas.className = 'glass-canvas';
        canvas.setAttribute('aria-hidden', 'true');
        canvas.dataset.glassSkip = '';
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        host.prepend(canvas);
        let width = 0, height = 0, radius = 0;
        let color: [number, number, number] = [.15, .18, .24];
        let surface: [number, number, number] = [0, 0, 0];
        let opacity = .12;
        let light = false;
        let paintedAt = -Infinity;
        let paintedBox = '';
        let paintedVersion = -1;
        const press = { x: 0, v: 0 };
        let held = false;
        let motionUntil = 0;
        let rendering = false;
        let fadingUntil = 0;
        let fadeTimer = 0;
        let stopMotion: (() => void) | undefined;
        const backdropCanvas = document.createElement('canvas');
        // Capture buffers are read back into WebGL, so keep their small raster work off the compositor GPU.
        const backdropContext = backdropCanvas.getContext('2d', { willReadFrequently: true });
        let backdropBox: { left: number; top: number; right: number; bottom: number } | null = null;
        let backdropAt = -Infinity, backdropVersion = -1, backdropScene = '';
        const releaseBackdrop = () => { backdropCanvas.width = 0; backdropCanvas.height = 0; backdropBox = null; };
        const maskedGlyphs = new Map<HTMLElement, string>();
        const glyphMaskKeys = new WeakMap<HTMLElement, string>();
        const padding = 16;
        const glyphs = () => lens
            ? [...host.parentElement!.querySelectorAll<HTMLElement>(navigationLens ? '.nav-item' : '.theme-choice')]
            : [...host.querySelectorAll<HTMLElement>(':scope > .glass-content')];
        const clearGlyphMasks = () => {
            for (const [element, original] of maskedGlyphs) {
                element.style.maskImage = original;
                element.style.removeProperty('mask-size');
                delete element.dataset.glassRefracted;
            }
            maskedGlyphs.clear();
        };
        const maskGlyphs = (box: DOMRect, grow: number) => {
            const alpha = Math.max(0, Math.min(1, parseFloat(getComputedStyle(canvas).opacity) || 0));
            if (alpha < .001) { clearGlyphMasks(); return; }
            const sy = height ? box.height / height : 1;
            const top = box.top - grow * sy;
            const lensHeight = box.height + 2 * grow * sy;
            const measured = glyphs().map(element => ({ element, rect: element.getBoundingClientRect() }));
            for (const { element, rect } of measured) {
                if (rect.width < 1 || rect.height < 1) continue;
                const key = [rect.width,rect.height,box.left-rect.left,top-rect.top,box.width,lensHeight,alpha].map(value => value.toFixed(3)).join(':');
                if (maskedGlyphs.has(element) && glyphMaskKeys.get(element) === key) continue;
                if (!maskedGlyphs.has(element)) maskedGlyphs.set(element, element.style.maskImage);
                glyphMaskKeys.set(element, key);
                // DOM snapshots intentionally ignore CSS masks, so the original glyphs are
                // available to the shader while only their unrefracted copies are cut out.
                const image = `<svg xmlns="http://www.w3.org/2000/svg" width="${rect.width}" height="${rect.height}"><mask id="cut" mask-type="luminance"><rect width="100%" height="100%" fill="white"/><rect x="${box.left-rect.left}" y="${top-rect.top}" width="${box.width}" height="${lensHeight}" rx="${Math.min(box.width/2,lensHeight/2)}" fill="black" opacity="${alpha.toFixed(3)}"/></mask><rect width="100%" height="100%" fill="white" mask="url(#cut)"/></svg>`;
                element.style.maskImage = `url("data:image/svg+xml,${encodeURIComponent(image)}")`;
                element.style.maskSize = '100% 100%';
                element.dataset.glassRefracted = 'true';
            }
        };
        const dirty = () => { paintedAt = backdropAt = -Infinity; view.dirty = true; view.repaint = true; engine.wake(); };
        const skip = (element: Element) => element === host || element.hasAttribute('data-glass-skip') ||
            element.matches('.glass-canvas') || (lens && element.matches('.nav-item,.theme-choice,#nav-indicator,.theme-picker-indicator')) ||
            (!!view.near?.includes(element));
        const view: GlassView = {
            canvas, ctx, dirty: true, visible: false,
            button, pull: button && !host.matches('.date-stepper-arrow'),
            step(dt, reduced) {
                if (reduced || highContrast.matches) {
                    clearGlyphMasks();
                    delete host.dataset.glassReady;
                    canvas.hidden = true;
                    return false;
                }
                const target = navigationLens
                    ? (host.classList.contains('dragging') ? 1 : 0)
                    : held || view.held ? 1 : 0;
                const moving = stepSpring(press, target, SPRINGS.press, dt);
                // Readable CSS at rest. Actual refraction appears only for a press, slide or transition.
                const now = performance.now();
                const show = persistentGlass || target === 1 || moving || now < motionUntil;
                canvas.hidden = false;
                if (show && !rendering) {
                    clearTimeout(fadeTimer);
                    view.dirty = true;
                    paintedAt = -Infinity;
                } else if (!show && rendering) {
                    // Keep the last texture for the CSS crossfade; clearing it now would flash.
                    fadingUntil = now + 200;
                    delete host.dataset.glassReady;
                    fadeTimer = window.setTimeout(dirty, 210);
                    let fadeElapsed = 0;
                    engine.drive(dt => { fadeElapsed += dt; view.repaint = true; return fadeElapsed < .22; });
                }
                rendering = show;
                return moving;
            },
            lens(refresh): GlassLens | null {
                if (!host.isConnected || canvas.hidden || (!rendering && performance.now() >= fadingUntil)) {
                    clearGlyphMasks();
                    return null;
                }
                if (refresh) {
                    width = host.offsetWidth;
                    height = host.offsetHeight;
                    if (width < 2 || height < 2) return null;
                    const style = getComputedStyle(host);
                    radius = Math.min(parseFloat(style.borderTopLeftRadius) || height / 2, height / 2, width / 2);
                    light = document.documentElement.dataset.theme === 'light';
                    // Read the non-animated theme token, never a transparent crossfade frame.
                    const material = style.getPropertyValue('--glass-material').trim() || style.backgroundColor;
                    const tint = engine.resolveColor(material);
                    color = tint.slice(0, 3) as typeof color;
                    opacity = Math.min(.9, Math.max(lens ? .12 : .08, tint[3]));
                    surface = light ? [.929, .945, .969] : [.025, .035, .055];
                }
                if (width < 2 || height < 2) return null;
                const box = host.getBoundingClientRect();
                const pad = padding;
                const active = Math.max(0, Math.min(1.15, press.x));
                const grow = lens ? active * 2.5 : 0;
                maskGlyphs(box, grow);
                return {
                    left: -pad - host.clientLeft, top: -pad - host.clientTop,
                    width: width + pad * 2, height: height + pad * 2,
                    unit: height / 120, cx: pad + width / 2, cy: pad + height / 2,
                    hx: width / 2, hy: height / 2 + grow, radius: radius + grow, bodyX: 0,
                    bevel: 42 + active * 10, shadow: .045, shadowSoftness: 24,
                    shadowOffset: 10, strength: 1, color, surface, edgeClear: .2,
                    borderAlpha: 0, borderWidth: 0, cursorLight: true, pointerLight: true,
                    screenX: box.left + box.width / 2, screenY: box.top + box.height / 2,
                    tune: { rim: 0, rimWidth: 0, fresnel: .4, saturation: 1.1, mirror: .3 },
                    reflection: {
                        height, live: false,
                        paint(around, reach) {
                            const rect = host.getBoundingClientRect();
                            drawAround(around, document.body, {
                                left: rect.left - pad, top: rect.top - pad,
                                width: width + pad * 2, height: height + pad * 2
                            }, reach, { skip, onStale: dirty });
                        }
                    },
                    refraction: {
                        refractFront: true,
                        refract: lens ? 37 : 30, magnify: .03, dispersion: .08,
                        blurCenter: .2, blurEdge: .5, frost: opacity,
                        blur: lens ? 3 : 5, blurMix: 1,
                        paint(back, front) {
                            const rect = host.getBoundingClientRect();
                            const key = `${Math.round(rect.left)}:${Math.round(rect.top)}:${width}:${height}:${light}`;
                            const now = performance.now();
                            if (key === paintedBox && paintedVersion === sceneVersion && now - paintedAt < 90) return false;
                            paintedBox = key;
                            paintedAt = now;
                            paintedVersion = sceneVersion;
                            const origin = { left: rect.left - pad, top: rect.top - pad };
                            const region = { left: origin.left, top: origin.top, right: rect.right + pad, bottom: rect.bottom + pad };
                            const scene = ['main-app','tab-home','tab-timetable','tab-calendar','tab-account'].map(id => document.getElementById(id)?.classList.contains('hidden') ? '0' : '1').join('') + light;
                            const dpr = Math.min(devicePixelRatio || 1, 2);
                            const fits = backdropBox && region.left >= backdropBox.left && region.top >= backdropBox.top && region.right <= backdropBox.right && region.bottom <= backdropBox.bottom;
                            // Keep a little room around the track. A moving lens crops the same
                            // picture instead of walking the entire dashboard on every frame.
                            if (backdropContext && (!fits || backdropVersion !== sceneVersion || backdropScene !== scene || now - backdropAt >= 90)) {
                                const track = lens ? host.parentElement!.getBoundingClientRect() : rect;
                                backdropBox = {
                                    left: Math.floor(Math.min(track.left,region.left) - 24), top: Math.floor(Math.min(track.top,region.top) - 24),
                                    right: Math.ceil(Math.max(track.right,region.right) + 24), bottom: Math.ceil(Math.max(track.bottom,region.bottom) + 24)
                                };
                                const rasterWidth = Math.ceil((backdropBox.right - backdropBox.left) * dpr);
                                const rasterHeight = Math.ceil((backdropBox.bottom - backdropBox.top) * dpr);
                                if (backdropCanvas.width !== rasterWidth || backdropCanvas.height !== rasterHeight) {
                                    backdropCanvas.width = rasterWidth; backdropCanvas.height = rasterHeight;
                                }
                                backdropContext.setTransform(1,0,0,1,0,0);
                                backdropContext.clearRect(0,0,backdropCanvas.width,backdropCanvas.height);
                                backdropContext.setTransform(dpr,0,0,dpr,0,0);
                                backdropContext.fillStyle = light ? '#edf1f7' : '#06090e';
                                backdropContext.fillRect(0,0,backdropCanvas.width/dpr,backdropCanvas.height/dpr);
                                drawDom(backdropContext, document.body, { origin: backdropBox, region: backdropBox, skip, onStale: dirty, cacheKey: light ? 'light' : 'dark' });
                                backdropAt = now; backdropVersion = sceneVersion; backdropScene = scene;
                            }
                            if (backdropBox && backdropCanvas.width) back.drawImage(backdropCanvas,
                                (origin.left-backdropBox.left)*dpr,(origin.top-backdropBox.top)*dpr,(width+pad*2)*dpr,(height+pad*2)*dpr,
                                0,0,width+pad*2,height+pad*2);
                            for (const glyph of glyphs()) drawDom(front, glyph, {
                                origin, region, onStale: dirty, cacheKey: light ? 'light' : 'dark',
                                skip: element => element.matches('.glass-canvas') || element.hasAttribute('data-glass-skip')
                            });
                        }
                    }
                };
            },
            drawn() { if (rendering && !canvas.hidden) host.dataset.glassReady = 'true'; },
            lost() { clearGlyphMasks(); delete host.dataset.glassReady; canvas.hidden = true; }
        };

        const pressArea = lens ? host.parentElement! : host;
        const onDown = () => { held = true; pressArea.dataset.glassHeld = ''; engine.wake(); };
        const onUp = () => {
            if (!held) return;
            held = false;
            delete pressArea.dataset.glassHeld;
            engine.wake();
        };
        // Follow CSS indicator movement for its finite transition, then let the renderer sleep.
        const onTransition = (event: TransitionEvent) => {
            // Toolbar reveal animations only move their existing CSS surfaces. A button
            // refracts on press; a lens additionally refracts while its selection moves.
            if (!lens) return;
            if (event.target !== host || !['left', 'width', 'transform', 'opacity'].includes(event.propertyName)) return;
            motionUntil = performance.now() + 550;
            let elapsed = 0;
            stopMotion?.();
            stopMotion = engine.drive(dt => { elapsed += dt; view.dirty = true; return elapsed < .55; });
        };
        const attributes = new MutationObserver(() => { view.dirty = true; view.repaint = true; engine.wake(); });
        attributes.observe(host, { attributes: true, attributeFilter: ['class', 'style', 'aria-pressed'] });
        pressArea.addEventListener('pointerdown', onDown, { passive: true });
        window.addEventListener('pointerup', onUp, { passive: true });
        window.addEventListener('pointercancel', onUp, { passive: true });
        host.addEventListener('transitionrun', onTransition);
        views.set(host, { view, active: () => rendering || persistentGlass, release: releaseBackdrop, dispose() {
            releaseBackdrop();
            stopMotion?.();
            clearTimeout(fadeTimer);
            clearGlyphMasks();
            engine.remove(view);
            attributes.disconnect();
            visibility.unobserve(host);
            resize.unobserve(host);
            pressArea.removeEventListener('pointerdown', onDown);
            window.removeEventListener('pointerup', onUp);
            window.removeEventListener('pointercancel', onUp);
            host.removeEventListener('transitionrun', onTransition);
            canvas.remove();
            delete host.dataset.glassReady;
        } });
        visibility.observe(host);
        resize.observe(host);
        engine.add(view);
    }

    const scan = (root: Element | Document) => {
        if (root instanceof HTMLElement && root.matches(SELECTOR)) attach(root);
        root.querySelectorAll<HTMLElement>(SELECTOR).forEach(attach);
    };
    scan(document);
    new MutationObserver(records => {
        let changed = false;
        for (const record of records) {
            if (!record.target.isConnected) continue;
            const replaced = record.target instanceof HTMLElement ? views.get(record.target) : undefined;
            if (replaced && !record.target.contains(replaced.view.canvas)) {
                replaced.dispose();
                views.delete(record.target as HTMLElement);
                attach(record.target as HTMLElement);
            }
            for (const node of record.addedNodes) {
                if (node instanceof Element && node.isConnected && !node.matches('.glass-canvas')) { scan(node); changed = true; }
            }
            if (record.removedNodes.length) changed = true;
        }
        for (const [host, item] of views) if (!host.isConnected) { item.dispose(); views.delete(host); }
        if (changed) invalidate();
    }).observe(document.body, { childList: true, subtree: true });
    new MutationObserver(() => {
        invalidate(true);
        // Inherited text/icon colors also transition. Follow that finite transition,
        // then sleep again, so always-on edit buttons cannot retain the old glyph color.
        let elapsed = 0;
        engine?.drive(dt => {
            elapsed += dt;
            for (const { view, active } of views.values()) if (view.visible && active()) { view.dirty = true; view.repaint = true; }
            return elapsed < .32;
        });
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    document.addEventListener('scroll', () => invalidate(), { passive: true, capture: true });
    document.addEventListener('click', () => invalidate());
    window.addEventListener('resize', () => invalidate(true), { passive: true });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) invalidate(true); });
    reducedMotion.addEventListener('change', () => invalidate(true));
    highContrast.addEventListener('change', () => invalidate(true));
    document.fonts?.ready.then(() => invalidate(true));
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
else start();
