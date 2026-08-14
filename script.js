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
  timezoneOffset: '+03:00', // Jordan local time (UTC+3) — keeps the countdown correct for guests in any timezone

  eyebrowText: 'بكل الحب والامتنان',
  invitationText: 'يسعدنا دعوتكم لحضور حفل زفافنا',
  weddingPhrase: 'جنة الأطفال منازلهم',
  closingText: 'بكل الشوق ننتظر حضوركم',

  location: {
    venue: 'قاعات روز جولد',
    city: 'عمّان، الأردن',
    mapUrl: 'https://maps.app.goo.gl/MqDcECwjTogkKe5HA?g_st=ic'
  }
};

/* Full ISO datetime the countdown targets, anchored to Jordan time regardless
   of the visitor's own timezone. Change weddingData.date / .time above. */
const weddingDateTime = `${weddingData.date}T${weddingData.time}:00${weddingData.timezoneOffset}`;

/* "20:00" -> "8:00 مساءً" */
function formatArabicTime(time24) {
  const [hours, minutes] = time24.split(':').map(Number);
  const period = hours >= 12 ? 'مساءً' : 'صباحاً';
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${hour12}:${String(minutes).padStart(2, '0')} ${period}`;
}

/* ============================================================
   RENDER — populate DOM from weddingData
   ============================================================ */

function renderInvitation() {
  document.getElementById('groom-name').textContent = weddingData.groom;
  document.getElementById('bride-name').textContent = weddingData.bride;
  document.getElementById('invitation-text').textContent = weddingData.invitationText;
  document.getElementById('opening-seal-initials').textContent = weddingData.initials;

  // Read the calendar date directly from weddingData.date (not the timezone-shifted
  // Date object) so the displayed day/month/year can't drift for visitors in other timezones.
  const [year, month, day] = weddingData.date.split('-').map(Number);
  document.getElementById('details-date').textContent = `${day} / ${month} / ${year}`;
  document.getElementById('details-day').textContent = weddingData.day;
  document.getElementById('details-time').textContent = formatArabicTime(weddingData.time);
  document.getElementById('details-phrase').textContent = weddingData.weddingPhrase;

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
   OPENING SOUND
   Plays zfah.mp4 (project root) on open. Triggered from a real
   click/keypress, so it isn't blocked by autoplay restrictions.
   ============================================================ */

function playOpeningSound() {
  const audio = document.getElementById('opening-sound');
  if (!audio) return;
  audio.currentTime = 0;
  audio.play().catch(() => {
    // Playback blocked/unavailable — opening still works without sound.
  });
}

/* ============================================================
   OPENING SCREEN INTERACTION
   ============================================================ */

function initOpeningScreen() {
  const trigger = document.getElementById('opening-trigger');
  const openingScreen = document.getElementById('opening-screen');
  const invitation = document.getElementById('invitation');

  document.body.classList.add('no-scroll');

  let opened = false;

  function openInvitation() {
    if (opened) return;
    opened = true;

    playOpeningSound();

    // 1) wax seal press/recoil, 2) flap opens + card peeks + seal pops away,
    // 3) whole envelope shrinks/fades, 4) landing page fades in.
    trigger.classList.add('pressing');

    setTimeout(() => {
      trigger.classList.remove('pressing');
      trigger.classList.add('opened');
    }, 260);

    setTimeout(() => {
      openingScreen.classList.add('hidden');
      document.body.classList.remove('no-scroll');

      invitation.hidden = false;
      // force reflow so the fade-in animation reliably plays
      void invitation.offsetWidth;
      invitation.classList.add('show');

      revealHeroImmediately();
    }, 2020);

    setTimeout(() => {
      openingScreen.remove();
    }, 3000);
  }

  trigger.addEventListener('click', openInvitation);
  trigger.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openInvitation();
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
  initOpeningScreen();
  initScrollReveal();
});
