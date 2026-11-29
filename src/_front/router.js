import { createMemoryHistory, createRouter, createWebHistory } from 'vue-router';

import wwPage from './views/wwPage.vue';

import {
    initializeData,
    initializePlugins,
    initializeIntegrationInstances,
    onPageUnload,
} from '@/_common/helpers/data';
import { convertPathToRouterFormat } from '@/_common/helpers/urlParametersParsing';
import { getRuntimeEnvironment } from '@/helpers/frontEnv.js';

/* wwFront:start */
import { isStaticRenderingActive } from '@/_front/rendering/staticRenderingContext';
import { redirectToAppAccessSignIn } from '@/_common/helpers/code/appAccessRedirects';
/* wwFront:end */

/**
 * @typedef {import('vue-router').Router} Router
 * @typedef {import('vue-router').RouteRecordRaw} RouteRecordRaw
 * @typedef {import('vue-router').RouterOptions} RouterOptions
 * @typedef {import('vue-router').RouterScrollBehavior} RouterScrollBehavior
 */

/**
 * @typedef {Object} Lang
 * @property {string} lang
 * @property {boolean} [default]
 * @property {boolean} [isDefaultPath]
 */

/**
 * @typedef {Object} PageSecurity
 * @property {'authenticated' | string} [accessRule]
 * @property {string[]} [accessRoles]
 * @property {'AND' | 'OR'} [accessRolesCondition]
 */

/**
 * @typedef {Object} Page
 * @property {string} id
 * @property {Record<string, string> & { default: string }} paths
 * @property {string[]} langs
 * @property {PageSecurity} [security]
 * @property {{ userGroup: string }[]} [pageUserGroups]
 */

/**
 * @typedef {Object} DesignInfo
 * @property {string} homePageId
 * @property {Page[]} pages
 * @property {Lang[]} langs
 * @property {unknown} [auth]
 * @property {{ href?: string }} [baseTag]
 */

/** @type {Router} */
let router;
/** @type {RouteRecordRaw[]} */
const routes = [];

/** @type {RouterScrollBehavior} */
const scrollBehavior = to => {
    if (to.hash) {
        return {
            el: to.hash,
            behavior: 'smooth',
        };
    } else {
        return { top: 0 };
    }
};

 
/* wwFront:start */
import pluginsSettings from '../../plugins-settings.json';

window.wwg_designInfo = {"id":"ec750c20-3660-4cb0-98db-7a40a85ee50d","runtimeStyleIdStart":570,"homePageId":"7deff766-424b-468f-965f-2a9f0961811d","authPluginId":"1fa0dd68-5069-436c-9a7d-3b54c340f1fa","baseTag":null,"defaultTheme":"light","langs":[{"lang":"en","default":true}],"background":{},"workflows":[{"id":"ac2d254e-e97e-4140-8e85-e53d45e6bdb7","name":"SkinScan varsel om ny publisert versjon","folder":null,"actions":{"monitor":{"id":"monitor","code":"// SkinScan AI - check Cloudflare's published HTML against the running app.\n// Only offers an update when the published build differs. No change to Auth.\nconst w = typeof window !== 'undefined' ? window : null;\nif (!w || w.location.hostname !== 'skinscan-ai.jensens-isotec.no') return false;\nif (w.__skinScanVersionMonitorV2) return true;\nw.__skinScanVersionMonitorV2 = true;\nconst d = w.document;\nconst KEY = 'skinscan_update_dismissed_signature';\nconst PENDING = 'skinscan_update_pending_next_start';\nconst ATTEMPT = 'skinscan_update_last_auto_attempt';\nconst ACCEPTED = 'skinscan_update_accepted_signature';\nconst deferredAtStartup = (() => { try { return w.localStorage.getItem(PENDING); } catch { return null; } })();\nfunction analysisOpen() { return /(?:^|\\/)analyse(?:\\/|$)/i.test(w.location.pathname); }\nconst BANNER = 'skinscan-update-banner';\nfunction signature(root) {\n  const scripts=[...root.querySelectorAll('script[src]')].map(el=>{\n    try{return new URL(el.getAttribute('src'),w.location.origin).pathname}catch{return ''}\n  });\n  // The entry file identifies this particular deployment; ignoring modulepreload\n  // prevents false updates when preloaded chunks vary.\n  return scripts.find(path => /\\/assets\\/entry-client-[^/]+\\.js$/.test(path)) || '';\n}\nconst running = signature(d);\nconst cacheKey = 'skinscan_last_known_build';\nlet busy = false;\nfunction hide(){ d.getElementById(BANNER)?.remove(); }\nasync function refresh(latest) {\n  if (analysisOpen()) { hide(); return; }\n  // One acknowledged build is not offered repeatedly, even if the PWA cache is sticky.\n  try { if(latest) w.localStorage.setItem(ACCEPTED,latest); } catch {}\n  // Ask registered PWA workers for an update. This does not remove offline data.\n  w.navigator.serviceWorker?.getRegistrations().then(regs => Promise.allSettled(regs.map(reg => reg.update()))).catch(() => {});\n  const url=new URL(w.location.href);\n  url.searchParams.set('skinscan_refresh',Date.now().toString());\n  w.location.replace(url.toString());\n}\nfunction show(latest) {\n  if(d.getElementById(BANNER) || !d.body) return;\n  const box=d.createElement('div');\n  box.id=BANNER;\n  box.setAttribute('role','dialog');\n  box.setAttribute('aria-label','Oppdater SkinScan AI');\n  box.style.cssText='position:fixed;bottom:calc(14px + env(safe-area-inset-bottom,0px));left:50%;transform:translateX(-50%);z-index:2147483647;box-sizing:border-box;width:min(94vw,430px);padding:16px;background:#fff;border:1px solid #d9c8fa;border-radius:17px;box-shadow:0 10px 32px #2d1b4940;color:#2d2141;font:14px/1.5 system-ui,-apple-system,sans-serif';\n  const title=d.createElement('div');title.textContent='💜 En ny versjon av SkinScan AI er tilgjengelig';title.style.cssText='font-size:16px;font-weight:700;margin-bottom:7px';\n  const desc=d.createElement('div');desc.textContent='Vil du laste inn den nye versjonen nå?';desc.style.cssText='margin-bottom:12px';\n  const row=d.createElement('div');row.style.cssText='display:flex;gap:10px';\n  function button(label,bg,color){const b=d.createElement('button');b.type='button';b.textContent=label;b.style.cssText='flex:1;border:0;border-radius:12px;min-height:44px;padding:9px 12px;background:'+bg+';color:'+color+';font-size:14px;font-weight:700';return b}\n  const now=button('Oppdater nå','#8057df','#fff'),later=button('Senere','#eee5ff','#3e285f');\n  now.addEventListener('click',()=>{\n    try { w.localStorage?.removeItem(PENDING); } catch {}\n    hide();refresh(latest);\n  });\n  later.addEventListener('click',()=>{\n    try {\n      w.sessionStorage.setItem(KEY,latest);\n      w.localStorage.setItem(PENDING,latest);\n    } catch {}\n    hide();\n  });\n  row.append(now,later);box.append(title,desc,row);d.body.append(box);\n}\nasync function check(){\n  if (analysisOpen()) { hide(); return; }\n  if(busy || d.visibilityState==='hidden')return;\n  busy=true;\n  try {\n    const url=new URL('/',w.location.origin);url.searchParams.set('skinscan_build',Date.now().toString());\n    const response=await w.fetch(url.toString(),{cache:'no-store',credentials:'same-origin',headers:{'Cache-Control':'no-cache'}});\n    if(!response.ok)return;\n    const html=await response.text();\n    const remote=new w.DOMParser().parseFromString(html,'text/html');\n    const latest=signature(remote);\n    if(!latest || !running || analysisOpen())return;\n    const previous=w.localStorage?.getItem(cacheKey);\n    const pending=w.localStorage?.getItem(PENDING);\n    const accepted=w.localStorage?.getItem(ACCEPTED);\n    // A previous 'Senere' choice must be applied after the next actual app load,\n    // not during the current skin analysis. Once per published build per 30 min.\n    if(pending===latest && deferredAtStartup===latest && running!==latest && accepted!==latest){\n      let attempted=null;\n      try {attempted=JSON.parse(w.localStorage.getItem(ATTEMPT)||'null')}catch{}\n      if(!attempted || attempted.build!==latest || Date.now()-attempted.at>1800000){\n        try {w.localStorage.setItem(ATTEMPT,JSON.stringify({build:latest,at:Date.now()}))}catch{}\n        await refresh(latest);\n        return;\n      }\n    }\n    // Current document is authoritative for the installed build.\n    if(running && running===latest){\n      try {\n        w.localStorage?.setItem(cacheKey,latest);\n        w.localStorage?.removeItem(PENDING);\n        w.localStorage?.removeItem(ATTEMPT);\n        w.sessionStorage?.removeItem(KEY);\n      } catch {}\n      hide();return;\n    }\n    if(accepted===latest){hide();return;}\n    if(!running && !previous){w.localStorage?.setItem(cacheKey,latest);return}\n    if(!running && previous===latest){hide();return}\n    if(pending===latest || w.sessionStorage?.getItem(KEY)===latest)return;\n    show(latest);\n  } catch(e) {\n    // Offline or blocked requests must not interrupt normal app use.\n  } finally {busy=false}\n}\nw.setInterval(check,45000);\nd.addEventListener('visibilitychange',()=>{if(d.visibilityState==='visible')check()});\nw.addEventListener('focus',check);\nw.addEventListener('pageshow',check);\nw.setTimeout(check,4000);\nreturn true;","name":"Sjekk ny versjon uten gjentatte varsler","next":null,"type":"custom-js","__wwdescription":"Sammenlign klientens inngangsskript og utsett oppdatering mens Analyse er åpen."}},"trigger":"onload-app","description":"Fjerner gjentatte oppdateringsvarsler: sammenligner inngangsfil i stedet for varierende preloads, og husker akseptert versjon etter et oppdateringsforsøk. Nyere versjoner varsles fortsatt.","firstAction":"monitor"}],"back":{"isServerSetup":{"staging":false,"production":false}},"auth":{"integration":"supabase","connectionId":"841c7bc6-118b-47f5-9627-7789f31468ba","unauthenticatedPageId":"c1ff45da-3b9d-44eb-a594-143737b0e8f6","unauthorizedPageId":"7deff766-424b-468f-965f-2a9f0961811d"},"pages":[{"id":"573ae9c9-fc97-4211-b046-57455192f60e","linkId":"573ae9c9-fc97-4211-b046-57455192f60e","name":"Historikk","folder":null,"paths":{"en":"historikk","default":"historikk"},"langs":["en"],"cmsDataSetPath":null,"sections":[{"uid":"58e480a9-086e-4394-9167-1ea9722b0fbc","sectionTitle":"Historikk Seksjon","linkId":"03783c2c-b121-43e1-8224-aac422117b85"},{"uid":"eb9eb506-e859-41cb-bcb2-43956326532a","sectionTitle":"Bunnnavigasjon Seksjon","linkId":"5e973b0c-bc79-41a1-b89b-bf75c413b324"}],"pageUserGroups":[],"title":{"en":"Tidligere analyser – SkinScan AI"},"meta":{},"metaImage":"","security":{}},{"id":"84e7b909-e46f-47e5-bdb5-b04c84544923","linkId":"84e7b909-e46f-47e5-bdb5-b04c84544923","name":"404","folder":null,"paths":{"en":"404","default":"404"},"langs":["en"],"cmsDataSetPath":null,"sections":[{"uid":"0145af89-3087-4140-bec7-06fea401495e","sectionTitle":"404 Section","linkId":"096fd5e2-8237-4f5e-b89c-2377aef01a14"}],"pageUserGroups":[],"title":{},"meta":{"desc":{},"keywords":{},"socialDesc":{},"socialTitle":{},"structuredData":{}},"metaImage":"","security":{}},{"id":"7deff766-424b-468f-965f-2a9f0961811d","linkId":"7deff766-424b-468f-965f-2a9f0961811d","name":"Velkomst","folder":null,"paths":{"en":"velkomst","default":"velkomst"},"langs":["en"],"cmsDataSetPath":null,"sections":[{"uid":"b26676ed-9a09-42fb-b50d-dd710978148b","sectionTitle":"Velkomst Seksjon","linkId":"9a68ddcb-8249-429d-965b-943723f040d2"}],"pageUserGroups":[],"title":{"en":"SkinScan AI – Din personlige hudpleieassistent"},"meta":{"desc":{},"keywords":{},"socialDesc":{},"socialTitle":{},"structuredData":{}},"metaImage":"","security":{}},{"id":"c1ff45da-3b9d-44eb-a594-143737b0e8f6","linkId":null,"name":"Login","folder":"Auth/","paths":{"en":"login","default":"login"},"langs":["en"],"cmsDataSetPath":null,"sections":[{"uid":"49640b67-3113-4b1c-8355-c631e87305f4","sectionTitle":"Login Page Root","linkId":"497e4f65-b46c-4c3f-983e-81c23e39e55f"}],"pageUserGroups":[],"title":{},"meta":{"desc":{},"keywords":{},"socialDesc":{},"socialTitle":{},"structuredData":{}},"metaImage":"","security":{}},{"id":"877effa8-1436-42d7-8a29-3cfe2b92320c","linkId":"877effa8-1436-42d7-8a29-3cfe2b92320c","name":"Mer","folder":null,"paths":{"en":"mer","default":"mer"},"langs":["en"],"cmsDataSetPath":null,"sections":[{"uid":"75861f7d-c97c-475d-8df1-b3744294c54b","sectionTitle":"Mer Seksjon","linkId":"e95fc76c-05e0-4c42-a51c-a4eda8fb21fd"},{"uid":"eb9eb506-e859-41cb-bcb2-43956326532a","sectionTitle":"Bunnnavigasjon Seksjon","linkId":"5e973b0c-bc79-41a1-b89b-bf75c413b324"}],"pageUserGroups":[],"title":{"en":"Mer – SkinScan AI"},"meta":{},"metaImage":"","security":{}},{"id":"5e1ab57f-8a7e-480e-a03b-63bfbe179f8a","linkId":"5e1ab57f-8a7e-480e-a03b-63bfbe179f8a","name":"Hjem","folder":null,"paths":{"en":"hjem","default":"hjem"},"langs":["en"],"cmsDataSetPath":null,"sections":[{"uid":"2f5da828-3b9a-4b7a-a688-ccf5fdb7edda","sectionTitle":"Hjem Seksjon","linkId":"ae8ada2e-1bae-4cbc-b78e-06afec7bf09f"},{"uid":"eb9eb506-e859-41cb-bcb2-43956326532a","sectionTitle":"Bunnnavigasjon Seksjon","linkId":"5e973b0c-bc79-41a1-b89b-bf75c413b324"}],"pageUserGroups":[],"title":{"en":"Hjem – SkinScan AI"},"meta":{},"metaImage":"","security":{}},{"id":"b9084f6c-c01c-47fb-9a07-63309fd672e8","linkId":"b9084f6c-c01c-47fb-9a07-63309fd672e8","name":"Profil","folder":null,"paths":{"en":"profil","default":"profil"},"langs":["en"],"cmsDataSetPath":null,"sections":[{"uid":"8eaa7031-8aa2-49aa-8f8a-8966de0192d0","sectionTitle":"Profil Seksjon","linkId":"5b344dc1-d73a-41ef-a034-88a47353040f"},{"uid":"eb9eb506-e859-41cb-bcb2-43956326532a","sectionTitle":"Bunnnavigasjon Seksjon","linkId":"5e973b0c-bc79-41a1-b89b-bf75c413b324"}],"pageUserGroups":[],"title":{"en":"Din hudprofil – SkinScan AI"},"meta":{},"metaImage":"","security":{}},{"id":"e2cbe640-0ea1-48bd-aa9e-e31a6135ccaf","linkId":"e2cbe640-0ea1-48bd-aa9e-e31a6135ccaf","name":"Analyse","folder":null,"paths":{"en":"analyse","default":"analyse"},"langs":["en"],"cmsDataSetPath":null,"sections":[{"uid":"bf3cf98c-3753-4a9b-88cf-c2b8520b88e1","sectionTitle":"Analyse Seksjon","linkId":"3edbaf41-31a7-409a-a992-77f7f8a45719"},{"uid":"eb9eb506-e859-41cb-bcb2-43956326532a","sectionTitle":"Bunnnavigasjon Seksjon","linkId":"5e973b0c-bc79-41a1-b89b-bf75c413b324"}],"pageUserGroups":[],"title":{"en":"Hudanalyse – SkinScan AI"},"meta":{},"metaImage":"","security":{}}],"plugins":[{"id":"1fa0dd68-5069-436c-9a7d-3b54c340f1fa","name":"Supabase Auth","namespace":"supabaseAuth"}]};
window.wwg_cacheVersion = 11;
window.wwg_pluginsSettings = pluginsSettings;
window.wwg_disableManifest = true;

/** @type {Lang} */
const defaultLang = window.wwg_designInfo.langs.find(({ default: isDefault }) => isDefault) || {
    lang: 'en',
    default: true,
};
const isServerRendering = import.meta.env.SSR;

/**
 * @param {Page} page
 * @param {Lang} lang
 * @param {string} [forcedPath]
 */
const registerRoute = (page, lang, forcedPath) => {
    const langSlug = !lang.default || lang.isDefaultPath ? `/${lang.lang}` : '';
    let path =
        forcedPath ||
        (page.id === window.wwg_designInfo.homePageId ? '/' : `/${page.paths[lang.lang] || page.paths.default}`);

    path = convertPathToRouterFormat(path);

    routes.push({
        path: langSlug + path,
        component: wwPage,
        name: `page-${page.id}-${lang.lang}`,
        meta: {
            pageId: page.id,
            lang,
            isPrivate: !!page.pageUserGroups?.length,
        },
        async beforeEnter(to, from) {
            if (to.name === from.name) return;
            //Set page lang
            wwLib.wwLang.defaultLang = defaultLang.lang;
            wwLib.store.front.setLang(lang.lang);

            if (!isStaticRenderingActive()) {
                const canContinue = await initializePageRuntime(page, to);
                if (!canContinue) return null;
            }

            try {
                const { default: registerPageComponents } = await import(`@/pages/${page.id.split('_')[0]}.js`);
                await registerPageComponents(window.vm);
                await wwLib.wwWebsiteData.fetchPage(page.id);

                //Scroll to section or on top after page change
                if (isStaticRenderingActive()) {
                    return;
                } else if (to.hash) {
                    const targetElement = document.getElementById(to.hash.replace('#', ''));
                    if (targetElement) targetElement.scrollIntoView();
                } else {
                    document.body.scrollTop = document.documentElement.scrollTop = 0;
                }

                return;
            } catch (err) {
                wwLib.store.front.setPageLoadProgress(false);
                if (isStaticRenderingActive()) throw err;

                if (err.redirectUrl) {
                    return { path: err.redirectUrl || '404' };
                } else {
                    //Any other error: go to target page using window.location
                    window.location = to.fullPath;
                }
            }
        },
    });
};

for (const page of window.wwg_designInfo.pages) {
    for (const lang of window.wwg_designInfo.langs) {
        if (!page.langs.includes(lang.lang)) continue;
        registerRoute(page, lang);
    }
}

const page404 = window.wwg_designInfo.pages.find(page => page.paths.default === '404');
if (page404) {
    for (const lang of window.wwg_designInfo.langs) {
        // Create routes /:lang/:pathMatch(.*)* etc for all langs of the 404 page
        if (!page404.langs.includes(lang.lang)) continue;
        registerRoute(
            page404,
            {
                default: false,
                lang: lang.lang,
            },
            '/:pathMatch(.*)*'
        );
    }
    // Create route /:pathMatch(.*)* using default project lang
    registerRoute(page404, { default: true, isDefaultPath: false, lang: defaultLang.lang }, '/:pathMatch(.*)*');
} else {
    routes.push({
        path: '/:pathMatch(.*)*',
        redirect: null,
        async beforeEnter() {
            window.location.href = '/404';
        },
    });
}

const isProd = getRuntimeEnvironment() === 'production';

async function initializePageRuntime(page, route) {
    const backAuthStore = wwLib.store.backAuth;
    if (!wwLib.wwAuth.plugin && !backAuthStore.projectAuth && window.wwg_designInfo.auth) {
        backAuthStore.setProjectAuth(window.wwg_designInfo.auth);
    }

    await initializePlugins();
    await initializeIntegrationInstances();

    if (!wwLib.wwAuth.plugin) {
        await backAuthStore.refresh();
        const projectAuth = backAuthStore.projectAuth || {};

        // Internal apps: every page needs someone signed in and granted the app, whatever its own access rule.
        if (window.wwg_designInfo.auth?.appAccess === 'internal' && !backAuthStore.isAuthenticated) {
            redirectToAppAccessSignIn();
            return false;
        }
        if (page.security?.accessRule !== 'authenticated') return true;
        if (!backAuthStore.isAuthenticated) {
            window.location.href = `${wwLib.wwPageHelper.getPagePath(
                projectAuth.unauthenticatedPageId
            )}?_source=${route.path}`;
            return false;
        }
        if (!page.security.accessRoles?.length) return true;

        const hasAccess =
            page.security.accessRolesCondition === 'AND'
                ? backAuthStore.matchAllRoles(page.security.accessRoles)
                : backAuthStore.matchAnyRoles(page.security.accessRoles);
        if (hasAccess) return true;

        window.location.href = `${wwLib.wwPageHelper.getPagePath(
            projectAuth.unauthorizedPageId
        )}?_source=${route.path}`;
        return false;
    }

    if (!page.pageUserGroups?.length) return true;
    await wwLib.wwAuth.init();

    if (!wwLib.wwAuth.getIsAuthenticated()) {
        window.location.href = `${wwLib.wwPageHelper.getPagePath(
            wwLib.wwAuth.getUnauthenticatedPageId()
        )}?_source=${route.path}`;
        return false;
    }

    if (
        page.pageUserGroups.length > 1 &&
        !wwLib.wwAuth.matchUserGroups(page.pageUserGroups.map(({ userGroup }) => userGroup))
    ) {
        window.location.href = `${wwLib.wwPageHelper.getPagePath(
            wwLib.wwAuth.getUnauthorizedPageId()
        )}?_source=${route.path}`;
        return false;
    }

    return true;
}

/**
 * Initializes the current route's traditional runtime dependencies after Vue has
 * hydrated the static projection. Static rendering remains active until this resolves,
 * so client islands and dynamic bindings cannot run against a partial runtime.
 */
export async function initializeCurrentRouteRuntime() {
    const route = router.currentRoute.value;
    const page = window.wwg_designInfo.pages.find(candidate => candidate.id === route.meta.pageId);
    if (!page) throw new Error(`Unable to initialize runtime for route ${route.fullPath}: page is unavailable.`);

    const canContinue = await initializePageRuntime(page, route);
    if (!canContinue) return { status: 'redirected' };
    return { status: 'ready', route };
}

/**
 * Starts the data phase without delaying the mounted lifecycle, matching normal
 * navigation where collections and workflows may initialize after the first render.
 */
export function startCurrentRouteDataInitialization(route) {
    return initializeData(route);
}

function createFrontHistory(serverRendering) {
    if (serverRendering) return createMemoryHistory();

    if (isProd && window.wwg_designInfo.baseTag?.href) {
        let baseTag = window.wwg_designInfo.baseTag.href;
        if (!baseTag.startsWith('/')) {
            baseTag = '/' + baseTag;
        }
        if (!baseTag.endsWith('/')) {
            baseTag += '/';
        }
        return createWebHistory(baseTag);
    }

    return createWebHistory();
}

export function createFrontRouter({ serverRendering = false } = {}) {
    const frontRouter = createRouter({
        history: createFrontHistory(serverRendering),
        routes,
        scrollBehavior,
    });

    //Trigger on page unload
    let isFirstNavigation = true;
    frontRouter.beforeEach(async (to, from) => {
        if (to.name === from.name) return;
        if (!isFirstNavigation && !serverRendering) await onPageUnload();
        isFirstNavigation = false;
        wwLib.globalVariables._navigationId++;
        return;
    });

    //Init page
    frontRouter.afterEach((to, from, failure) => {
        wwLib.store.front.setPageLoadProgress(false);
        let fromPath = from.path;
        let toPath = to.path;
        if (!fromPath.endsWith('/')) fromPath = fromPath + '/';
        if (!toPath.endsWith('/')) toPath = toPath + '/';
        if (failure || (from.name && toPath === fromPath) || serverRendering || isStaticRenderingActive()) return;
        void initializeData(to);
    });

    return frontRouter;
}

router = createFrontRouter({ serverRendering: isServerRendering });
/* wwFront:end */

export default router;
