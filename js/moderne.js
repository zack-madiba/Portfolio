document.addEventListener('DOMContentLoaded', () => {
  const reduire = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const observateur = 'IntersectionObserver' in window ? new IntersectionObserver((entrees) => {
    entrees.forEach((entree) => {
      if (entree.isIntersecting) {
        entree.target.classList.add('visible');
        observateur.unobserve(entree.target);
      }
    });
  }, { threshold: 0.12 }) : null;
  document.querySelectorAll('.reveal').forEach((el) => {
    if (reduire || !observateur) el.classList.add('visible');
    else observateur.observe(el);
  });

  const formater = (n) => n.toLocaleString('fr-FR');
  const animer = (el) => {
    const cible = Number(el.dataset.cible || 0);
    const prefixe = el.dataset.prefixe || '';
    if (reduire) { el.textContent = prefixe + formater(cible); return; }
    const debut = performance.now(); const duree = 900;
    const pas = (maintenant) => {
      const avance = Math.min((maintenant - debut) / duree, 1);
      const doux = 1 - Math.pow(1 - avance, 3);
      el.textContent = prefixe + formater(Math.round(cible * doux));
      if (avance < 1) requestAnimationFrame(pas);
    };
    requestAnimationFrame(pas);
  };
  const compteurs = document.querySelectorAll('.compteur');
  if ('IntersectionObserver' in window && !reduire) {
    const obsCompteurs = new IntersectionObserver((entrees) => {
      entrees.forEach((entree) => {
        if (entree.isIntersecting) { animer(entree.target); obsCompteurs.unobserve(entree.target); }
      });
    }, { threshold: 0.4 });
    compteurs.forEach((el) => obsCompteurs.observe(el));
  } else compteurs.forEach(animer);

  document.querySelectorAll('.filtres').forEach((groupe) => {
    const boutons = groupe.querySelectorAll('.filtre');
    const zone = groupe.parentElement;
    const elements = zone.querySelectorAll('[data-category]');
    const resultat = zone.querySelector('.resultat-filtre');
    const appliquer = (filtre) => {
      let visibles = 0;
      elements.forEach((el) => {
        const montrer = filtre === 'tous' || el.dataset.category === filtre;
        el.classList.toggle('masque', !montrer);
        if (montrer) { visibles += 1; el.classList.add('visible'); }
      });
      if (resultat) resultat.textContent = visibles + (visibles > 1 ? ' éléments affichés' : ' élément affiché');
    };
    boutons.forEach((bouton) => bouton.addEventListener('click', () => {
      boutons.forEach((b) => b.classList.toggle('actif', b === bouton));
      appliquer(bouton.dataset.filter);
    }));
    appliquer('tous');
  });

  const retour = document.getElementById('retourHaut');
  const barre = document.getElementById('progressBar');
  const surDefilement = () => {
    const hauteur = document.documentElement.scrollHeight - window.innerHeight;
    if (barre) barre.style.width = (hauteur > 0 ? (window.scrollY / hauteur) * 100 : 0) + '%';
    if (retour) retour.classList.toggle('visible', window.scrollY > 500);
  };
  window.addEventListener('scroll', surDefilement, { passive: true });
  surDefilement();
  if (retour) retour.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduire ? 'auto' : 'smooth' }));
});
