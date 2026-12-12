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

  document.querySelectorAll('.filtres').forEach((groupe) => {
    const boutons = groupe.querySelectorAll('.filtre');
    const zone = groupe.parentElement;
    const elements = zone.querySelectorAll('[data-category]');
    const resultat = zone.querySelector('.resultat-filtre');
    const frise = zone.querySelector('.timeline');
    const appliquer = (filtre) => {
      let visibles = 0;
      elements.forEach((el) => {
        const montrer = filtre === 'competences'
          ? el.dataset.category === 'competences'
          : el.dataset.category !== 'competences' && (filtre === 'tous' || el.dataset.category === filtre);
        el.classList.toggle('masque', !montrer);
        if (montrer) {
          if (el.dataset.category !== 'competences') visibles += 1;
          el.classList.add('visible');
          el.querySelectorAll('.reveal').forEach((enfant) => enfant.classList.add('visible'));
        }
      });
      if (frise) frise.classList.toggle('masque', filtre === 'competences');
      if (resultat) {
        resultat.textContent = filtre === 'competences'
          ? 'Compétences affichées'
          : visibles + (visibles > 1 ? ' éléments affichés' : ' élément affiché');
      }
    };
    boutons.forEach((bouton) => bouton.addEventListener('click', () => {
      boutons.forEach((b) => b.classList.toggle('actif', b === bouton));
      appliquer(bouton.dataset.filter);
    }));
    const filtreInitial = window.location.hash === '#competences' ? 'competences' : 'tous';
    boutons.forEach((b) => b.classList.toggle('actif', b.dataset.filter === filtreInitial));
    appliquer(filtreInitial);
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
