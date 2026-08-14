'use strict';

/* ============================================================
   WEDDING DATA
   Edit this object to reuse the template for a different wedding.
   ============================================================ */

const weddingData = {
  groom: 'فارس',
  bride: 'إسراء',
  initials: 'ف & إ',

  date: '2026-08-23',
  day: 'الأحد',
  time: '20:00',
  timezoneOffset: '+03:00', // Jordan local time (UTC+3)

  eyebrowText: 'بكل الحب والامتنان',
  invitationText: 'يسعدنا دعوتكم لحضور حفل زفافنا',
  closingText: 'بكل الشوق ننتظر حضوركم',

  events: [
    {
      title: 'استقبال الضيوف',
      time: '8:00',
      period: 'مساءً',
      icon: 'heart'
    },
    {
      title: 'حفل العشاء',
      time: '8:00',
      period: 'مساءً',
      icon: 'dinner'
    },
    {
      title: 'الزفاف',
      time: '8:00',
      period: 'مساءً',
      icon: 'rings'
    }
  ],

  location: {
    venue: 'قاعات روز جولد',
    city: 'عمّان، الأردن',
    mapUrl: 'https://maps.app.goo.gl/MqDcECwjTogkKe5HA?g_st=ic'
  }
};

/* Full ISO datetime the countdown targets, anchored to Jordan time regardless
   of the visitor's own timezone. Change weddingData.date / .time above. */
const weddingDateTime = `${weddingData.date}T${weddingData.time}:00${weddingData.timezoneOffset}`;

/* "20:00" -> "الساعة 8:00 مساءً" */
function formatArabicTime(time24) {
  const [hours, minutes] = time24.split(':').map(Number);
  const period = hours >= 12 ? 'مساءً' : 'صباحاً';
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;
  return `الساعة ${hour12}:${String(minutes).padStart(2, '0')} ${period}`;
}

/* ============================================================
   SMALL ICON LIBRARY (used inside program cards)
   ============================================================ */

const ICONS = {
  heart: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 21s-7.5-4.6-10-9.3C0.3 8.4 2 5 5.4 5c2 0 3.5 1.1 4.6 2.7C11.1 6.1 12.6 5 14.6 5 18 5 19.7 8.4 22 11.7 19.5 16.4 12 21 12 21z"/></svg>',
  dinner: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M8.1 13.34l2.83-2.83L3.91 3.5c-1.56 1.56-1.56 4.09 0 5.66l4.19 4.18zm6.78-1.81c1.53.71 3.68.21 5.27-1.38 1.91-1.91 2.28-4.65.81-6.12-1.46-1.46-4.2-1.1-6.12.81-1.59 1.59-2.09 3.74-1.38 5.27L3.7 19.87l1.41 1.41L12 14.41l6.88 6.88 1.41-1.41L13.41 13l1.47-1.47z"/></svg>',
  rings: '<svg viewBox="0 0 24 24"><circle cx="9" cy="15" r="5" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="15" cy="15" r="5" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>'
};

/* ============================================================
   RENDER — populate DOM from weddingData
   ============================================================ */

function renderInvitation() {
  document.getElementById('groom-name').textContent = weddingData.groom;
  document.getElementById('bride-name').textContent = weddingData.bride;
  document.getElementById('invitation-text').textContent = weddingData.invitationText;
  document.getElementById('date-weekday').textContent = `يوم ${weddingData.day}`;
  document.getElementById('date-time').textContent = formatArabicTime(weddingData.time);
  document.getElementById('wax-seal-initials').textContent = weddingData.initials;

  // Read the calendar date directly from weddingData.date (not the timezone-shifted
  // Date object) so the displayed day/month can't drift for visitors in other timezones.
  const [, month, day] = weddingData.date.split('-');
  document.getElementById('date-day').textContent = Number(day);
  document.getElementById('date-month').textContent = Number(month);

  const eventsList = document.getElementById('events-list');
  eventsList.innerHTML = weddingData.events.map((ev) => `
    <div class="event-card">
      <div class="event-icon">${ICONS[ev.icon] || ICONS.heart}</div>
      <p class="event-title">${ev.title}</p>
      <div class="event-time">
        <span class="event-time-num">${ev.time}</span>
        <span class="event-time-period">${ev.period}</span>
      </div>
    </div>
  `).join('');

  document.getElementById('location-venue').textContent = weddingData.location.venue;
  document.getElementById('location-city').textContent = weddingData.location.city;
  document.getElementById('map-button').href = weddingData.location.mapUrl;

  const footerText = document.querySelector('.invitation-footer p');
  if (footerText) footerText.textContent = weddingData.closingText;
}

/* ============================================================
   COUNTDOWN
   ============================================================ */

function startCountdown() {
  const target = new Date(weddingDateTime).getTime();

  const daysEl = document.getElementById('count-days');
  const hoursEl = document.getElementById('count-hours');
  const minutesEl = document.getElementById('count-minutes');
  const secondsEl = document.getElementById('count-seconds');

  const setValue = (el, value) => {
    const text = String(Math.max(0, value)).padStart(2, '0');
    if (el.textContent !== text) {
      el.textContent = text;
      el.classList.remove('pulse');
      // restart animation
      void el.offsetWidth;
      el.classList.add('pulse');
    }
  };

  let timerId;

  function tick() {
    const now = Date.now();
    const diff = target - now;

    if (diff <= 0) {
      setValue(daysEl, 0);
      setValue(hoursEl, 0);
      setValue(minutesEl, 0);
      setValue(secondsEl, 0);
      clearInterval(timerId);
      return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    setValue(daysEl, days);
    setValue(hoursEl, hours);
    setValue(minutesEl, minutes);
    setValue(secondsEl, seconds);
  }

  tick();
  timerId = setInterval(tick, 1000);
}

/* ============================================================
   ENVELOPE OPEN INTERACTION
   ============================================================ */

function initEnvelope() {
  const envelope = document.getElementById('envelope');
  const envelopeScreen = document.getElementById('envelope-screen');
  const invitation = document.getElementById('invitation');

  document.body.classList.add('no-scroll');

  let opened = false;

  function openEnvelope() {
    if (opened) return;
    opened = true;

    // 1) wax seal press/recoil, 2) flap opens + card peeks + seal pops away,
    // 3) whole envelope shrinks/fades, 4) landing page fades in.
    envelope.classList.add('pressing');

    setTimeout(() => {
      envelope.classList.remove('pressing');
      envelope.classList.add('opened');
    }, 260);

    setTimeout(() => {
      envelopeScreen.classList.add('hidden');
      document.body.classList.remove('no-scroll');

      invitation.hidden = false;
      // force reflow so the fade-in animation reliably plays
      void invitation.offsetWidth;
      invitation.classList.add('show');

      revealHeroImmediately();
    }, 2020);

    setTimeout(() => {
      envelopeScreen.remove();
    }, 3000);
  }

  envelope.addEventListener('click', openEnvelope);
  envelope.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openEnvelope();
    }
  });
}

function revealHeroImmediately() {
  const hero = document.getElementById('hero');
  if (hero) hero.classList.add('in-view');
}

/* ============================================================
   SCROLL REVEAL
   ============================================================ */

function initScrollReveal() {
  const revealEls = document.querySelectorAll('.reveal');

  if (!('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('in-view'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.18, rootMargin: '0px 0px -40px 0px' });

  revealEls.forEach((el) => observer.observe(el));
}

/* ============================================================
   INIT
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  renderInvitation();
  startCountdown();
  initEnvelope();
  initScrollReveal();
});
