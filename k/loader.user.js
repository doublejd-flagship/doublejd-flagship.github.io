// ==UserScript==
// @name         SewonPOS 화면 보정 (글꼴·한국어 품명·바코드 변환)
// @name:ko      Sewon POS for DBJD CH
// @name:en      Sewon POS for DBJD CH
// @namespace    http://tampermonkey.net/
// @version      1.2
// @description  [코어] Sewon POS for DBJD CH — 비공개 GitHub 저장소에서 최신 '플래그십 어시스턴트'·'SewonPOS 화면보정'을 받아 실행합니다. (예전 화면보정 자리에 덮어써서 탬퍼몽키 저장소(품명·백업)를 그대로 이어 씀)
// @match        *://*/*
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_deleteValue
// @grant        GM_addValueChangeListener
// @grant        GM_registerMenuCommand
// @grant        GM_xmlhttpRequest
// @grant        GM_cookie
// @grant        GM_setClipboard
// @grant        GM_openInTab
// @grant        GM_notification
// @grant        GM_listValues
// @grant        GM_download
// @grant        unsafeWindow
// @connect      api.github.com
// @connect      api.commerce.naver.com
// @connect      sslip.io
// @connect      image.msscdn.net
// @connect      msscdn.net
// @run-at       document-start
// @updateURL    https://dbjd.ch/k/loader.user.js
// @downloadURL  https://dbjd.ch/k/loader.user.js
// ==/UserScript==

// =====================================================================
// SewonPOS 코어 (loader) — 예전 이름 '껍데기'. 1.0부터 버전은 1.0, 1.1 … (큰 변화 때만 2.0)
//  · 코어 버전은 각 화면의 window.__tmCore 로 알려 줌 — 어시스턴트·모바일이 버전 앞에 '코어 1.0'으로 표시
//    (1.0 전 껍데기는 이 값이 없음 → '코어 베타 · 업데이트 필요')
//  · 1.1~ 보이는 이름 'Sewon POS for DBJD CH'(@name:ko·@name:en). @name 자체는 그대로 둠 —
//    탬퍼몽키는 @name+@namespace로 같은 스크립트를 알아봐서, 바꾸면 설치 페이지에서 깔 때 새 스크립트로 따로 깔림(설정·품명·백업이 빈 채로 둘이 같이 돎)
//  · PC마다 이것 하나만 설치. 실제 코드는 비공개 GitHub 저장소의 두 파일:
//      assistant.js  = 플래그십 어시스턴트  → 전산 페이지 안에서 실행(<script>로 넣음, 예전 @grant none과 같음)
//      screenfix.js  = SewonPOS 화면보정    → 이 스크립트 안에서 실행(GM 저장소·메뉴를 그대로 넘김)
//  · 화면을 열 때마다 받아 둔 코드(GM 저장소)로 바로 실행 → 기다림 없음
//  · 맨 위 창에서 2분마다(그리고 처음 열 때) GitHub에 바뀐 게 있는지 확인(ETag — 안 바뀌면 거의 공짜)
//    바뀌었으면 받아 두고 오른쪽 아래 알림 [지금 적용] — 누르면 새로고침. 새로 여는 화면(프레임)은 바로 새 코드
//  · 설정(조직·저장소·토큰)은 탬퍼몽키 메뉴 '코어 설정' — 이 PC의 탬퍼몽키 저장소에만 저장
//  · 261214.1~ 속도
//    ① 전산(ubipos) 코드는 탬퍼몽키 저장소 대신 전산 사이트 localStorage('tmld_<id>')에 둠
//       (탬퍼몽키는 화면·칸이 열릴 때마다 저장소 전체(코드 포함 약 3MB)를 그 칸에 넘겨 줘서 칸이 많을수록 무거웠음)
//       탬퍼몽키 저장소엔 버전 표시만 { ver, etag, at, ls:1 }. localStorage에 못 넣으면 예전처럼 탬퍼몽키 저장소
//    ② manifest 파일 조건: when 'phone' = 폰(또는 맨 위 주소에 tmstock)일 때만, skipName = 그 이름의 칸에서는 안 돌림(예: 어시스턴트는 HDN_IFRM)
//    받은 코드는 늘 GitHub에서 다시 받을 수 있는 사본이라 어디에 두든 데이터(품명·백업 등)와는 상관없음 — 데이터는 그대로 탬퍼몽키 저장소
// =====================================================================
(function () {
    'use strict';
    // 261204.2~ 어느 사이트에서 무엇을 실행할지는 저장소의 manifest.json이 정함(받아 두고 씀) → 사이트가 늘어도 껍데기를 다시 붙여넣지 않음
    //  머리말은 모든 사이트(*://*/*)지만, 목록에 없는 사이트면 여기서 바로 끝(아무것도 안 함·GitHub 확인도 안 함)
    //  manifest.json = { sites: [{ host, re(주소 이름 정규식), path?(경로 정규식) }], files: [{ id, path, name, mode:'page'|'sandbox', host }] }
    //  아래는 manifest를 아직 못 받았을 때 쓰는 기본값 (261204.1 껍데기와 같음)
    const DEF_SITES = [
        { host: 'ubipos', re: '(^|\\.)ubipos\\.com$', path: '^/iamj/' },
        { host: 'ecount', re: '(^|\\.)ecount\\.com$' },
        { host: 'haeyoon', re: '(^|\\.)haeyoon\\.co\\.kr$' },
        { host: 'musinsa', re: '(^|\\.)musinsa\\.com$' }          // 261211.1~ 무신사 이미지 저장
    ];
    const DEF_FILES = [
        { id: 'screenfix', path: 'screenfix.js', name: 'SewonPOS 화면보정', mode: 'sandbox', host: 'ubipos' },
        { id: 'assistant', path: 'assistant.js', name: '플래그십 어시스턴트', mode: 'page', host: 'ubipos' },
        { id: 'ecount', path: 'ecount.js', name: '이카운트 라벨 정보', mode: 'sandbox', host: 'ecount' },
        { id: 'haeyoon', path: 'haeyoon.js', name: '해윤물류 행낭 입력', mode: 'sandbox', host: 'haeyoon' },
        { id: 'musinsa', path: 'musinsa.js', name: '무신사 이미지 저장', mode: 'sandbox', host: 'musinsa' }
    ];
    const MAN_KEY = 'loader_manifest';                   // { sites, files, etag, at }
    const okMan = m => !!(m && Array.isArray(m.sites) && Array.isArray(m.files) && m.sites.every(x => x && x.host && x.re) &&
        m.files.every(f => f && f.id && f.path && f.name && f.host && (f.mode === 'page' || f.mode === 'sandbox')));
    const man0 = GM_getValue(MAN_KEY, null);
    const SITES = okMan(man0) ? man0.sites : DEF_SITES;
    let ALL_FILES = okMan(man0) ? man0.files : DEF_FILES;
    const reOk = (re, v) => { try { return new RegExp(re, 'i').test(v); } catch (e) { return false; } };
    const SITE = SITES.find(x => reOk(x.re, location.hostname) && (!x.path || reOk(x.path, location.pathname)));
    if (!SITE) return;                                   // 목록에 없는 사이트: 아무것도 안 함
    const HOST = SITE.host;
    const CORE = '1.2';                                  // 코어 버전 — @version과 같이 고칠 것
    try { (typeof unsafeWindow !== 'undefined' ? unsafeWindow : window).__tmCore = CORE; } catch (e) {}
    // 1.2~ 탬퍼몽키 5(MV3)는 이 코드를 페이지와 떨어진 곳에서 돌려 위 값이 페이지 스크립트(어시스턴트·모바일)에 안 보임
    //  → <html data-tm-core> (문서는 같이 봄) + page 파일 앞머리에 window.__tmCore를 넣어 줌
    let FILES = ALL_FILES.filter(f => f.host === HOST);
    const CFG_KEY = 'loader_cfg';                       // { owner, repo, branch, token }
    const codeKey = id => 'loader_code_' + id;          // { code, etag, ver, at }
    const CHECK_MS = 2 * 60 * 1000;
    const W = (typeof unsafeWindow !== 'undefined') ? unsafeWindow : window;
    const IS_TOP = (() => { try { return window.top === window; } catch (e) { return false; } })();
    const log = (...a) => console.info('[SewonPOS 코어]', ...a);

    const getCfg = () => { const c = GM_getValue(CFG_KEY, null); return c && c.owner && c.repo && c.token ? Object.assign({ branch: 'main' }, c) : null; };
    const verOf = code => ((code || '').match(/@version\s+([^\s]+)/) || [])[1] || '?';

    // ---------- 261214.1~ 코드 보관: 전산 화면은 localStorage ----------
    const USE_LS = HOST === 'ubipos';
    const lsKey = id => 'tmld_' + id;
    const lsOk = f => USE_LS && f.host === HOST;
    function readCode(f) {
        const g = GM_getValue(codeKey(f.id), null);
        if (lsOk(f)) { try { const c = localStorage.getItem(lsKey(f.id)); if (c) return Object.assign({ etag: '', ver: '', at: 0 }, g || {}, { code: c, ver: (g && g.ver) || verOf(c) }); } catch (e) {} }
        return g && g.code ? g : null;
    }
    function metaOf(f) { const g = GM_getValue(codeKey(f.id), null); return g ? { ver: g.ver || verOf(g.code), at: g.at, etag: g.etag } : null; }
    function saveCode(f, v) {      // v = { code, etag, ver, at }
        if (lsOk(f)) {
            try {
                localStorage.setItem(lsKey(f.id), v.code);      // 코드 글자 그대로(칸마다 JSON 풀기 안 하게), 버전·etag는 탬퍼몽키 저장소
                GM_setValue(codeKey(f.id), { etag: v.etag, ver: v.ver, at: v.at, ls: 1 });
                return;
            } catch (e) { log('localStorage에 못 넣음(' + (e && e.name) + ') → 탬퍼몽키 저장소에', f.path); }
        }
        GM_setValue(codeKey(f.id), v);
    }
    // 실행 조건
    const PHONE = (() => {
        const mq = q => { try { return window.matchMedia(q).matches; } catch (e) { return false; } };
        let dev = ''; try { dev = localStorage.getItem('tmstock_device') || ''; } catch (e) {}
        const ph = dev === 'phone' || (dev !== 'pc' && (/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (mq('(pointer: coarse)') && !mq('(any-pointer: fine)'))));
        const ask = (() => { try { return /tmstock/i.test(window.top.location.search + window.top.location.hash); } catch (e) { return false; } })();
        return ph || ask;
    })();
    function fileOk(f) {
        if (f.when === 'phone' && !PHONE) return false;
        if (f.skipName && reOk(f.skipName, window.name || '')) return false;
        return true;
    }

    // ---------- 실행 ----------
    function runFile(f, code) {
        if (!code) return;
        try {
            if (f.mode === 'page') {
                // 전산 페이지 안에서 (전산 함수 goSave·SetData 등을 바로 부르는 코드)
                const s = document.createElement('script');
                s.textContent = 'window.__tmCore=' + JSON.stringify(CORE) + ';' + code + '\n//# sourceURL=tm-' + f.id + '.js';
                (document.head || document.documentElement).appendChild(s);
                s.remove();
            } else {
                // 이 스크립트 안에서 (GM 저장소를 쓰는 코드) — 예전 화면보정과 같은 GM 저장소
                // 261205.1~ 7번째 인자 GMX = 탬퍼몽키 기능 묶음(쿠키·클립보드 등). 권한을 미리 넉넉히 받아 두어 앞으로 껍데기를 다시 붙여넣지 않게
                const GMX = {
                    cookie: typeof GM_cookie !== 'undefined' ? GM_cookie : null,
                    setClipboard: typeof GM_setClipboard !== 'undefined' ? GM_setClipboard : null,
                    openInTab: typeof GM_openInTab !== 'undefined' ? GM_openInTab : null,
                    notification: typeof GM_notification !== 'undefined' ? GM_notification : null,
                    listValues: typeof GM_listValues !== 'undefined' ? GM_listValues : null,
                    deleteValue: typeof GM_deleteValue !== 'undefined' ? GM_deleteValue : null,
                    download: typeof GM_download !== 'undefined' ? GM_download : null,
                    xhr: typeof GM_xmlhttpRequest !== 'undefined' ? GM_xmlhttpRequest : null
                };
                new Function('GM_getValue', 'GM_setValue', 'GM_addValueChangeListener', 'GM_registerMenuCommand', 'unsafeWindow', 'GMX',
                    code + '\n//# sourceURL=tm-' + f.id + '.js')(GM_getValue, GM_setValue, GM_addValueChangeListener, GM_registerMenuCommand, W, GMX);
            }
        } catch (e) { console.error('[SewonPOS 코어] ' + f.name + ' 실행 오류', e); }
    }
    const cached = {};
    FILES.forEach(f => {
        // 261214.1~ 옮기기: 예전처럼 탬퍼몽키 저장소에 코드가 있으면(맨 위 창에서 한 번) localStorage로 옮기고 저장소엔 버전 표시만
        if (IS_TOP && lsOk(f)) {
            const g = GM_getValue(codeKey(f.id), null);
            if (g && g.code) {
                let inLs = false; try { inLs = !!localStorage.getItem(lsKey(f.id)); } catch (e) {}
                if (!inLs) saveCode(f, { code: g.code, etag: g.etag, ver: g.ver || verOf(g.code), at: g.at || Date.now() });
                else GM_setValue(codeKey(f.id), { etag: g.etag, ver: g.ver || verOf(g.code), at: g.at, ls: 1 });
            }
        }
        cached[f.id] = readCode(f);
    });
    // 아주 이른 순간엔 <html> 요소가 아직 없을 수 있어 생기면 바로 실행
    function whenRoot(fn) {
        if (document.documentElement) return fn();
        const mo = new MutationObserver(() => { if (document.documentElement) { mo.disconnect(); fn(); } });
        mo.observe(document, { childList: true });
    }
    whenRoot(() => { try { document.documentElement.setAttribute('data-tm-core', CORE); } catch (e) {} });
    whenRoot(() => FILES.forEach(f => { const c = cached[f.id]; if (c && c.code && fileOk(f)) runFile(f, c.code); }));

    // ---------- GitHub에서 받기 ----------
    function fetchFile(cfg, f, etag) {
        return new Promise((resolve, reject) => {
            GM_xmlhttpRequest({
                method: 'GET',
                url: `https://api.github.com/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.repo)}/contents/${f.path}?ref=${encodeURIComponent(cfg.branch)}`,
                headers: Object.assign({ Accept: 'application/vnd.github.raw+json', Authorization: 'Bearer ' + cfg.token, 'X-GitHub-Api-Version': '2022-11-28' },
                                       etag ? { 'If-None-Match': etag } : {}),
                timeout: 30000,
                onload: r => {
                    if (r.status === 304) return resolve(null);
                    if (r.status === 200) {
                        const m = /^etag:\s*(.+)$/im.exec(r.responseHeaders || '');
                        return resolve({ code: r.responseText, etag: m ? m[1].trim() : '' });
                    }
                    const why = r.status === 401 ? '토큰이 맞지 않거나 만료됨' : r.status === 403 ? '토큰 권한 부족(저장소 Contents 읽기) 또는 조직 승인 대기'
                              : r.status === 404 ? '저장소·파일 이름 확인 (또는 토큰이 이 저장소에 접근 못 함)' : 'HTTP ' + r.status;
                    reject(new Error(f.path + ': ' + why));
                },
                onerror: () => reject(new Error(f.path + ': 연결 실패')),
                ontimeout: () => reject(new Error(f.path + ': 응답 없음'))
            });
        });
    }
    let checking = false, lastErr = '', lastAt = 0;
    async function check(manual) {
        const cfg = getCfg();
        if (!cfg) { if (manual) setup(); return { changed: [] }; }
        if (checking) return { changed: [] };
        checking = true;
        const changed = [];
        try {
            // 261204.2~ manifest.json 먼저 (없으면 기본값 그대로)
            try {
                const cur = GM_getValue(MAN_KEY, null);
                const got = await fetchFile(cfg, { path: 'manifest.json' }, okMan(cur) ? cur.etag : '');
                if (got) {
                    let m = null; try { m = JSON.parse(got.code); } catch (e) {}
                    if (okMan(m)) {
                        GM_setValue(MAN_KEY, { sites: m.sites, files: m.files, etag: got.etag, at: Date.now() });
                        ALL_FILES = m.files; FILES = ALL_FILES.filter(f => f.host === HOST);
                    } else log('manifest.json 형식이 맞지 않아 무시');
                }
            } catch (e) { if (!/파일 이름 확인/.test(e.message + '')) throw e; }
            for (const f of ALL_FILES) {
                if (f.host === 'ubipos' && HOST !== 'ubipos') continue;      // 261214.1~ 전산 코드는 전산 화면이 받음(다른 사이트에서 받으면 탬퍼몽키 저장소에 쌓임)
                const cur = readCode(f);
                let got;
                try { got = await fetchFile(cfg, f, cur && cur.code ? cur.etag : ''); }
                catch (e) { if (f.host !== HOST && /파일 이름 확인/.test(e.message + '')) continue; throw e; }     // 다른 화면용 파일이 아직 없으면 넘어감
                if (!got) continue;
                if (cur && cur.code === got.code) { saveCode(f, Object.assign({}, cur, { etag: got.etag, at: Date.now() })); continue; }
                if (!/==UserScript==|\(function/.test(got.code)) throw new Error(f.path + ': 받은 내용이 스크립트가 아님');
                saveCode(f, { code: got.code, etag: got.etag, ver: verOf(got.code), at: Date.now() });
                if (f.host === HOST) changed.push(f);
            }
            lastErr = ''; lastAt = Date.now();
            if (changed.length) log('새 버전 받음', changed.map(f => f.name + ' ' + ((metaOf(f) || {}).ver || '?')).join(', '));
        } catch (e) {
            lastErr = e.message || String(e);
            console.warn('[SewonPOS 코어] 확인 실패:', lastErr);
            if (manual) alert('GitHub에서 받지 못했습니다.\n' + lastErr);
        } finally { checking = false; }
        return { changed };
    }

    // ---------- 알림 (맨 위 창) ----------
    // 261129.2~ 알림은 실제로 보이는 화면에: 맨 위 창이 틀(frameset)이거나 안 보이면, 안쪽 프레임 중 가장 넓게 보이는 문서에
    function visibleDoc() {
        const ok = d => { try { return d && d.body && d.body.tagName !== 'FRAMESET' && d.documentElement.clientWidth > 200 && d.documentElement.clientHeight > 150; } catch (e) { return false; } };
        if (ok(document)) return document;
        let best = null, area = 0;
        const walk = w => {
            let n = 0; try { n = w.frames.length; } catch (e) { return; }
            for (let i = 0; i < n; i++) {
                let d = null; try { d = w.frames[i].document; } catch (e) { continue; }
                if (ok(d)) { const a = d.documentElement.clientWidth * d.documentElement.clientHeight; if (a > area) { area = a; best = d; } }
                walk(w.frames[i]);
            }
        };
        walk(window);
        return best || document;
    }
    function toast(html, btn) {
        const show = () => {
            const document = visibleDoc();
            if (!document.body) return;
            let t = document.getElementById('tm-loader-toast');
            if (!t) {
                t = document.createElement('div');
                t.id = 'tm-loader-toast';
                t.style.cssText = 'position:fixed;right:14px;bottom:14px;z-index:2147483646;background:#1a365d;color:#fff;border-radius:8px;' +
                    'padding:10px 12px;font:13px/1.45 Pretendard,"Malgun Gothic",sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.25);display:flex;gap:10px;align-items:center;max-width:420px';
                document.body.appendChild(t);
            }
            t.innerHTML = `<span>${html}</span>` + (btn ? `<button type="button" class="ap" style="border:0;border-radius:5px;padding:5px 10px;background:#ed8936;color:#fff;font-weight:700;cursor:pointer;white-space:nowrap">${btn}</button>` : '') +
                '<span class="cx" style="cursor:pointer;opacity:.7;padding:0 2px" title="닫기">✕</span>';
            const b = t.querySelector('.ap');
            if (b) b.onclick = () => window.location.reload();
            t.querySelector('.cx').onclick = () => t.remove();
        };
        setTimeout(show, 1500);
    }

    // ---------- 설정 ----------
    function setup() {
        const c = GM_getValue(CFG_KEY, null) || {};
        const owner = prompt('GitHub 조직 이름 (예: doublejd-pos)', c.owner || '');
        if (owner === null) return;
        const repo = prompt('저장소 이름 (예: pos-scripts)', c.repo || 'pos-scripts');
        if (repo === null) return;
        const branch = prompt('브랜치 (보통 main)', c.branch || 'main');
        if (branch === null) return;
        const token = prompt('읽기 전용 토큰 (github_pat_… — 비우면 지금 토큰 유지)', '');
        if (token === null) return;
        GM_setValue(CFG_KEY, { owner: owner.trim(), repo: repo.trim(), branch: (branch || 'main').trim(), token: (token.trim() || c.token || '') });
        check(true).then(r => {
            const have = FILES.every(f => !!readCode(f));
            if (!lastErr && have) { if (confirm('받았습니다: ' + FILES.map(f => f.name + ' ' + ((metaOf(f) || {}).ver || '?')).join(', ') + '\n지금 새로고침할까요?')) location.reload(); }
        });
    }
    function status() {
        const cfg = getCfg();
        const lines = FILES.map(f => { const v = readCode(f), m = metaOf(f); return `${f.name}: ${v ? (m && m.ver || verOf(v.code)) + ' (받은 시각 ' + new Date(v.at).toLocaleString() + ')' + (lsOk(f) ? '' : '') + (fileOk(f) ? '' : ' · 이 화면에선 안 돎') : '없음'}`; });
        const msg = (cfg ? `코어 ${CORE}\n저장소: ${cfg.owner}/${cfg.repo} (${cfg.branch})` : '코어 ' + CORE + '\n설정 안 됨 — 메뉴 [코어 설정]') + '\n' + lines.join('\n') +
            (lastErr ? '\n마지막 확인 실패: ' + lastErr : (lastAt ? '\n마지막 확인 ' + new Date(lastAt).toLocaleTimeString() : '')) + '\n\n지금 GitHub에서 최신을 받을까요?';
        if (confirm(msg)) check(true).then(r => { if (r.changed.length) location.reload(); else if (!lastErr) alert('이미 최신입니다.'); });
    }
    if (IS_TOP && typeof GM_registerMenuCommand === 'function') {
        GM_registerMenuCommand('코어 ' + CORE + ': 버전 확인·지금 받기', status);
        GM_registerMenuCommand('코어 설정 (조직·저장소·토큰)', setup);
    }

    // ---------- 맨 위 창: 처음 + 2분마다 확인 ----------
    if (IS_TOP) {
        const firstRun = !FILES.every(f => cached[f.id] && cached[f.id].code);
        const go = async () => {
            if (document.visibilityState === 'hidden' && !firstRun) return;
            const r = await check(false);
            if (!r.changed.length) return;
            const names = r.changed.map(f => `${f.name} <b>${(metaOf(f) || {}).ver || '?'}</b>`).join(' · ');
            if (firstRun) location.reload();
            else toast('새 버전을 받았습니다: ' + names, '지금 적용');
        };
        if (!getCfg()) toast('스크립트 저장소가 아직 설정되지 않았습니다 — 탬퍼몽키 메뉴 <b>코어 설정</b>');
        else setTimeout(go, firstRun ? 0 : 4000);
        setInterval(go, CHECK_MS);
    }
})();