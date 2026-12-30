/* =========================================================
   HELLO 2027 — Interactive Wish Jar
   Fold glowing paper star-notes, drop them into the glass jar,
   shake the jar to draw a random wish, persisted in localStorage.
   ========================================================= */

(function (global) {
  'use strict';

  const STORAGE_KEY = 'hello2027_wishjar_v1';

  const DEFAULT_JAR_WISHES = [
    { id: 'j1', text: 'Build something creative that makes people smile.', color: 'gold', from: 'Aarohi' },
    { id: 'j2', text: 'Stay healthy, sleep well, and laugh louder in 2027.', color: 'rose', from: 'Aarav' },
    { id: 'j3', text: 'Travel somewhere new under an open starry sky.', color: 'sky', from: 'Diya' },
    { id: 'j4', text: 'Master one skill deeply without rushing the journey.', color: 'amber', from: 'Vishwa' },
    { id: 'j5', text: 'Keep grateful hearts close around every milestone.', color: 'gold', from: 'Meera' },
  ];

  function loadJar() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : DEFAULT_JAR_WISHES;
    } catch (_e) {
      return DEFAULT_JAR_WISHES;
    }
  }

  function saveJar(list) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); } catch (_e) {}
  }

  function initWishJar(hooks) {
    const notify = (hooks && hooks.notify) || (() => {});
    const celebrate = (hooks && hooks.celebrate) || (() => {});

    const jarWrap = document.getElementById('wishJarWrap');
    const pile = document.getElementById('jarNotesPile');
    const form = document.getElementById('jarForm');
    const textInput = document.getElementById('jarWishInput');
    const fromInput = document.getElementById('jarFromInput');
    const countLabel = document.getElementById('jarCountLabel');
    const shakeBtn = document.getElementById('jarShakeBtn');
    const clearBtn = document.getElementById('jarResetBtn');
    const colorChips = document.querySelectorAll('[data-jar-color]');
    const pickedCard = document.getElementById('pickedWishCard');
    const pickedText = document.getElementById('pickedWishText');
    const pickedFrom = document.getElementById('pickedWishFrom');

    if (!jarWrap || !pile || !form) return;

    let selectedColor = 'gold';
    let wishes = loadJar();

    function renderPile(dropLast) {
      const visible = wishes.slice(-20);
      pile.innerHTML = '';
      visible.forEach((item, idx) => {
        const note = document.createElement('div');
        note.className = `jar-star-note note-${item.color || 'gold'}`;
        const row = Math.floor(idx / 5);
        const col = idx % 5;
        const left = 14 + col * 32 + ((row % 2) * 10) + ((idx * 7) % 12) - 5;
        const bottom = 10 + row * 24 + ((idx * 5) % 9);
        const rot = ((idx * 23) % 44) - 22;

        note.style.left = `${Math.max(8, Math.min(168, left))}px`;
        note.style.bottom = `${Math.min(180, bottom)}px`;
        note.style.setProperty('--rot', `${rot}deg`);
        note.style.transform = `rotate(${rot}deg)`;
        note.textContent = '✦';

        if (dropLast && idx === visible.length - 1) {
          note.classList.add('is-dropping');
        }
        pile.appendChild(note);
      });

      if (countLabel) {
        countLabel.textContent = `${wishes.length} ${wishes.length === 1 ? 'WISH' : 'WISHES'} INSIDE`;
      }
      saveJar(wishes);
    }

    colorChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        selectedColor = chip.getAttribute('data-jar-color');
        colorChips.forEach((c) => c.classList.toggle('is-active', c === chip));
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = textInput.value.trim();
      if (!text) {
        notify('Write a little wish to fold into the jar.', 'error');
        return;
      }
      wishes.push({
        id: 'j_' + Date.now(),
        text,
        color: selectedColor,
        from: fromInput.value.trim() || 'Secret Wish',
      });
      textInput.value = '';
      renderPile(true);
      celebrate(jarWrap);
      notify('Your wish is safely folded inside the 2027 jar ✦');
    });

    shakeBtn.addEventListener('click', () => {
      if (!wishes.length) {
        notify('The jar is empty — drop a wish inside first!', 'error');
        return;
      }
      jarWrap.classList.remove('is-shaking');
      void jarWrap.offsetWidth;
      jarWrap.classList.add('is-shaking');

      setTimeout(() => {
        const chosen = wishes[Math.floor(Math.random() * wishes.length)];
        pickedText.textContent = `“${chosen.text}”`;
        pickedFrom.textContent = `— ${chosen.from} · 2027 WISH JAR`;
        pickedCard.hidden = false;
        celebrate(shakeBtn);
      }, 420);
    });

    clearBtn.addEventListener('click', () => {
      wishes = [...DEFAULT_JAR_WISHES];
      pickedCard.hidden = true;
      renderPile(false);
      notify('Wish jar refreshed with curated wishes.');
    });

    renderPile(false);
  }

  global.initWishJar = initWishJar;
})(window);
