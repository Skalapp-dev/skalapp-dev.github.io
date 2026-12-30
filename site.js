// Vidéos : le lecteur YouTube n'est chargé qu'au clic.
function lancer(bloc) {
  if (!bloc || bloc.querySelector('iframe')) return;
  const d = bloc.dataset;
  const f = document.createElement('iframe');
  f.src = 'https://www.youtube-nocookie.com/embed/' + d.id + '?start=' + (d.debut || 0) + '&autoplay=1&rel=0';
  f.title = 'Vidéo : ' + d.titre;
  f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  f.allowFullscreen = true;
  f.referrerPolicy = 'strict-origin-when-cross-origin';
  bloc.replaceChildren(f);
  f.focus();
}
document.querySelectorAll('.lecteur button').forEach(function (b) {
  b.addEventListener('click', function () { lancer(b.closest('.lecteur')); });
});
document.querySelectorAll('[data-video]').forEach(function (b) {
  b.addEventListener('click', function () {
    const bloc = document.getElementById(b.dataset.video);
    lancer(bloc);
    bloc.scrollIntoView({ block: 'nearest' });
  });
});

// Page Vidéos : filtres sur place.
const filtres = document.querySelectorAll('[data-filtre]');
filtres.forEach(function (b) {
  b.addEventListener('click', function () {
    filtres.forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
    document.querySelectorAll('[data-cat]').forEach(function (s) {
      s.hidden = b.dataset.filtre !== 'toutes' && s.dataset.cat !== b.dataset.filtre;
    });
  });
});

// Page Perso : un clic ouvre la photo en grand, avec précédente et suivante.
const photos = Array.from(document.querySelectorAll('.galerie img'));
if (photos.length) {
  const v = document.createElement('dialog');
  v.className = 'visionneuse';
  v.setAttribute('aria-label', 'Photo en grand');
  v.innerHTML = '<img alt=""><button type="button" class="fermer" aria-label="Fermer">×</button>' +
    '<button type="button" class="prec" aria-label="Photo précédente">‹</button>' +
    '<button type="button" class="suiv" aria-label="Photo suivante">›</button>';
  document.body.appendChild(v);
  const grande = v.querySelector('img');
  let n = 0;
  const montrer = function (i) {
    n = (i + photos.length) % photos.length;
    grande.src = photos[n].src;
    grande.alt = photos[n].alt;
  };
  photos.forEach(function (p, i) {
    p.tabIndex = 0;
    p.setAttribute('role', 'button');
    p.setAttribute('aria-label', 'Voir en grand : ' + p.alt);
    const ouvrir = function () { montrer(i); v.showModal(); };
    p.addEventListener('click', ouvrir);
    p.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ouvrir(); }
    });
  });
  v.querySelector('.prec').addEventListener('click', function () { montrer(n - 1); });
  v.querySelector('.suiv').addEventListener('click', function () { montrer(n + 1); });
  v.addEventListener('click', function (e) {
    if (e.target === v || e.target.className === 'fermer') v.close();
  });
  v.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') montrer(n - 1);
    if (e.key === 'ArrowRight') montrer(n + 1);
  });
  v.addEventListener('close', function () { photos[n].focus({ preventScroll: true }); });
}
