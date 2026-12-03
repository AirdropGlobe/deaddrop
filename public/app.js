const $ = (id) => document.getElementById(id);

async function refreshStats() {
  try {
    const r = await fetch('/api/stats');
    const { buried } = await r.json();
    $('buried-count').textContent = buried;
  } catch { $('buried-count').textContent = '?'; }
}

async function openGrave(id) {
  const r = await fetch(`/api/grave/${id}`);
  $('bury-panel').hidden = true;
  if (r.ok) {
    const { body } = await r.json();
    $('revealed').textContent = body;
    $('grave-panel').hidden = false;
  } else {
    $('gone-panel').hidden = false;
  }
}

const graveMatch = location.pathname.match(/^\/g\/([\w-]+)$/);
if (graveMatch) openGrave(graveMatch[1]);

$('bury-btn').addEventListener('click', async () => {
  const body = $('secret').value;
  const ttlMinutes = Number($('ttl').value);
  $('bury-error').hidden = true;
  const r = await fetch('/api/bury', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ body, ttlMinutes }),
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
  refreshStats();
});

$('copy-btn').addEventListener('click', () => {
  $('link').select();
  navigator.clipboard?.writeText($('link').value);
});

refreshStats();
