(() => {
  const block = document.getElementById('tender-input');
  const copy = document.getElementById('copy-tender-input');
  const msg = document.getElementById('tender-copy-status');
  if (!block || !copy || !msg || !navigator.clipboard?.writeText) return;
  const text = block.textContent.trim();
  try { if (JSON.parse(text).sources !== 'worldBank') return; } catch { return; }
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(text);
      msg.textContent = 'Copied. Replace the sample JSON in Apify to try the same search.';
    } catch {
      block.closest('details').open = true;
      msg.textContent = 'Select the JSON below and copy it manually.';
    }
  });
  copy.hidden = false;
})();
