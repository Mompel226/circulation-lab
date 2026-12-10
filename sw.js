/* ============================================================
   sw.template.js — the offline worker every engine lab shares.

   tools/build.mjs fills in the four placeholders below — the lab's name, this build's
   version, the list of stamped files, and a hash per picture — and writes the result to that
   lab's repo root as sw.js. Its scope is therefore exactly /<lab>/ on Pages:
   the most a worker gets by default, this lab and nothing above it. Never edit sw.js.

   ---------------------------------------------------------------------------
   THE ONE DECISION THAT MATTERS: the HTML document is fetched NETWORK-FIRST.

   A service worker on GitHub Pages is the one change that cannot be undone by pushing a fix,
   because we cannot set response headers. The way that goes wrong is always the same: the
   worker serves a cached index.html forever, and every later deploy is invisible. The usual
   defence is a version banner and a kill switch, and the usual result is that a class sits on
   a stale page for a lesson while someone works out why.

   So this worker never prefers the cache for the document while the network is reachable. It
   asks the network first, with a short timeout, and only falls back to what it holds when
   that fails. Online, a student sees exactly what they see today. Offline, they get the lab.

   Everything else IS cache-first, and safely so, because every other URL is immutable by
   construction: index.html carries a ?v= stamp on every script and stylesheet, and the stamp
   changes whenever the file does, so a cached ?v=1 file can never stand in for ?v=2. Pictures
   are keyed by a hash of their own bytes for the same reason.

   The cost is one small document fetch per online load (15–20 KB; the Classification Lab's is
   about 230 KB, with its silhouettes inlined, and less over gzip). That is the price of making the
   unrecoverable failure impossible, and it is worth paying.
   ---------------------------------------------------------------------------

   A NEW VERSION TAKES OVER AT ONCE (6 Dec 2026, Daniel's "Yes, all 14 labs"). A new worker used to wait until every tab of its
   lab was closed, and nothing sent it SKIP_WAITING. Until then the OLD worker answered, with the OLD picture hashes, so a picture
   changed under the same file name stayed the old one: Daniel saw the Excretion Lab's old kidney drawing after its push and
   concluded nothing had changed. Now a worker that has installed completely skips waiting, and on activating takes the lab's open
   pages (clients.claim). That is safe here: the document is network-first, the stamped code and the pictures are keyed to their own
   version, and an open page that later asks for something gets the same answer it would get with no worker at all, the network's.

   Cache names are prefixed with the lab, because every lab — and the hubs, and the other
   sites — share the origin nlcsbiology.com and therefore share one CacheStorage.
   ============================================================ */
const LAB        = 'circulation-lab';
const VERSION    = '1796886257';
const SHELL      = LAB + '-shell-v' + VERSION;
const MEDIA      = LAB + '-media';
const PRECACHE   = ["./css/app.css?v=1796886257","./css/w-journey.css?v=1796886257","./css/w-capbed.css?v=1796886257","./css/w-monitor.css?v=1796886257","./css/w-ecgsim.css?v=1796886257","./css/w-chd.css?v=1796886257","./css/w-defence.css?v=1796886257","./css/w-bodyflow.css?v=1796886257","./css/w-heart3d.css?v=1796886257","./js/config.js?v=1796886257","./js/data/glossary.js?v=1796886257","./js/data/glossary-tr.js?v=1796886257","./js/data/syllabus.js?v=1796886257","./js/data/stations.js?v=1796886257","./js/data/photos.js?v=1796886257","./js/body-art.js?v=1796886257","./js/heart-art.js?v=1796886257","./js/circ-art.js?v=1796886257","./js/circ-flow.js?v=1796886257","./js/circ-mesentery.js?v=1796886257","./js/circ-gut.js?v=1796886257","./js/circ-labelpts.js?v=1796886257","./js/circ-draw.js?v=1796886257","./js/terms.js?v=1796886257","./js/say.js?v=1796886257","./js/marking.js?v=1796886257","./js/sync.js?v=1796886257","./js/signin.js?v=1796886257","./js/homework.js?v=1796886257","./js/marks.js?v=1796886257","./js/engine.js?v=1796886257","./js/syllabus.js?v=1796886257","./js/widgets.js?v=1796886257","./js/learn.js?v=1796886257","./js/w-common.js?v=1796886257","./js/w-heart.js?v=1796886257","./js/w-task.js?v=1796886257","./js/w-route.js?v=1796886257","./js/w-exercise.js?v=1796886257","./js/w-journey.js?v=1796886257","./js/w-capbed.js?v=1796886257","./js/w-monitor.js?v=1796886257","./js/ecg-cells.js?v=1796886257","./js/w-ecgsim.js?v=1796886257","./js/data/chd-heart.js?v=1796886257","./js/w-chd.js?v=1796886257","./js/w-defence.js?v=1796886257","./js/w-bodyflow.js?v=1796886257","./js/w-heart3d.js?v=1796886257","./js/engine-ext.js?v=1796886257","./js/plate.js?v=1796886257","./js/data/commands.js?v=1796886257","./js/commands.js?v=1796886257","./js/extras.js?v=1796886257","./js/app.js?v=1796886257","./js/glossary-lang.js?v=1796886257","./js/data/mywords-ids.js?v=1796886257","./js/mywords.js?v=1796886257"];      /* every stamped .js and .css, taken from the HTML the build just stamped */
const MEDIA_REV  = {"3d/heart.glb":"07f051be","audio/heart-normal.mp3":"3b0ae583","photos/angiogram-blocked-900.jpg":"3c609ef6","photos/angiogram-blocked-900.webp":"3ae9807d","photos/blood-centrifuged-900.jpg":"6ace84ab","photos/blood-centrifuged-900.webp":"77c1fe89","photos/blood-layers-900.jpg":"ae97de90","photos/blood-layers-900.webp":"df3a4037","photos/blood-smear-900.jpg":"ca353f36","photos/blood-smear-900.webp":"5de23367","photos/cardiac-muscle-900.jpg":"e6c2c66e","photos/cardiac-muscle-900.webp":"647c43ad","photos/chd-anna-900.jpg":"aa935524","photos/chd-anna-900.webp":"a98a166f","photos/chd-david-900.jpg":"25e3569d","photos/chd-david-900.webp":"9930b1c0","photos/chd-james-900.jpg":"c564b6e8","photos/chd-james-900.webp":"d5bef7f0","photos/chd-john-900.jpg":"3d46fb60","photos/chd-john-900.webp":"2591ad27","photos/chd-lucy-900.jpg":"7d481638","photos/chd-lucy-900.webp":"f9c8d312","photos/chd-samantha-900.jpg":"bb7a4496","photos/chd-samantha-900.webp":"74c81e25","photos/coronary-cast-900.jpg":"5d1684db","photos/coronary-cast-900.webp":"c9556611","photos/haemophilia-tree-1400.jpg":"ffcf7499","photos/haemophilia-tree-1400.webp":"58bfaa9a","photos/haemophilia-tree-900.jpg":"85937650","photos/haemophilia-tree-900.webp":"9510b95b","photos/harvey-veins-900.jpg":"7d0abc3e","photos/harvey-veins-900.webp":"c9dcbeee","photos/heart-dissected-900.jpg":"a6a8f18c","photos/heart-dissected-900.webp":"dbeb5372","photos/heart-valves-above-900.jpg":"407e0018","photos/heart-valves-above-900.webp":"2cf0f04d","photos/hummingbird-900.jpg":"34f8ce84","photos/hummingbird-900.webp":"90b0d617","photos/icefish-900.jpg":"dd38937d","photos/icefish-900.webp":"d20bebde","photos/jn-arteriole-1400.jpg":"56b10461","photos/jn-arteriole-1400.webp":"44b86b98","photos/jn-arteriole-900.jpg":"0f185661","photos/jn-arteriole-900.webp":"5bc93897","photos/jn-artery-1400.jpg":"4553b1b4","photos/jn-artery-1400.webp":"d42fb935","photos/jn-artery-900.jpg":"1c775855","photos/jn-artery-900.webp":"294b8227","photos/jn-artery-vein-900.jpg":"bf1227b6","photos/jn-artery-vein-900.webp":"f41b6dc4","photos/jn-capillary-tem-1400.jpg":"3be08af6","photos/jn-capillary-tem-1400.webp":"e32529c1","photos/jn-capillary-tem-900.jpg":"df887f3a","photos/jn-capillary-tem-900.webp":"acd5cfaa","photos/jn-venule-1400.jpg":"65cc4d13","photos/jn-venule-1400.webp":"964e8e8d","photos/jn-venule-900.jpg":"d6d344d5","photos/jn-venule-900.webp":"1e1ea845","photos/kidney-vessels-900.jpg":"de4c1f04","photos/kidney-vessels-900.webp":"e3eef2eb","photos/laennec-necker-900.jpg":"508c2228","photos/laennec-necker-900.webp":"df3c2353","photos/laennec-stethoscopes-900.jpg":"b6139d91","photos/laennec-stethoscopes-900.webp":"728b8796","photos/liver-vessels-900.jpg":"b6f6f21b","photos/liver-vessels-900.webp":"1f9cee93","photos/octopus-live-900.jpg":"4a53b9e8","photos/octopus-live-900.webp":"517eab5f","photos/pressure-graphs-900.jpg":"5a9569de","photos/pressure-graphs-900.webp":"d7add77c","photos/pulse-neck-1140.jpg":"1f33376e","photos/pulse-wrist-1140.jpg":"ef6c0140","photos/sei-whale-heart-900.jpg":"548401ca","photos/sei-whale-heart-900.webp":"f330930a","photos/stethoscope-900.jpg":"7104701c","photos/stethoscope-900.webp":"3024ccb5","photos/vertebrate-hearts-900.jpg":"045122be","photos/vertebrate-hearts-900.webp":"f55885e4","say/allele-us.mp3":"79a913db","say/asexual-us.mp3":"2cfab9c7","say/centromere-en.mp3":"db01bfbf","say/chromosome-us.mp3":"126cbe50","say/cytoplasm-us.mp3":"b0648d34","say/dehydrogenation-en.mp3":"da5a3556","say/dominant-us.mp3":"6f70ba82","say/endocytosis-uk.mp3":"c3b0244e","say/exocytosis-en.mp3":"31ba189c","say/fertilisation-us.mp3":"194f4bf1","say/gamete-us.mp3":"63bdb289","say/gene-en.mp3":"c67abb88","say/genome-us.mp3":"f077cb06","say/genotype-us.mp3":"b92e36d0","say/haploid-en.mp3":"685dac2b","say/homozygous-us.mp3":"090ce183","say/inheritance-us.mp3":"5a119219","say/kinase-uk.mp3":"27b905a7","say/lactate-uk.mp3":"f65cafd5","say/lysosome-uk.mp3":"6cb1df99","say/meiosis-us.mp3":"8d9cc0af","say/mitosis-en.mp3":"e155475e","say/nucleolus-uk.mp3":"ecbd3966","say/nucleotide-us.mp3":"7d0f1f90","say/nucleus-us.mp3":"d5fd312a","say/phenotype-us.mp3":"3ba22368","say/phospholipid-en.mp3":"bdc5e900","say/recessive-uk.mp3":"de9ef162","say/ribosome-en.mp3":"41fc0538","say/zygote-us.mp3":"0b7b5be6","video/phagocyte-real.jpg":"8e2f11fa","video/plasma-function.jpg":"d58230e3","video/rbc-oxygen.jpg":"abceb4e6"};     /* 'photos/x.jpg' -> a short hash of its bytes */
const DOC_TIMEOUT = 3000;

/* ---------- install: take a complete, self-consistent copy ---------- */
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const c = await caches.open(SHELL);
    /* cache:'reload' is not optional. A Request built from a plain string uses the default
       cache mode, so './' would come from the browser's own HTTP cache — which Pages lets it
       hold for ten minutes — while the never-before-seen ?v= urls come from the network. That
       pairs an old document with new files, which is the exact failure this worker exists to
       avoid. */
    const doc = await fetch('./', { cache: 'reload' });
    if (!doc.ok) throw new Error('index responded ' + doc.status);
    await c.put('./', doc.clone());
    await c.addAll(PRECACHE);
    /* And then check what is ACTUALLY in the cache, not what the server said. If the document
       we hold does not name this worker's own version, throw: a failed install simply never
       activates, and the lab goes on behaving exactly as it does without a worker. */
    const held = await (await c.match('./')).text();
    const m = held.match(/stations\.js\?v=(\d+)/);
    if (!m || m[1] !== VERSION) {
      await caches.delete(SHELL);
      throw new Error('cached index is v' + (m && m[1]) + ' but this worker is v' + VERSION);
    }
    /* complete and consistent: take over now, not when every tab of the lab has closed (the header) */
    await self.skipWaiting();
  })());
});

/* ---------- activate: drop this lab's old shells, and only this lab's ---------- */
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const k of await caches.keys())
      if (k.indexOf(LAB + '-shell-v') === 0 && k !== SHELL) await caches.delete(k);
    /* forget pictures that are no longer in the build */
    const media = await caches.open(MEDIA);
    const want = new Set(Object.keys(MEDIA_REV).map(p => p + '?r=' + MEDIA_REV[p]));
    for (const req of await media.keys()) {
      const u = new URL(req.url);
      const rel = u.pathname.split('/assets/')[1];
      if (rel && !want.has(rel + u.search)) await media.delete(req);
    }
    /* the lab's open pages are this worker's from now on: their next picture comes with this build's hashes */
    await self.clients.claim();
    /* clients.matchAll is scoped to the ORIGIN, not to this worker: every lab lives on
       nlcsbiology.com, so an unfiltered broadcast would pop a "newer version" banner in
       ANOTHER lab's tab, whose Reload button would then do nothing for ever. */
    const cs = await self.clients.matchAll({ includeUncontrolled: true, type: 'window' });
    for (const c of cs)
      if (c.url.indexOf(self.registration.scope) === 0)
        c.postMessage({ type: 'VERSION', lab: LAB, version: VERSION });
  })());
});

self.addEventListener('message', e => { if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting(); });

/* ---------- fetch ---------- */
function inScope(url) { return url.href.indexOf(self.registration.scope) === 0; }

async function fromNetworkFirst(request) {
  /* the document. Online it is always the live one; offline it is the last one we held. */
  const cache = await caches.open(SHELL);
  try {
    const net = await Promise.race([
      fetch(request, { cache: 'no-store' }),
      new Promise((_, no) => setTimeout(() => no(new Error('slow')), DOC_TIMEOUT))
    ]);
    if (net && net.ok) { cache.put('./', net.clone()); return net; }
    throw new Error('document responded ' + (net && net.status));
  } catch (e) {
    const held = await cache.match('./');
    if (held) return held;
    throw e;
  }
}

async function cacheFirst(request, cacheName) {
  /* Anything unexpected in here — CacheStorage refused in a private window, quota, a bug —
     must end in an ordinary network fetch. A respondWith that rejects does not fall back to
     the network: it fails the request outright, which would be a blank lab. */
  try {
    const cache = await caches.open(cacheName);
    const hit = await cache.match(request);
    if (hit) return hit;
    const net = await fetch(request);
    if (net && net.ok && net.type === 'basic') cache.put(request, net.clone());
    return net;
  } catch (e) {
    return fetch(request);
  }
}

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  /* A Range request is how Safari on iOS plays and scrubs a video. Answering one from a whole
     cached body breaks playback silently on exactly that browser, so never touch them. */
  if (req.headers.has('range')) return;
  const url = new URL(req.url);
  /* cross-origin — the Google sign-in client, the font stylesheet — is never this worker's
     business. Letting it through untouched is what keeps sign-in working. */
  if (url.origin !== location.origin || !inScope(url)) return;

  if (req.mode === 'navigate') { event.respondWith(fromNetworkFirst(req)); return; }

  const rel = url.pathname.slice(new URL(self.registration.scope).pathname.length);

  /* stamped code: the url changes whenever the file does, so the cache can never be stale */
  if (url.search.indexOf('v=') >= 0 && /\.(js|css)$/.test(url.pathname)) {
    event.respondWith(cacheFirst(req, SHELL)); return;
  }
  /* pictures, video posters, silhouettes: keyed by a hash of their own bytes */
  if (rel.indexOf('assets/') === 0) {
    const key = rel.slice('assets/'.length);
    const rev = MEDIA_REV[key];
    if (rev) {
      const keyed = new Request(url.origin + url.pathname + '?r=' + rev, { mode: 'same-origin' });
      event.respondWith((async () => {
        try {
          const cache = await caches.open(MEDIA);
          const hit = await cache.match(keyed);
          if (hit) return hit;
          const net = await fetch(req);
          /* the put has to be held open by the event: mobile Chrome and iOS Safari stop the
             worker the moment respondWith settles, so a detached put is dropped on exactly
             the devices this is for, while working every time on a Mac. */
          if (net && net.ok && net.type === 'basic') event.waitUntil(cache.put(keyed, net.clone()));
          return net;
        } catch (e) { return fetch(req); }
      })());
      return;
    }
  }
  /* version.txt above all: it is how the page learns a deploy has happened */
  /* everything else goes straight to the network */
});
