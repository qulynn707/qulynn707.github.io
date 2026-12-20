const viewer = document.querySelector('dialog');
if (viewer) {
  const image = viewer.querySelector('img');
  document.querySelectorAll('[data-image]').forEach(button=>{
    button.addEventListener('click',()=>{
      image.src=button.dataset.image;
      image.alt=button.dataset.caption;
      viewer.querySelector('p').textContent=button.dataset.caption;
      viewer.showModal();
    });
  });
  viewer.querySelector('button').addEventListener('click',()=>viewer.close());
  viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close()});
}

document.querySelectorAll('.pdf-access').forEach(gate => {
  const form = gate.querySelector('.pdf-gate');
  const button = form?.querySelector('button');
  const slot = form?.querySelector('.turnstile-slot');
  const endpoint = gate.dataset.pdfEndpoint || '';
  const siteKey = gate.dataset.turnstileSiteKey || '';
  if (!form || !button || !slot) return;

  const configured = endpoint.startsWith('https://') && !endpoint.includes('YOUR-WORKER') && siteKey && !siteKey.includes('YOUR_');
  if (!configured) return;

  const loadTurnstile = () => new Promise((resolve, reject) => {
    if (window.turnstile) return resolve();
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.onload = resolve;
    script.onerror = reject;
    document.head.append(script);
  });

  let token = '';
  loadTurnstile().then(() => {
    slot.textContent = '';
    window.turnstile.render(slot, {
      sitekey: siteKey,
      callback: value => { token = value; button.disabled = false; },
      'expired-callback': () => { token = ''; button.disabled = true; },
      'error-callback': () => { slot.textContent = 'Verification could not load. Please try again later.'; }
    });
  }).catch(() => { slot.textContent = 'Verification could not load. Please try again later.'; });

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!token) return;
    button.disabled = true;
    try {
      const response = await fetch(endpoint, { method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify({token}) });
      if (!response.ok) {
        if (response.status === 404) throw new Error('paper unavailable');
        if (response.status === 403) throw new Error('verification failed');
        throw new Error('endpoint failed');
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      window.location.assign(url);
    } catch (error) {
      slot.textContent = error.message === 'paper unavailable'
        ? 'Verification passed, but the PDF was not found in private storage.'
        : error.message === 'verification failed'
          ? 'Verification failed. Please try again.'
          : 'The PDF service is unavailable. Please try again later.';
    } finally {
      button.disabled = false;
    }
  });
});
