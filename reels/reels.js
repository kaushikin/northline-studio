// Load the external player only after a visitor chooses to watch.
(() => {
  const players = [...document.querySelectorAll('.reel-player[data-video-id]')];
  const originals = new Map(players.map(player => [player, player.firstElementChild]));
  function reset(player) {
    if (player.querySelector('iframe')) player.replaceChildren(originals.get(player));
  }
  players.forEach(player => {
    const button = originals.get(player);
    button.addEventListener('click', () => {
      const id = player.dataset.videoId;
      if (!/^[a-zA-Z0-9_-]{11}$/.test(id)) return;
      players.forEach(other => { if (other !== player) reset(other); });
      const iframe = document.createElement('iframe');
      iframe.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0`;
      iframe.title = button.getAttribute('aria-label').replace(/^Play /, 'Watch ');
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      iframe.allowFullscreen = true;
      player.replaceChildren(iframe);
      iframe.focus();
    });
  });
})();
