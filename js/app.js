// Main application logic: i18n, interactive portrait, letter composer & WhatsApp handoff

(function () {
  const HARITH_WA = '60198825970';
  const LANG_KEY = 'harith_lang';

  let currentLang = localStorage.getItem(LANG_KEY) === 'en' ? 'en' : 'ms';
  let selectedTopic = 'lain';
  let lastSubmittedLetter = null;
  let meadowHandle = null;
  let portraitBubbleIdx = 0;

  function t(path) {
    const dict = window.HARITH_I18N[currentLang] || window.HARITH_I18N.ms;
    return path.split('.').reduce((acc, key) => (acc ? acc[key] : undefined), dict);
  }

  function showToast(message) {
    const toast = document.getElementById('pxToast');
    const text = document.getElementById('pxToastText');
    if (!toast || !text) return;
    text.textContent = message;
    toast.classList.remove('hidden');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => toast.classList.add('hidden'), 2600);
  }

  function copyText(value) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(value).then(() => showToast(t('toast.copied')));
    } else {
      const ta = document.createElement('textarea');
      ta.value = value;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      showToast(t('toast.copied'));
    }
  }

  function updatePortraitBubble() {
    const bubbleText = document.getElementById('portraitBubbleText');
    const list = t('listener.portraitBubbles');
    if (bubbleText && Array.isArray(list) && list.length) {
      bubbleText.textContent = list[portraitBubbleIdx % list.length];
    }
  }

  function applyLanguage(lang) {
    currentLang = lang === 'en' ? 'en' : 'ms';
    localStorage.setItem(LANG_KEY, currentLang);
    document.documentElement.lang = currentLang;
    document.title = t('pageTitle');

    document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.langBtn === currentLang));
    });

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const val = t(el.dataset.i18n);
      if (typeof val === 'string') el.textContent = val;
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const val = t(el.dataset.i18nPlaceholder);
      if (typeof val === 'string') el.placeholder = val;
    });

    if (meadowHandle) meadowHandle.refreshBubble();
    updatePortraitBubble();

    const menuBtn = document.getElementById('mobileMenuBtn');
    if (menuBtn) {
      const isOpen = menuBtn.getAttribute('aria-expanded') === 'true';
      const label = menuBtn.querySelector('span');
      if (label) label.textContent = isOpen ? t('nav.closeMenu') : t('nav.menu');
    }

    if (lastSubmittedLetter && !document.getElementById('handoffPanel').classList.contains('hidden')) {
      updateHandoffLinks(lastSubmittedLetter);
    }
  }

  function updateHandoffLinks(letter) {
    const topicLabel = t(`topics.${letter.topic}`) || letter.topic;

    const waText = [
      t('handoff.waIntro'),
      '',
      `${t('handoff.waCodeLabel')}: ${letter.id}`,
      `${t('handoff.waNameLabel')}: ${letter.name} (${letter.wa})`,
      `${t('handoff.waTopicLabel')}: ${topicLabel}`,
      '',
      `"${letter.msg}"`,
    ].join('\n');

    const waHref = `https://wa.me/${HARITH_WA}?text=${encodeURIComponent(waText)}`;
    document.getElementById('sendWhatsappBtn').href = waHref;
    document.getElementById('copyWaTextBtn').onclick = () => copyText(waText);
  }

  function initPortraitInteraction() {
    const card = document.getElementById('harithPortraitCard');
    const trigger = document.getElementById('portraitInteractiveTrigger');
    if (!card || !trigger) return;

    function pulseBubble() {
      portraitBubbleIdx += 1;
      updatePortraitBubble();
      card.classList.remove('is-popped');
      void card.offsetWidth;
      card.classList.add('is-popped');
    }

    trigger.addEventListener('click', pulseBubble);
    updatePortraitBubble();
  }

  function initComposer() {
    const form = document.getElementById('letterForm');
    const handoffPanel = document.getElementById('handoffPanel');
    const errBox = document.getElementById('formError');
    const msgInput = document.getElementById('letterMessage');
    const counter = document.getElementById('charCounter');

    document.querySelectorAll('#topicChips .topic-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        selectedTopic = chip.dataset.topic;
        document.querySelectorAll('#topicChips .topic-chip').forEach((c) => {
          c.setAttribute('aria-pressed', String(c === chip));
        });
      });
    });

    msgInput.addEventListener('input', () => {
      counter.textContent = `${msgInput.value.length} / 2000`;
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      errBox.classList.add('hidden');

      const name = document.getElementById('visitorName').value.trim();
      const rawWa = document.getElementById('visitorWhatsapp').value.trim();
      const wa = window.HarithCodec.normalizeWhatsapp(rawWa);
      const msg = msgInput.value.trim();

      if (!name) {
        errBox.textContent = t('write.errName');
        errBox.classList.remove('hidden');
        document.getElementById('visitorName').focus();
        return;
      }
      if (wa.length < 9) {
        errBox.textContent = t('write.errWa');
        errBox.classList.remove('hidden');
        document.getElementById('visitorWhatsapp').focus();
        return;
      }
      if (msg.length < 10) {
        errBox.textContent = t('write.errMsg');
        errBox.classList.remove('hidden');
        msgInput.focus();
        return;
      }

      const letter = window.HarithCodec.saveLetter({
        id: window.HarithCodec.generateCode(),
        name,
        wa,
        topic: selectedTopic,
        msg,
        createdAt: new Date().toISOString(),
      });

      lastSubmittedLetter = letter;
      document.getElementById('generatedCode').textContent = letter.id;
      document.getElementById('copyCodeBtn').onclick = () => copyText(letter.id);
      updateHandoffLinks(letter);

      form.classList.add('hidden');
      handoffPanel.classList.remove('hidden');
    });

    document.getElementById('writeAnotherBtn').addEventListener('click', () => {
      form.reset();
      selectedTopic = 'lain';
      document.querySelectorAll('#topicChips .topic-chip').forEach((chip) => {
        chip.setAttribute('aria-pressed', String(chip.dataset.topic === 'lain'));
      });
      counter.textContent = '0 / 2000';
      errBox.classList.add('hidden');
      handoffPanel.classList.add('hidden');
      form.classList.remove('hidden');
    });
  }

  function initMobileDrawer() {
    const btn = document.getElementById('mobileMenuBtn');
    const drawer = document.getElementById('mobileDrawer');
    if (!btn || !drawer) return;

    function setOpen(open) {
      drawer.classList.toggle('hidden', !open);
      drawer.setAttribute('aria-hidden', String(!open));
      btn.setAttribute('aria-expanded', String(open));
      btn.querySelector('span').textContent = open ? t('nav.closeMenu') : t('nav.menu');
      document.body.style.overflow = open ? 'hidden' : '';
    }

    btn.addEventListener('click', () => {
      const isOpen = btn.getAttribute('aria-expanded') === 'true';
      setOpen(!isOpen);
    });

    drawer.querySelectorAll('[data-drawer-link]').forEach((link) => {
      link.addEventListener('click', () => setOpen(false));
    });
  }

  function init() {
    window.HarithMeadow.drawSkyValley();
    window.HarithMeadow.drawSunsetValley();
    meadowHandle = window.HarithMeadow.initInteractiveMeadow(() => t('hero.bubbles'));

    document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
      btn.addEventListener('click', () => applyLanguage(btn.dataset.langBtn));
    });

    initMobileDrawer();
    initPortraitInteraction();
    initComposer();
    applyLanguage(currentLang);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
