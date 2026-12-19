// Site-wide settings. Change the name here and every page follows.
const SITE = {
  name: "Tom's biosignal lab",          // placeholder until you pick a name
  tagline: 'From the fingertip to the brain',
  github: 'https://github.com/Centomz',
  linkedin: '',                         // add your LinkedIn URL to show the link
  email: '',                            // add an address to show the contact link
  cv: '',                               // e.g. 'assets/cv.pdf' once you add one
};
document.querySelectorAll('[data-site=name]').forEach(e => e.textContent = SITE.name);
document.querySelectorAll('[data-site=tagline]').forEach(e => e.textContent = SITE.tagline);
document.title = document.title.replace('%SITE%', SITE.name);
for (const [k, label] of [['github', 'GitHub'], ['linkedin', 'LinkedIn'], ['email', 'Email'], ['cv', 'CV']]) {
  document.querySelectorAll(`[data-link=${k}]`).forEach(a => {
    const v = SITE[k];
    if (!v) { a.hidden = true; return; }
    a.href = k === 'email' ? 'mailto:' + v : (k === 'cv' ? (document.body.dataset.root || '') + v : v);
    if (k === 'email') a.title = v;
  });
}
