const $ = (id) => document.getElementById(id);

async function refreshStats() {
  try {
    const r = await fetch('/api/stats');
    const { buried } = await r.json();
    $('buried-count').textContent = buried;
  } catch { $('buried-count').textContent = '?'; }
}

function playEmbers() {
  const container = $('embers');
  container.innerHTML = '';
  container.hidden = false;
  const count = 28;
  for (let i = 0; i < count; i++) {
    const ember = document.createElement('span');
    ember.className = 'ember';
    // Spread across the full width, random horizontal drift, random timing
    ember.style.setProperty('--x', `${Math.random() * 100}%`);
    ember.style.setProperty('--dx', `${(Math.random() - 0.5) * 60}px`);
    ember.style.setProperty('--delay', `${Math.random() * 1.2}s`);
    ember.style.setProperty('--dur', `${1.4 + Math.random() * 1}s`);
    ember.style.setProperty('--size', `${3 + Math.random() * 4}px`);
    container.appendChild(ember);
  }
  // Auto-hide after animation completes
  setTimeout(() => { container.hidden = true; container.innerHTML = ''; }, 3000);
}

function revealSecret(body) {
  $('revealed').textContent = body;
  $('grave-panel').hidden = false;
  playEmbers();
}

async function openGrave(id) {
  const r = await fetch(`/api/grave/${id}`);
  $('bury-panel').hidden = true;

  if (r.ok) {
    const { body } = await r.json();
    revealSecret(body);
  } else if (r.status === 401) {
    $('seal-panel').hidden = false;
    // Attach submit handler scoped to this grave
    $('seal-btn').addEventListener('click', () => speakWords(id));
    $('seal-input').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') speakWords(id);
    });
  } else {
    $('gone-panel').hidden = false;
  }
}

async function speakWords(id) {
  const passphrase = $('seal-input').value;
  $('seal-error').hidden = true;

  const r = await fetch(`/api/grave/${id}`, {
    headers: { 'x-passphrase': passphrase },
  });

  if (r.ok) {
    const { body } = await r.json();
    $('seal-panel').hidden = true;
    revealSecret(body);
  } else if (r.status === 401) {
    $('seal-error').hidden = false;
    $('seal-input').value = '';
    $('seal-input').focus();
  } else {
    // 404 — grave rotted or already gone while seal prompt was open
    $('seal-panel').hidden = true;
    $('gone-panel').hidden = false;
  }
}

const graveMatch = location.pathname.match(/^\/g\/([\w-]+)$/);
if (graveMatch) openGrave(graveMatch[1]);

$('bury-btn').addEventListener('click', async () => {
  const body = $('secret').value;
  const ttlMinutes = Number($('ttl').value);
  const passphrase = $('passphrase').value;
  $('bury-error').hidden = true;

  const payload = { body, ttlMinutes };
  if (passphrase.length > 0) payload.passphrase = passphrase;

  const r = await fetch('/api/bury', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!r.ok) {
    const { error } = await r.json().catch(() => ({ error: 'unknown' }));
    $('bury-error').textContent = `The grave refused it (${error}).`;
    $('bury-error').hidden = false;
    return;
  }
  const { path } = await r.json();
  $('link').value = location.origin + path;
  $('link-box').hidden = false;
  $('secret').value = '';
  $('passphrase').value = '';
  refreshStats();
});

$('copy-btn').addEventListener('click', () => {
  $('link').select();
  navigator.clipboard?.writeText($('link').value);
});

refreshStats();
