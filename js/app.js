// Main application logic: i18n, Book & Quill letter submission, WhatsApp handoff, #desk & #surat routing

(function () {
  const HARITH_WA = '60198825970';
  const LANG_KEY = 'harith_lang';

  let currentLang = localStorage.getItem(LANG_KEY) === 'en' ? 'en' : 'ms';
  let selectedTopic = 'lain';
  let activeDeskLetter = null;
  let lastSubmittedLetter = null;
  let meadowHandle = null;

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
    renderLocalInbox();
    if (!document.getElementById('desk').classList.contains('hidden')) {
      renderDeskList();
    }
    if (lastSubmittedLetter && !document.getElementById('handoffPanel').classList.contains('hidden')) {
      updateHandoffLinks(lastSubmittedLetter);
    }
  }

  function buildBaseUrl() {
    return window.location.origin === 'null'
      ? window.location.href.split('#')[0]
      : window.location.origin + window.location.pathname;
  }

  function updateHandoffLinks(letter) {
    const deskToken = window.HarithCodec.encodePayload({
      id: letter.id,
      name: letter.name,
      wa: letter.wa,
      topic: letter.topic,
      msg: letter.msg,
      at: letter.createdAt,
    });
    const deskUrl = buildBaseUrl() + '#desk=' + deskToken;

    const waText = [
      t('handoff.waIntro'),
      '',
      `${t('handoff.waCodeLabel')}: ${letter.id}`,
      `${t('handoff.waNameLabel')}: ${letter.name} (${letter.wa})`,
      '',
      `"${letter.msg}"`,
      '',
      `${t('handoff.waReplyLinkLabel')}:`,
      deskUrl,
    ].join('\n');

    const waHref = `https://wa.me/${HARITH_WA}?text=${encodeURIComponent(waText)}`;
    document.getElementById('sendWhatsappBtn').href = waHref;
    document.getElementById('copyWaTextBtn').onclick = () => copyText(waText);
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
        return;
      }
      if (wa.length < 9) {
        errBox.textContent = t('write.errWa');
        errBox.classList.remove('hidden');
        return;
      }
      if (msg.length < 10) {
        errBox.textContent = t('write.errMsg');
        errBox.classList.remove('hidden');
        return;
      }

      const letter = window.HarithCodec.saveLetter({
        id: window.HarithCodec.generateCode(),
        name,
        wa,
        topic: selectedTopic,
        msg,
        createdAt: new Date().toISOString(),
        reply: '',
        repliedAt: '',
      });

      lastSubmittedLetter = letter;
      document.getElementById('generatedCode').textContent = letter.id;
      document.getElementById('copyCodeBtn').onclick = () => copyText(letter.id);
      updateHandoffLinks(letter);

      form.classList.add('hidden');
      handoffPanel.classList.remove('hidden');
      renderLocalInbox();
      renderDeskList();
    });

    document.getElementById('writeAnotherBtn').addEventListener('click', () => {
      form.reset();
      counter.textContent = '0 / 2000';
      errBox.classList.add('hidden');
      handoffPanel.classList.add('hidden');
      form.classList.remove('hidden');
    });
  }

  function openLetterReader(letter) {
    const card = document.getElementById('letterReaderCard');
    const title = document.getElementById('readerWindowTitle');
    const meta = document.getElementById('readerMeta');
    const body = document.getElementById('readerReplyBody');
    const orig = document.getElementById('readerOriginalBody');

    const dateStr = letter.repliedAt
      ? new Date(letter.repliedAt).toLocaleDateString(currentLang === 'en' ? 'en-MY' : 'ms-MY', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        })
      : '';

    title.textContent = `${letter.id.toLowerCase()}.letter`;
    meta.textContent = `${t('reader.forName')} ${letter.name}${dateStr ? ' · ' + dateStr : ''}`;
    body.textContent = letter.reply || t('read.pendingReply');
    orig.textContent = letter.msg || '';

    card.classList.remove('hidden');
    card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function renderLocalInbox() {
    const container = document.getElementById('localLettersList');
    if (!container) return;
    const list = window.HarithCodec.listLetters();
    container.innerHTML = '';

    list.slice(0, 4).forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'recent-item px-frame px-frame--thin px-corners';
      btn.innerHTML = `
        <span style="display:flex;justify-content:space-between;align-items:center;gap:10px;width:100%;background:var(--color-paper);padding:8px 10px" class="px-corners">
          <span class="font-pixel" style="font-size:19px">${item.id} · ${escapeHtml(item.name)}</span>
          <span class="px-badge ${item.reply ? 'px-badge--grass' : ''} px-corners-2" style="font-size:15px;padding:4px 9px">
            ${item.reply ? t('read.replied') : t('read.waiting')}
          </span>
        </span>
      `;
      btn.addEventListener('click', () => openLetterReader(item));
      container.appendChild(btn);
    });
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function initReader() {
    document.getElementById('lookupForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const code = document.getElementById('lookupCodeInput').value.trim();
      if (!code) return;
      const found = window.HarithCodec.getLetter(code);
      if (!found) {
        showToast(t('read.notFound'));
        return;
      }
      openLetterReader(found);
    });

    document.getElementById('loadDemoReplyBtn').addEventListener('click', () => {
      const sample =
        currentLang === 'en'
          ? {
              id: 'HRT-DEMO',
              name: 'Aiman',
              msg: "Harith, lately I feel like I'm falling behind my friends in college and my parents expect a lot from me. I'm tired of pretending everything is fine.",
              reply:
                "Hey Aiman,\n\nThank you for trusting me with what you've been carrying. Being the one everyone assumes is 'doing fine' is exhausting, especially when you're quietly comparing your pace to everyone else around you.\n\nTake a breath tonight. Everyone's timeline unfolds differently, and feeling tired doesn't mean you're failing—it means you've been trying hard for a long time without resting.\n\nTake one small step tomorrow, just for yourself. You're doing better than you think.\n\nWarm regards,\nHarith",
              repliedAt: new Date().toISOString(),
            }
          : {
              id: 'HRT-DEMO',
              name: 'Aiman',
              msg: 'Harith, akhir-akhir ni saya rasa macam tertinggal jauh berbanding kawan-kawan lain di kolej, dan keluarga pula letak harapan tinggi. Penat nak berlakon semuanya okay.',
              reply:
                'Hai Aiman,\n\nTerima kasih sebab sudi berkongsi apa yang kamu pendam selama ini. Penat kan bila semua orang sangka kita sentiasa kuat, sedangkan dalam diam kita cuma cuba bertahan?\n\nMalam ni, tarik nafas perlahan-lahan. Garis masa setiap orang berbeza—rasa penat tidak bermakna kamu gagal, ia cuma tanda kamu sudah lama berusaha tanpa rehat yang cukup.\n\nAmbil satu langkah kecil esok untuk diri sendiri dahulu. Kamu jauh lebih kuat daripada apa yang kamu sangka.\n\nSalam ikhlas,\nHarith',
              repliedAt: new Date().toISOString(),
            };

      openLetterReader(sample);
      showToast(t('toast.demoLoaded'));
    });

    document.getElementById('closeReaderBtn').addEventListener('click', () => {
      document.getElementById('letterReaderCard').classList.add('hidden');
    });
  }

  function selectDeskLetter(letter) {
    activeDeskLetter = letter;
    document.getElementById('deskEmptyState').classList.add('hidden');
    document.getElementById('deskComposer').classList.remove('hidden');
    document.getElementById('deskSenderName').textContent = letter.name;
    document.getElementById('deskSenderMeta').textContent = `WhatsApp: ${letter.wa}`;
    document.getElementById('deskLetterCode').textContent = letter.id;
    document.getElementById('deskIncomingText').textContent = letter.msg;
    document.getElementById('deskReplyInput').value = letter.reply || '';

    const readyBox = document.getElementById('deskReplyReady');
    if (letter.reply) {
      updateDeskReadyLinks(letter);
      readyBox.classList.remove('hidden');
    } else {
      readyBox.classList.add('hidden');
    }
    renderDeskList();
  }

  function updateDeskReadyLinks(letter) {
    const token = window.HarithCodec.encodePayload({
      id: letter.id,
      name: letter.name,
      msg: letter.msg,
      reply: letter.reply,
      repliedAt: letter.repliedAt,
    });
    const suratUrl = buildBaseUrl() + '#surat=' + token;
    const prefix = t('desk.waReplyPrefix').replace('{name}', letter.name);
    const waMsg = `${prefix}\n\n${suratUrl}`;
    const targetWa = window.HarithCodec.normalizeWhatsapp(letter.wa);

    document.getElementById('deskSendVisitorWaBtn').href = `https://wa.me/${targetWa}?text=${encodeURIComponent(waMsg)}`;
    document.getElementById('deskCopyReplyUrlBtn').onclick = () => copyText(suratUrl);
    document.getElementById('deskPreviewReplyBtn').onclick = () => {
      openLetterReader(letter);
      document.getElementById('balasan').scrollIntoView({ behavior: 'smooth' });
    };
  }

  function renderDeskList() {
    const box = document.getElementById('deskInboxList');
    if (!box) return;
    const items = window.HarithCodec.listLetters();
    box.innerHTML = '';

    if (!items.length) {
      box.innerHTML = `<div style="font-size:14px;color:var(--color-ink-soft)">—</div>`;
      return;
    }

    items.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'desk-inbox-item px-corners';
      const isCurrent = activeDeskLetter && activeDeskLetter.id === item.id;
      btn.setAttribute('aria-current', String(Boolean(isCurrent)));
      btn.innerHTML = `
        <div class="desk-item-top">
          <span>${escapeHtml(item.name)}</span>
          <span style="font-size:15px">${item.reply ? t('desk.statusReplied') : t('desk.statusNew')}</span>
        </div>
        <div class="desk-item-sub">${item.id} · ${escapeHtml(item.msg)}</div>
      `;
      btn.addEventListener('click', () => selectDeskLetter(item));
      box.appendChild(btn);
    });
  }

  function openDesk(scrollIntoView = true) {
    const desk = document.getElementById('desk');
    desk.classList.remove('hidden');
    renderDeskList();
    if (!activeDeskLetter) {
      const list = window.HarithCodec.listLetters();
      if (list.length) selectDeskLetter(list[0]);
    }
    if (scrollIntoView) {
      desk.scrollIntoView({ behavior: 'smooth' });
    }
  }

  function initDesk() {
    document.getElementById('openDeskFooterBtn').addEventListener('click', () => {
      openDesk(true);
      showToast(t('toast.deskOpened'));
    });

    document.getElementById('drawerDeskLink').addEventListener('click', () => {
      openDesk(true);
    });

    document.getElementById('closeDeskBtn').addEventListener('click', () => {
      document.getElementById('desk').classList.add('hidden');
    });

    document.getElementById('generateReplyLinkBtn').addEventListener('click', () => {
      if (!activeDeskLetter) return;
      const replyText = document.getElementById('deskReplyInput').value.trim();
      if (!replyText) {
        showToast(t('desk.errEmptyReply'));
        return;
      }

      const updated = window.HarithCodec.saveReply(activeDeskLetter.id, replyText) || {
        ...activeDeskLetter,
        reply: replyText,
        repliedAt: new Date().toISOString(),
      };
      activeDeskLetter = updated;
      updateDeskReadyLinks(updated);
      document.getElementById('deskReplyReady').classList.remove('hidden');
      renderDeskList();
      renderLocalInbox();
      showToast(t('toast.replySaved'));
    });
  }

  function handleHashRoute() {
    const hash = window.location.hash || '';
    if (hash.startsWith('#desk=')) {
      const token = hash.slice(6);
      const data = window.HarithCodec.decodePayload(token);
      if (data && data.msg) {
        const saved = window.HarithCodec.saveLetter({
          id: data.id || window.HarithCodec.generateCode(),
          name: data.name || 'Anon',
          wa: data.wa || '',
          topic: data.topic || 'lain',
          msg: data.msg,
          createdAt: data.at || new Date().toISOString(),
          reply: '',
          repliedAt: '',
        });
        openDesk(true);
        selectDeskLetter(saved);
      } else {
        openDesk(true);
      }
    } else if (hash === '#desk') {
      openDesk(true);
    } else if (hash.startsWith('#surat=')) {
      const token = hash.slice(7);
      const data = window.HarithCodec.decodePayload(token);
      if (data && (data.reply || data.msg)) {
        openLetterReader({
          id: data.id || 'HRT-SURAT',
          name: data.name || 'Kawan',
          msg: data.msg || '',
          reply: data.reply || '',
          repliedAt: data.repliedAt || new Date().toISOString(),
        });
        document.getElementById('balasan').scrollIntoView({ behavior: 'smooth' });
      }
    }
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
    initComposer();
    initReader();
    initDesk();
    applyLanguage(currentLang);
    handleHashRoute();

    window.addEventListener('hashchange', handleHashRoute);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
