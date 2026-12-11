// Homepage — ported from homepage-variation-1. Lenis, nav state and the mobile menu come from site.js.
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const desktop = matchMedia('(min-width: 901px)');
const html = document.documentElement;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------- client logos (real files in assets/clients) ---------- */
const clients = ['01-audi','02-chilis','03-volkswagen','04-gsu','05-brands-for-less','06-skoda','07-deerfields-mall','08-emccv','09-adnic','10-anwar-gargash-diplomatic-academy','11-shrimp-pot','12-moissonnier','13-space-markets','17-muja','18-abdc','19-national-experts-program','20-khalifa-university-enterprises','21-almayass','22-madari-space','23-stratoz','24-miss-j-cafe','25-krave','27-alfarah-restaurant','28-cafe-302','29-petshop','30-mado','31-zali','32-green-technology-protection','33-rentez','34-international-community-schools','36-reach-group','37-bubble-care-express','38-cadi','39-cure-medical-centers','40-fatima-bint-mubarak-ladies-sports-academy','41-albatha-real-estate'];
const nice = (f) => f.slice(3).replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
const half = Math.ceil(clients.length / 2);
[[clients.slice(0, half), '#logos-a'], [clients.slice(half), '#logos-b']].forEach(([list, sel]) => {
  const tiles = list.map((f) => `<div class="logo-tile"><img src="/assets/img/clients/${f}.png" alt="${nice(f)}" loading="lazy"></div>`).join('');
  $(sel).innerHTML = tiles + tiles.replace(/alt="[^"]*"/g, 'alt="" aria-hidden="true"'); // second copy for the seamless loop
});

/* ---------- split headings into masked lines ---------- */
$$('.reveal-lines').forEach((el) => {
  el.innerHTML = el.innerHTML.split(/<br\s*\/?>/i).map((l) => `<span class="mask"><span>${l.trim()}</span></span>`).join('');
});

/* ---------- live Abu Dhabi time ---------- */
function tick() {
  const now = new Date();
  const day = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dubai', weekday: 'long' }).format(now);
  const time = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Dubai', hour: 'numeric', minute: '2-digit' }).format(now);
  $('#clock').textContent = `It’s ${day}, ${time} in Abu Dhabi. Tell us about your brand.`;
}
tick(); setInterval(tick, 30000);

/* ---------- contact form → email with details filled in ---------- */
$('#contact-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target; let ok = true;
  $$('input[required]', f).forEach((i) => { const bad = !i.checkValidity(); i.parentElement.classList.toggle('is-bad', bad); ok = ok && !bad; });
  if (!ok) return;
  const v = (n) => f.elements[n].value.trim();
  const body = `Hi Eighty Six Media,\n\nI'd like to talk about a project.\n\nName: ${v('first')} ${v('last')}\nEmail: ${v('email')}\nPhone: ${v('phone')}\nCity: ${v('city')}\n`;
  location.href = `mailto:ahlan@eightysixmedia.ae?subject=${encodeURIComponent('New enquiry from ' + v('first'))}&body=${encodeURIComponent(body)}`;
});

/* ---------- FAQ: animate open/close ---------- */
$$('.qa').forEach((d) => {
  const a = $('.qa__a', d);
  $('summary', d).addEventListener('click', (e) => {
    if (reduce || !window.gsap) return;
    e.preventDefault();
    if (d.open) gsap.to(a, { height: 0, duration: 0.6, ease: 'expo.out', onComplete: () => { d.open = false; a.style.height = ''; ScrollTrigger.refresh(); } });
    else { d.open = true; gsap.fromTo(a, { height: 0 }, { height: a.scrollHeight, duration: 0.8, ease: 'expo.out', onComplete: () => { a.style.height = ''; ScrollTrigger.refresh(); } }); }
  });
});

/* ---------- showreel video ---------- */
const reelVideo = $('.reel__slides video');
const reelFrame = $('.reel__frame'), playBtn = $('.reel__play');
let playing = !reduce, reelVisible = false;
// play only while the reel is on screen and not paused
function runReel() { if (reelVisible && playing) reelVideo.play().catch(() => {}); else reelVideo.pause(); }
new IntersectionObserver(([e]) => { reelVisible = e.isIntersecting; runReel(); }).observe(reelFrame);
// aria-pressed="false" means it is playing and the button offers Pause
function setPlay(on) {
  playing = on;
  playBtn.setAttribute('aria-pressed', String(!on));
  playBtn.setAttribute('aria-label', on ? 'Pause showreel' : 'Play showreel');
  $('span', playBtn).textContent = on ? 'Pause' : 'Play';
  reelFrame.dataset.cursor = on ? 'Pause' : 'Play';
  $('.cursor__label') && ($('.cursor__label').textContent = reelFrame.dataset.cursor);
  runReel();
}
setPlay(playing);
reelFrame.addEventListener('click', () => setPlay(!playing));

/* ---------- everything that moves ---------- */
if (reduce || !window.gsap || !window.lenis) {
  html.classList.remove('is-loading');
  $('.loader')?.remove();
} else {
  gsap.registerPlugin(ScrollTrigger);

  // site.js owns the smooth scroll (window.lenis); hold it still until the intro finishes
  const lenis = window.lenis;
  const intro = html.classList.contains('is-loading');
  if (intro) lenis.stop(); else $('.loader')?.remove();

  // loader → hero
  const count = { v: 0 };
  const num = $('.loader__num');
  gsap.set('.hero__title .mask > span', { yPercent: 110 });
  gsap.set(['.hero__tag', '.hero__foot', '.nav'], { autoAlpha: 0, y: 20 });
  gsap.set('.hero__media img', { scale: 1.3 });
  // without the loader the hero still rises in, timed to land as the page-transition curtain lifts
  const tl = gsap.timeline({ delay: !intro && html.classList.contains('pt-in') ? 0.35 : 0 });
  if (intro) tl
    .to(count, { v: 100, duration: 1.8, ease: 'power3.inOut', onUpdate: () => { num.textContent = Math.round(count.v); } })
    .to('.loader__mark, .loader__line', { autoAlpha: 0, duration: 0.4 }, '-=0.2')
    .to('.loader', { yPercent: -100, duration: 1.1, ease: 'expo.inOut' });
  tl.to('.hero__media img', { scale: 1, duration: 2.2, ease: 'expo.out' }, intro ? '<0.2' : 0)
    .to('.hero__title .mask > span', { yPercent: 0, duration: 1.3, ease: 'expo.out', stagger: 0.09 }, '<0.25')
    .to(['.hero__tag', '.nav', '.hero__foot'], { autoAlpha: 1, y: 0, duration: 1, ease: 'expo.out', stagger: 0.08 }, '<0.3')
    .add(() => {
      // drop the intro's inline transform on the nav, or it overrides the hide-on-scroll class
      gsap.set('.nav', { clearProps: 'transform,translate' });
      $('.loader')?.remove(); html.classList.remove('is-loading'); lenis.start(); ScrollTrigger.refresh();
    });

  // hero: the photo drifts slower than the page and the title sinks and fades before it can reach the nav
  gsap.to('.hero__media', { yPercent: 15, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero__inner', { yPercent: 35, autoAlpha: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: '45% top', scrub: true } });
  // the bottom row leaves first so the sinking title never passes over it
  gsap.fromTo('.hero__foot', { autoAlpha: 1 }, { autoAlpha: 0, ease: 'none', immediateRender: false, scrollTrigger: { trigger: '.hero', start: 'top top', end: '15% top', scrub: true } });

  // headings rise line by line
  $$('.reveal-lines').forEach((h) => gsap.from($$('.mask > span', h), { yPercent: 110, duration: 1.2, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: h, start: 'top 85%' } }));
  gsap.utils.toArray('.lede, .kicker, .reel__sub, .contact__live, .form, .post, .qa, .footer__cols > div, .footer__news > *').forEach((el) =>
    gsap.from(el, { y: 40, autoAlpha: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } }));

  const mm = gsap.matchMedia();
  mm.add('(min-width: 901px)', () => {
    // services: pinned horizontal track with parallax inside each card
    const track = $('.services__track');
    const dist = () => track.scrollWidth - innerWidth;
    const slide = gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: {
      trigger: '.services__pin', pin: true, anticipatePin: 1, scrub: 1, start: 'top top', end: () => '+=' + dist(), invalidateOnRefresh: true,
      onUpdate: (s) => gsap.set('.services__bar span', { scaleX: s.progress }) } });
    $$('.svc').forEach((c) => {
      gsap.fromTo($('.svc__img img', c), { xPercent: -12 }, { xPercent: 0, ease: 'none', scrollTrigger: { trigger: c, containerAnimation: slide, start: 'left right', end: 'right left', scrub: true } });
      gsap.from(c, { y: 80, rotate: 2, ease: 'none', scrollTrigger: { trigger: c, containerAnimation: slide, start: 'left 110%', end: 'left 80%', scrub: true } }); // the last card stops at ~65-70% of the screen, so it must land before that
    });

    // showreel: the small frame opens to the whole screen while the words part
    // The zoom starts while the section is still scrolling in and carries on through the pin, so the
    // motion never stops dead at the pin point (that stop + anticipatePin's early snap was the "hit").
    const PIN = 1.4; // pinned length, in screen heights
    ScrollTrigger.create({ trigger: '.reel__pin', pin: true, start: 'top top', end: () => '+=' + innerHeight * PIN, invalidateOnRefresh: true });
    gsap.timeline({ scrollTrigger: { trigger: '.reel__pin', scrub: 1.2, start: 'top 75%', end: () => '+=' + innerHeight * (0.75 + PIN), invalidateOnRefresh: true } })
      .to('.reel__frame', { '--iy': '0%', '--ix': '0%', '--ir': '0px', ease: 'sine.inOut', duration: 1 }, 0)
      .fromTo('.reel__slides', { scale: 1.18 }, { scale: 1, ease: 'sine.out', duration: 1 }, 0)
      .to('.reel__w--l', { xPercent: -60, autoAlpha: 0, ease: 'power1.in', duration: 0.45 }, 0.3)
      .to('.reel__w--r', { xPercent: 60, autoAlpha: 0, ease: 'power1.in', duration: 0.45 }, 0.3)
      .to('.reel__head', { autoAlpha: 0, y: -30, ease: 'none', duration: 0.25 }, 0.32)
      .from('.reel__play', { scale: 0.4, ease: 'power2.out', duration: 0.5 }, 0.4);

    // footer: the wordmark rises into place
    gsap.from('.footer__word img', { yPercent: 100, ease: 'none', scrollTrigger: { trigger: '.footer__word', start: 'top bottom', end: 'bottom 95%', scrub: true } });
  });

  // contact photo parallax
  gsap.fromTo('.contact__img img', { yPercent: -10 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.contact__card', scrub: true } });
  // insights images open as they arrive
  $$('.post__img').forEach((p) => gsap.from(p, { clipPath: 'inset(100% 0 0 0 round 20px)', duration: 1.4, ease: 'expo.inOut', scrollTrigger: { trigger: p, start: 'top 85%' } }));

  // logo marquees: always drifting, speed follows your scroll
  const rows = $$('.marquee').map((m) => ({ el: $('.marquee__track', m), dir: +m.dataset.dir, x: 0 }));
  gsap.ticker.add(() => {
    const boost = 1 + Math.min(Math.abs(lenis.velocity) * 0.25, 8);
    rows.forEach((r) => {
      const w = r.el.scrollWidth / 2; if (!w) return;
      r.x = (r.x + r.dir * 0.6 * boost) % w;
      gsap.set(r.el, { x: r.dir < 0 ? r.x : r.x - w });
    });
  });

  // refresh pins once every picture has its size
  addEventListener('load', () => ScrollTrigger.refresh());
}

