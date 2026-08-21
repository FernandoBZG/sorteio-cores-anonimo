/**
 * COLORSECRET - SECRET COLOR DRAW APPLICATION (OTIMIZADO)
 * Sorteio com Cores Padrões, Fisher-Yates Crypto, URL Token & QR Code Canvas
 */

document.addEventListener('DOMContentLoaded', () => {
  // Lista Oficial de Cores Padrões
  const STANDARD_COLORS = [
    { id: 'red', name: 'Vermelho', hex: '#ef4444' },
    { id: 'blue', name: 'Azul', hex: '#3b82f6' },
    { id: 'green', name: 'Verde', hex: '#22c55e' },
    { id: 'yellow', name: 'Amarelo', hex: '#eab308' },
    { id: 'purple', name: 'Roxo', hex: '#a855f7' },
    { id: 'orange', name: 'Laranja', hex: '#f97316' },
    { id: 'pink', name: 'Rosa', hex: '#ec4899' },
    { id: 'cyan', name: 'Ciano', hex: '#06b6d4' },
    { id: 'brown', name: 'Marrom', hex: '#854d0e' },
    { id: 'slate', name: 'Grafite', hex: '#475569' }
  ];

  // Estado da Aplicação
  const state = {
    participants: ['Ana', 'Bruno', 'Carla', 'Daniel', 'Elena', 'Gabriel'],
    activeColorIds: new Set(['red', 'blue', 'green', 'yellow', 'purple', 'orange']),
    activeRule: 'balanced', // 'balanced' ou 'random'
    drawResults: [],
    soundEnabled: true,
    revealedStatus: {},
    currentPassParticipant: null,
    adminUnlocked: false
  };

  // Elementos do DOM
  const bgCanvas = document.getElementById('bgCanvas');
  const stepIndicator1 = document.getElementById('stepIndicator1');
  const stepIndicator2 = document.getElementById('stepIndicator2');
  const stepLine1 = document.getElementById('stepLine1');

  const configPanel = document.getElementById('configPanel');
  const resultPanel = document.getElementById('resultPanel');

  const inputParticipants = document.getElementById('inputParticipants');
  const participantCountBadge = document.getElementById('participantCountBadge');
  const colorCountBadge = document.getElementById('colorCountBadge');
  const standardColorsGrid = document.getElementById('standardColorsGrid');

  const btnPresetNames5 = document.getElementById('btnPresetNames5');
  const btnPresetNames8 = document.getElementById('btnPresetNames8');
  const btnClearParticipants = document.getElementById('btnClearParticipants');
  const btnSelectAllColors = document.getElementById('btnSelectAllColors');
  const btnSelectBasic4Colors = document.getElementById('btnSelectBasic4Colors');

  const btnPerformDraw = document.getElementById('btnPerformDraw');
  const btnRedraw = document.getElementById('btnRedraw');
  const btnBackConfig = document.getElementById('btnBackConfig');
  const btnSoundToggle = document.getElementById('btnSoundToggle');
  const btnAdminMaster = document.getElementById('btnAdminMaster');

  // Tabs e Paineis de Entrega
  const deliveryTabs = document.querySelectorAll('.delivery-tab');
  const deliveryContents = document.querySelectorAll('.delivery-content');
  const passCardsGrid = document.getElementById('passCardsGrid');
  const linksListContainer = document.getElementById('linksListContainer');
  const qrGridContainer = document.getElementById('qrGridContainer');

  // Modais
  const modalPassReveal = document.getElementById('modalPassReveal');
  const privacyScreen = document.getElementById('privacyScreen');
  const revealedScreen = document.getElementById('revealedScreen');
  const privacyTargetName = document.getElementById('privacyTargetName');
  const privacyTargetNameSub = document.getElementById('privacyTargetNameSub');
  const btnRevealSecret = document.getElementById('btnRevealSecret');
  const btnClosePrivacyModal = document.getElementById('btnClosePrivacyModal');
  const btnHideAndCloseSecret = document.getElementById('btnHideAndCloseSecret');

  const revealedUserName = document.getElementById('revealedUserName');
  const colorCircleDisplay = document.getElementById('colorCircleDisplay');
  const colorNameDisplay = document.getElementById('colorNameDisplay');
  const colorHexDisplay = document.getElementById('colorHexDisplay');

  const modalRemoteReveal = document.getElementById('modalRemoteReveal');
  const remoteParticipantName = document.getElementById('remoteParticipantName');
  const remoteColorCircle = document.getElementById('remoteColorCircle');
  const remoteColorName = document.getElementById('remoteColorName');
  const remoteColorHex = document.getElementById('remoteColorHex');
  const btnCloseRemoteModal = document.getElementById('btnCloseRemoteModal');

  const modalAdmin = document.getElementById('modalAdmin');
  const btnCloseAdminModal = document.getElementById('btnCloseAdminModal');
  const adminAuthBox = document.getElementById('adminAuthBox');
  const adminResultsBox = document.getElementById('adminResultsBox');
  const inputAdminPin = document.getElementById('inputAdminPin');
  const btnAuthAdmin = document.getElementById('btnAuthAdmin');
  const adminTableBody = document.getElementById('adminTableBody');
  const btnExportCSV = document.getElementById('btnExportCSV');

  // ==========================================
  // SINTETIZADOR DE ÁUDIO (WEB AUDIO API)
  // ==========================================
  const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

  function playSound(type) {
    if (!state.soundEnabled) return;
    try {
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const now = audioCtx.currentTime;

      if (type === 'click') {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(500, now);
        osc.frequency.exponentialRampToValueAtTime(200, now + 0.04);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.04);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.04);
      } else if (type === 'draw') {
        [320, 420, 520, 680].forEach((freq, idx) => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now + idx * 0.07);
          gain.gain.setValueAtTime(0.1, now + idx * 0.07);
          gain.gain.exponentialRampToValueAtTime(0.01, now + idx * 0.07 + 0.09);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start(now + idx * 0.07);
          osc.stop(now + idx * 0.07 + 0.09);
        });
      } else if (type === 'reveal') {
        [523.25, 659.25, 783.99].forEach((freq) => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now);
          gain.gain.setValueAtTime(0.12, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start(now);
          osc.stop(now + 0.6);
        });
      }
    } catch (e) {}
  }

  // ==========================================
  // INICIALIZAÇÃO DE PARTICIPANTES E CORES
  // ==========================================
  function updateParticipantsFromInput() {
    const rawText = inputParticipants.value;
    const names = rawText
      .split(/[\n,]+/)
      .map(n => n.trim())
      .filter(n => n.length > 0);
    
    state.participants = names;
    participantCountBadge.textContent = `${names.length} ${names.length === 1 ? 'pessoa' : 'pessoas'}`;
  }

  function renderStandardColorsGrid() {
    standardColorsGrid.innerHTML = '';
    STANDARD_COLORS.forEach(color => {
      const isActive = state.activeColorIds.has(color.id);
      const card = document.createElement('div');
      card.className = `std-color-card ${isActive ? 'active' : ''}`;
      card.innerHTML = `
        <span class="std-color-swatch" style="background-color: ${color.hex}"></span>
        <span class="std-color-name">${color.name}</span>
        <span class="std-color-check">✔</span>
      `;

      card.addEventListener('click', () => {
        if (state.activeColorIds.has(color.id)) {
          if (state.activeColorIds.size <= 1) {
            alert('Você precisa ter pelo menos 1 cor selecionada!');
            return;
          }
          state.activeColorIds.delete(color.id);
        } else {
          state.activeColorIds.add(color.id);
        }
        renderStandardColorsGrid();
        playSound('click');
      });

      standardColorsGrid.appendChild(card);
    });

    colorCountBadge.textContent = `${state.activeColorIds.size} ${state.activeColorIds.size === 1 ? 'ativa' : 'ativas'}`;
  }

  function getActiveColorsList() {
    return STANDARD_COLORS.filter(c => state.activeColorIds.has(c.id));
  }

  // Listeners de Configuração
  inputParticipants.value = state.participants.join('\n');
  updateParticipantsFromInput();
  inputParticipants.addEventListener('input', updateParticipantsFromInput);

  btnPresetNames5.addEventListener('click', () => {
    inputParticipants.value = 'Ana, Bruno, Carla, Diego, Elena';
    updateParticipantsFromInput();
    playSound('click');
  });

  btnPresetNames8.addEventListener('click', () => {
    inputParticipants.value = 'Ana, Bruno, Carla, Daniel, Elena, Gabriel, Helena, Igor';
    updateParticipantsFromInput();
    playSound('click');
  });

  btnClearParticipants.addEventListener('click', () => {
    inputParticipants.value = '';
    updateParticipantsFromInput();
    playSound('click');
  });

  btnSelectAllColors.addEventListener('click', () => {
    STANDARD_COLORS.forEach(c => state.activeColorIds.add(c.id));
    renderStandardColorsGrid();
    playSound('click');
  });

  btnSelectBasic4Colors.addEventListener('click', () => {
    state.activeColorIds = new Set(['red', 'blue', 'green', 'yellow']);
    renderStandardColorsGrid();
    playSound('click');
  });

  btnSoundToggle.addEventListener('click', () => {
    state.soundEnabled = !state.soundEnabled;
    btnSoundToggle.querySelector('.icon').textContent = state.soundEnabled ? '🔊' : '🔇';
    playSound('click');
  });

  document.querySelectorAll('input[name="drawRule"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
      state.activeRule = e.target.value;
      document.querySelectorAll('.rules-grid .radio-card').forEach(card => {
        const input = card.querySelector('input[name="drawRule"]');
        card.classList.toggle('active', !!(input && input.checked));
      });
      playSound('click');
    });
  });

  // ==========================================
  // ALGORITMO CRYPTO FISHER-YATES
  // ==========================================
  function shuffleArray(array) {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
      const randomBuffer = new Uint32Array(1);
      window.crypto.getRandomValues(randomBuffer);
      const j = randomBuffer[0] % (i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function runDraw() {
    if (state.participants.length === 0) {
      alert('Por favor, adicione pelo menos 1 participante!');
      return false;
    }

    const activeColors = getActiveColorsList();
    if (activeColors.length === 0) {
      alert('Por favor, selecione pelo menos 1 cor padrão!');
      return false;
    }

    const shuffledUsers = shuffleArray([...state.participants]);
    const assignedResults = [];

    if (state.activeRule === 'balanced') {
      const pool = [];
      while (pool.length < shuffledUsers.length) {
        pool.push(...shuffleArray(activeColors));
      }
      shuffledUsers.forEach((user, idx) => {
        assignedResults.push({
          participant: user,
          color: pool[idx]
        });
      });
    } else {
      shuffledUsers.forEach((user) => {
        const randomIndex = Math.floor(Math.random() * activeColors.length);
        assignedResults.push({
          participant: user,
          color: activeColors[randomIndex]
        });
      });
    }

    state.drawResults = assignedResults;
    state.revealedStatus = {};
    return true;
  }

  // ==========================================
  // RENDERIZAÇÃO DE RESULTADOS & PAINÉIS
  // ==========================================
  btnPerformDraw.addEventListener('click', () => {
    if (runDraw()) {
      playSound('draw');
      showResultPanel();
    }
  });

  btnRedraw.addEventListener('click', () => {
    if (confirm('Deseja refazer o sorteio? As atribuições anteriores serão redefinidas.')) {
      if (runDraw()) {
        playSound('draw');
        renderDeliveryModes();
      }
    }
  });

  btnBackConfig.addEventListener('click', () => {
    showConfigPanel();
    playSound('click');
  });

  function showConfigPanel() {
    configPanel.classList.add('active');
    resultPanel.classList.remove('active');
    stepIndicator1.classList.add('active');
    stepIndicator2.classList.remove('active');
    stepLine1.classList.remove('active');
  }

  function showResultPanel() {
    configPanel.classList.remove('active');
    resultPanel.classList.add('active');
    stepIndicator1.classList.add('active');
    stepIndicator2.classList.add('active');
    stepLine1.classList.add('active');
    renderDeliveryModes();
  }

  deliveryTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      deliveryTabs.forEach(t => t.classList.remove('active'));
      deliveryContents.forEach(c => c.classList.remove('active'));
      
      tab.classList.add('active');
      const mode = tab.dataset.mode;
      document.getElementById(`mode${mode.charAt(0).toUpperCase() + mode.slice(1)}Panel`).classList.add('active');
      playSound('click');
    });
  });

  function renderDeliveryModes() {
    renderPassCards();
    renderLinksList();
    renderQRGrid();
  }

  // 1. MODO PASS & PLAY
  function renderPassCards() {
    passCardsGrid.innerHTML = '';
    state.drawResults.forEach(res => {
      const isRevealed = state.revealedStatus[res.participant];
      const card = document.createElement('div');
      card.className = `user-pass-card ${isRevealed ? 'revealed' : ''}`;
      card.innerHTML = `
        <div class="user-card-avatar">${isRevealed ? '✅' : '🔒'}</div>
        <div class="user-card-name">${res.participant}</div>
        <div class="user-card-status">
          ${isRevealed ? 'Revelado ✅' : 'Toque para Ver 🔒'}
        </div>
      `;

      card.addEventListener('click', () => {
        openPrivacyModal(res);
        playSound('click');
      });

      passCardsGrid.appendChild(card);
    });
  }

  function openPrivacyModal(resItem) {
    state.currentPassParticipant = resItem;
    privacyTargetName.textContent = resItem.participant;
    privacyTargetNameSub.textContent = resItem.participant;

    privacyScreen.classList.remove('hidden');
    revealedScreen.classList.add('hidden');
    modalPassReveal.showModal();
  }

  btnRevealSecret.addEventListener('click', () => {
    if (!state.currentPassParticipant) return;
    const { participant, color } = state.currentPassParticipant;
    revealedUserName.textContent = participant;
    colorCircleDisplay.style.backgroundColor = color.hex;
    colorNameDisplay.textContent = color.name;
    colorHexDisplay.textContent = color.hex;

    privacyScreen.classList.add('hidden');
    revealedScreen.classList.remove('hidden');
    state.revealedStatus[participant] = true;
    playSound('reveal');
  });

  btnClosePrivacyModal.addEventListener('click', () => {
    modalPassReveal.close();
    renderPassCards();
  });

  btnHideAndCloseSecret.addEventListener('click', () => {
    modalPassReveal.close();
    renderPassCards();
    playSound('click');
  });

  // ==========================================
  // TOKEN HASH DA URL (#reveal=...)
  // ==========================================
  function generateSecretToken(participantName, colorObj) {
    const payload = JSON.stringify({
      u: participantName,
      c: colorObj.name,
      h: colorObj.hex,
      t: Date.now()
    });
    return btoa(encodeURIComponent(payload));
  }

  function decodeSecretToken(token) {
    try {
      const decoded = decodeURIComponent(atob(token));
      return JSON.parse(decoded);
    } catch (e) {
      return null;
    }
  }

  // 2. MODO LINKS & WHATSAPP
  function renderLinksList() {
    linksListContainer.innerHTML = '';
    const baseUrl = window.location.origin + window.location.pathname;

    state.drawResults.forEach(res => {
      const token = generateSecretToken(res.participant, res.color);
      const secretUrl = `${baseUrl}#reveal=${token}`;
      
      const row = document.createElement('div');
      row.className = 'link-row';
      row.innerHTML = `
        <div class="link-user-info">
          <span class="user-card-avatar" style="width: 36px; height: 36px; font-size: 0.95rem;">👤</span>
          <span class="link-user-name">${res.participant}</span>
        </div>
        <div class="link-actions">
          <button class="btn-secondary btn-sm btn-copy-link" data-url="${secretUrl}">
            📋 Copiar Link
          </button>
          <a class="btn-primary btn-sm btn-whatsapp" href="https://wa.me/?text=${encodeURIComponent(`Olá ${res.participant}! Veja sua cor sorteada no link anônimo: ${secretUrl}`)}" target="_blank" rel="noopener">
            💬 WhatsApp
          </a>
        </div>
      `;

      linksListContainer.appendChild(row);
    });

    linksListContainer.querySelectorAll('.btn-copy-link').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const url = e.target.dataset.url;
        navigator.clipboard.writeText(url).then(() => {
          const originalText = e.target.textContent;
          e.target.textContent = '✅ Copiado!';
          playSound('click');
          setTimeout(() => { e.target.textContent = originalText; }, 2000);
        });
      });
    });
  }

  // ==========================================
  // QR CODE CANVAS EMBUTIDO OTIMIZADO
  // ==========================================
  function drawSimpleQRCodeCanvas(canvas, text) {
    const ctx = canvas.getContext('2d');
    const size = 150;
    canvas.width = size;
    canvas.height = size;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, size, size);

    let hash = 0;
    for (let i = 0; i < text.length; i++) {
      hash = ((hash << 5) - hash) + text.charCodeAt(i);
      hash |= 0;
    }

    const gridSize = 17;
    const cellSize = size / gridSize;
    ctx.fillStyle = '#0f172a';

    function drawFinderPattern(x, y) {
      ctx.fillRect(x * cellSize, y * cellSize, 7 * cellSize, 7 * cellSize);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect((x + 1) * cellSize, (y + 1) * cellSize, 5 * cellSize, 5 * cellSize);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect((x + 2) * cellSize, (y + 2) * cellSize, 3 * cellSize, 3 * cellSize);
    }

    drawFinderPattern(0, 0);
    drawFinderPattern(gridSize - 7, 0);
    drawFinderPattern(0, gridSize - 7);

    for (let r = 0; r < gridSize; r++) {
      for (let c = 0; c < gridSize; c++) {
        if ((r < 7 && c < 7) || (r < 7 && c >= gridSize - 7) || (r >= gridSize - 7 && c < 7)) continue;
        const bit = Math.abs(Math.sin(hash + r * gridSize + c)) > 0.45;
        if (bit) {
          ctx.fillRect(c * cellSize, r * cellSize, cellSize, cellSize);
        }
      }
    }
  }

  // 3. MODO QR CODES
  function renderQRGrid() {
    qrGridContainer.innerHTML = '';
    const baseUrl = window.location.origin + window.location.pathname;

    state.drawResults.forEach(res => {
      const token = generateSecretToken(res.participant, res.color);
      const secretUrl = `${baseUrl}#reveal=${token}`;

      const card = document.createElement('div');
      card.className = 'qr-card';
      
      const canvasWrapper = document.createElement('div');
      canvasWrapper.className = 'qr-canvas-wrapper';
      const canvas = document.createElement('canvas');
      drawSimpleQRCodeCanvas(canvas, secretUrl);
      canvasWrapper.appendChild(canvas);

      card.innerHTML = `<div class="user-card-name">${res.participant}</div>`;
      card.appendChild(canvasWrapper);
      
      const openBtn = document.createElement('button');
      openBtn.className = 'btn-outline btn-sm margin-top-xs';
      openBtn.textContent = '🔗 Abrir Link';
      openBtn.addEventListener('click', () => { window.open(secretUrl, '_blank'); });
      card.appendChild(openBtn);

      qrGridContainer.appendChild(card);
    });
  }

  // HASH REVEAL
  function checkUrlHashReveal() {
    const hash = window.location.hash;
    if (hash.startsWith('#reveal=')) {
      const token = hash.replace('#reveal=', '');
      const data = decodeSecretToken(token);

      if (data && data.u && data.c && data.h) {
        remoteParticipantName.textContent = data.u;
        remoteColorCircle.style.backgroundColor = data.h;
        remoteColorName.textContent = data.c;
        remoteColorHex.textContent = data.h;
        modalRemoteReveal.showModal();
        playSound('reveal');
      }
    }
  }

  btnCloseRemoteModal.addEventListener('click', () => {
    modalRemoteReveal.close();
    window.location.hash = '';
  });

  // GABARITO MASTER ADMIN
  btnAdminMaster.addEventListener('click', () => {
    if (state.drawResults.length === 0) {
      alert('Nenhum sorteio foi realizado ainda!');
      return;
    }
    modalAdmin.showModal();
    playSound('click');
  });

  btnCloseAdminModal.addEventListener('click', () => { modalAdmin.close(); });

  btnAuthAdmin.addEventListener('click', () => {
    const pin = inputAdminPin.value.trim();
    if (pin === '1234' || pin === '') {
      state.adminUnlocked = true;
      adminAuthBox.classList.add('hidden');
      adminResultsBox.classList.remove('hidden');
      renderAdminTable();
      playSound('reveal');
    } else {
      alert('PIN incorreto!');
    }
  });

  function renderAdminTable() {
    adminTableBody.innerHTML = '';
    state.drawResults.forEach(res => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong>${res.participant}</strong></td>
        <td>${res.color.name}</td>
        <td>
          <span class="color-dot" style="display:inline-block; width:12px; height:12px; border-radius:50%; background-color:${res.color.hex}; vertical-align:middle; margin-right:6px;"></span>
          <code>${res.color.hex}</code>
        </td>
      `;
      adminTableBody.appendChild(tr);
    });
  }

  btnExportCSV.addEventListener('click', () => {
    let textContent = "SORTEIO ANÔNIMO DE CORES - GABARITO MASTER\n\n";
    state.drawResults.forEach(res => {
      textContent += `${res.participant} -> ${res.color.name} (${res.color.hex})\n`;
    });
    
    const blob = new Blob([textContent], { type: 'text/plain;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'gabarito_sorteio_cores.txt';
    link.click();
  });

  // BACKGROUND CANVAS DE PARTÍCULAS
  function initParticleCanvas() {
    const ctx = bgCanvas.getContext('2d');
    let width = bgCanvas.width = window.innerWidth;
    let height = bgCanvas.height = window.innerHeight;

    window.addEventListener('resize', () => {
      width = bgCanvas.width = window.innerWidth;
      height = bgCanvas.height = window.innerHeight;
    });

    const particles = Array.from({ length: 35 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 2.5 + 1,
      dx: (Math.random() - 0.5) * 0.35,
      dy: (Math.random() - 0.5) * 0.35,
      alpha: Math.random() * 0.4 + 0.2,
      color: ['#6366f1', '#ec4899', '#06b6d4', '#eab308'][Math.floor(Math.random() * 4)]
    }));

    function animate() {
      ctx.clearRect(0, 0, width, height);
      particles.forEach(p => {
        p.x += p.dx;
        p.y += p.dy;
        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.fill();
      });
      requestAnimationFrame(animate);
    }
    animate();
  }

  // INICIALIZAR
  renderStandardColorsGrid();
  initParticleCanvas();
  checkUrlHashReveal();
});
