/* Bug Bounty Simulator — tout est simulé dans le navigateur, aucune requête réelle n'est émise. */
{
'use strict';

/* ---------- utilitaires ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmtEur = n => n.toLocaleString('fr-FR') + ' €';
const SEVS = ['Faible', 'Moyenne', 'Haute', 'Critique'];
const TYPES = ['XSS réfléchi', 'XSS stocké', 'Injection SQL', 'IDOR', 'SSRF', 'Open redirect',
  "Fuite d'informations sensibles", 'Authentification cassée / JWT', 'Race condition', 'Mass assignment',
  'CSRF', 'Exécution de code (RCE)', 'Absence de rate-limiting', 'En-têtes de sécurité manquants', 'Self-XSS'];
const RANKS = [[0, 'Débutant'], [15, 'Chasseur'], [40, 'Confirmé'], [100, 'Élite'], [145, 'Légende']];

/* ---------- programmes ---------- */
const PROGRAMS = [
  {
    id: 'cd', nom: 'Croissanterie Dorée', sigle: 'CD', couleur: '#d98e04', secteur: 'Boulangerie en ligne',
    acces: 'Public', unlock: 0,
    pitch: "Boulangerie artisanale qui livre ses viennoiseries en Île-de-France. C'est son premier programme et l'équipe sécurité est réduite : un bon terrain pour débuter.",
    scope: [['www.croissanterie-doree.fr', 'Site vitrine et boutique'], ['api.croissanterie-doree.fr', "API de l'application mobile"]],
    oos: [['blog.croissanterie-doree.fr', 'Blog hébergé par un prestataire (PressHost)'], ['paiement.croissanterie-doree.fr', 'Passerelle PayVite, prestataire tiers']],
    regles: ['Utilise uniquement le compte de test fourni.', 'Aucun test de charge ni déni de service.', 'Ne consulte pas plus de données clients que nécessaire pour prouver une faille.'],
    exclus: ['Absence de rate-limiting', 'En-têtes de sécurité manquants', 'Self-XSS'],
    compte: { label: "Jeton de test pour l'API", hd: 'Authorization: Bearer cliente-1042' },
    primes: [['Faible', '50 €'], ['Moyenne', '200 €'], ['Haute', '500 à 600 €'], ['Critique', '1 500 €']],
    triage: 'Léa, équipe sécurité Croissanterie',
    indices: [
      "Les fichiers que les robots ne doivent pas indexer sont souvent les plus intéressants.",
      "La recherche te renvoie ce que tu as tapé. Est-ce qu'elle le nettoie ?",
      "Ton compte a passé la commande 5531. Qui a passé la commande juste avant ?"
    ]
  },
  {
    id: 'px', nom: 'Pixelo', sigle: 'Px', couleur: '#d6336c', secteur: 'Partage de photos',
    acces: 'Public', unlock: 15,
    pitch: "Une startup de partage de photos hébergée sur le cloud, qui veut grandir vite. Il faut 15 de réputation pour que la plateforme t'autorise à y participer.",
    scope: [['app.pixelo.io', 'Application web'], ['api.pixelo.io', 'API publique']],
    oos: [['cdn.pixelo.io', 'CDN géré par un tiers'], ['status.pixelo.io', 'Page de statut (Statuspage)'], ['*.pixelo-legacy.com', 'Ancienne infrastructure, en cours de fermeture']],
    regles: ['Crée-toi un seul compte, ou utilise le compte de test.', "N'essaie pas d'accéder aux photos d'autres utilisateurs au-delà d'une preuve.", "Les redirections ouvertes ne sont acceptées qu'avec une démonstration concrète."],
    exclus: ['Absence de rate-limiting', 'En-têtes de sécurité manquants', 'Self-XSS', 'CSRF'],
    compte: { label: 'Compte de test (POST /v1/login)', hd: 'Content-Type: application/json', body: '{"email":"testeur@pixelo.io","password":"Test1234!"}' },
    primes: [['Faible', '100 €'], ['Moyenne', '400 €'], ['Haute', '1 200 €'], ['Critique', '2 500 à 3 000 €']],
    triage: 'Karim, triage Pixelo',
    indices: [
      "L'API documente ses propres routes.",
      "L'import d'image va chercher l'URL depuis le serveur. Un serveur cloud a une adresse très particulière pour ses métadonnées.",
      "Le filtre bloque l'IP écrite en clair. Il y a pourtant plusieurs façons d'écrire une adresse IP.",
      "Décode ton jeton : son en-tête dit quel algorithme utiliser. Qui décide, le client ou le serveur ?",
      "Où t'emmène /login après la connexion ? Et si on change la destination ?"
    ]
  },
  {
    id: 'nv', nom: 'Banque Nordvik', sigle: 'Nv', couleur: '#0b5d63', secteur: 'Banque en ligne',
    acces: 'Privé', unlock: 40,
    pitch: "Une néobanque scandinave qui n'invite que les chercheurs fiables : il faut 40 de réputation. Les primes sont élevées et les règles strictes.",
    scope: [['api.nordvik.bank', 'API bancaire (bac à sable)']],
    oos: [['www.nordvik.bank', 'Site vitrine'], ['mobile.nordvik.bank', 'Backend mobile de production'], ['*.nordvik-partenaires.com', 'Partenaires externes']],
    regles: ['Chaque requête doit porter l\'en-tête X-Bug-Bounty: <ton pseudo>. Une requête sans cet en-tête est bloquée et sanctionnée.', 'Pas plus de 20 requêtes simultanées.', 'Tests uniquement sur le bac à sable : POST /v1/sandbox/reset remet les soldes à zéro.'],
    exclus: ['Absence de rate-limiting', 'En-têtes de sécurité manquants', 'Self-XSS', 'Open redirect'],
    compte: { label: 'Identifiants bac à sable (POST /v1/auth)', hd: 'Content-Type: application/json\nX-Bug-Bounty: {pseudo}', body: '{"client":"testeur","pin":"0000"}' },
    primes: [['Faible', '150 €'], ['Moyenne', '800 €'], ['Haute', '2 000 €'], ['Critique', '7 500 €']],
    triage: 'Ingrid, SOC Nordvik',
    indices: [
      "Relis les règles : un en-tête est obligatoire, sur toutes les requêtes.",
      "Le serveur vérifie le solde, puis débite. Que se passe-t-il si dix virements arrivent au même instant ?",
      "La doc dit quels champs du profil sont modifiables. Est-ce que le serveur le vérifie vraiment ?",
      "Une API GraphQL sait souvent se décrire elle-même."
    ]
  }
];
const P = Object.fromEntries(PROGRAMS.map(p => [p.id, p]));

const VULNS = {
  'CD-XSS':  { prog: 'cd', nom: 'XSS dans la recherche', type: 'XSS réfléchi', sev: 'Moyenne', prime: 200, rep: 10, path: '/recherche' },
  'CD-IDOR': { prog: 'cd', nom: 'Commandes des autres clients', type: 'IDOR', sev: 'Haute', prime: 600, rep: 15, path: '/v1/commandes' },
  'CD-ENV':  { prog: 'cd', nom: 'Sauvegarde de configuration exposée', type: "Fuite d'informations sensibles", sev: 'Haute', prime: 500, rep: 15, path: '/sauvegardes' },
  'PX-SSRF': { prog: 'px', nom: 'Import vers les métadonnées cloud', type: 'SSRF', sev: 'Critique', prime: 3000, rep: 25, path: '/v1/import' },
  'PX-JWT':  { prog: 'px', nom: 'Jeton forgé, accès administrateur', type: 'Authentification cassée / JWT', sev: 'Critique', prime: 2500, rep: 25, path: '/v1/admin' },
  'PX-REDIR':{ prog: 'px', nom: 'Redirection après connexion', type: 'Open redirect', sev: 'Faible', prime: 100, rep: 5, path: '/login' },
  'NV-RACE': { prog: 'nv', nom: 'Virements simultanés', type: 'Race condition', sev: 'Critique', prime: 7500, rep: 30, path: '/v1/virement' },
  'NV-MASS': { prog: 'nv', nom: 'Champs protégés du profil', type: 'Mass assignment', sev: 'Haute', prime: 2000, rep: 15, path: '/v1/profil' },
  'NV-GQL':  { prog: 'nv', nom: 'Notes internes via GraphQL', type: "Fuite d'informations sensibles", sev: 'Moyenne', prime: 800, rep: 10, path: '/v1/graphql' }
};

/* ---------- état ---------- */
const KEY = 'bbs-v1';
const freshNv = () => ({ courant: 100, epargne: 0, profil: { client: 'testeur', email: 'testeur@nordvik.bank', telephone: '0600000000', role: 'client', plafond_virement: 1000, kyc_valide: false } });
const fresh = () => ({ pseudo: '', rep: 0, gains: 0, unl: { cd: true }, found: {}, seen: {}, reports: [], journal: [], oos: {}, hints: { cd: 0, px: 0, nv: 0 }, nv: freshNv(), hist: [] });
let S = fresh();
try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && d.pseudo) S = Object.assign(fresh(), d); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

/* ---------- preuves signées par pseudo ---------- */
let PROOF = {};
async function sha(t) {
  try {
    const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t));
    return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
  } catch (e) {
    let out = '';
    for (let r = 0; r < 4; r++) { let h = 2166136261 >>> 0; for (const ch of t + r) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } out += h.toString(16).padStart(8, '0'); }
    return out;
  }
}
async function makeProofs() {
  PROOF = {};
  for (const id of Object.keys(VULNS)) {
    const h = await sha('bbs|' + S.pseudo.toLowerCase() + '|' + id);
    PROOF[id] = 'BB-' + id.split('-')[0] + '-' + h.slice(0, 10).toUpperCase();
  }
}
let lastUrl = '';
function proof(id) {
  if (!S.seen[id]) { S.seen[id] = { url: lastUrl, t: Date.now() }; toast('Preuve obtenue. Rédige ton rapport pendant que c\'est frais.', 'good'); save(); }
  return PROOF[id];
}

/* ---------- réputation & pénalités ---------- */
const rank = r => { let n = RANKS[0][1]; for (const [m, l] of RANKS) if (r >= m) n = l; return n; };
function addRep(pts, prog, msg) {
  S.rep += pts;
  S.journal.unshift({ t: Date.now(), prog, msg, pts });
  if (S.journal.length > 200) S.journal.length = 200;
  checkUnlocks(); save(); renderStats();
}
function penalty(prog, msg, pts) { addRep(-pts, prog, msg); toast(`Pénalité : ${msg} (−${pts} réputation)`, 'bad'); }
function checkUnlocks() {
  for (const p of PROGRAMS) if (!S.unl[p.id] && S.rep >= p.unlock) {
    S.unl[p.id] = true;
    toast(p.acces === 'Privé' ? `Invitation reçue : ${p.nom} t'ouvre son programme privé.` : `Nouveau programme accessible : ${p.nom}.`, 'good');
  }
}

/* ---------- moteur HTTP simulé ---------- */
const ST = { 0: 'Erreur réseau', 200: 'OK', 201: 'Created', 302: 'Found', 400: 'Bad Request', 401: 'Unauthorized', 403: 'Forbidden', 404: 'Not Found', 405: 'Method Not Allowed', 422: 'Unprocessable Entity', 500: 'Internal Server Error' };
const R = (status, headers, body) => ({ status, headers: headers || {}, body: body == null ? '' : String(body) });
const J = (status, obj, h) => R(status, Object.assign({ 'Content-Type': 'application/json; charset=utf-8' }, h), JSON.stringify(obj, null, 2));
const H = (status, html, h) => R(status, Object.assign({ 'Content-Type': 'text/html; charset=utf-8' }, h), html);
const T = (status, txt, h) => R(status, Object.assign({ 'Content-Type': 'text/plain; charset=utf-8' }, h), txt);
const NF = () => J(404, { erreur: 'Ressource introuvable' });
const jb = b => { try { return JSON.parse(b); } catch (e) { return null; } };
const bearer = h => (h.authorization || '').replace(/^Bearer\s+/i, '').trim();
const clean = p => (p.replace(/\/+$/, '') || '/');

function match(host, pat) { return pat.startsWith('*.') ? host.endsWith(pat.slice(1)) : host === pat; }
function findProgram(host) {
  for (const p of PROGRAMS) {
    if (p.scope.some(s => match(host, s[0]))) return { p, inScope: true };
    if (p.oos.some(s => match(host, s[0]))) return { p, inScope: false };
  }
  return null;
}

/* Croissanterie Dorée */
const CLIENTS = [['Hélène Marchal', '12 rue des Lilas, 78400 Chatou'], ['Youssef Benali', '4 allée Verte, 92500 Rueil'], ['Camille Roux', '33 bd Victor-Hugo, 78300 Poissy'], ['Marc Delorme', '7 place du Marché, 78100 Saint-Germain'], ['Inès Carvalho', '19 rue Pasteur, 92000 Nanterre']];
const HOSTS = {
  'www.croissanterie-doree.fr'(m, u) {
    const p = clean(u.pathname);
    if (m !== 'GET') return R(405, { Allow: 'GET' }, 'Méthode non autorisée');
    if (p === '/') return H(200, `<!doctype html>
<title>Croissanterie Dorée</title>
<h1>Croissanterie Dorée : viennoiseries livrées chez vous</h1>
<nav>
  <a href="/produits">Produits</a>
  <a href="/recherche?q=">Recherche</a>
  <a href="/compte">Mon compte</a>
</nav>
<p>Notre application mobile s'appuie sur api.croissanterie-doree.fr</p>
<footer><a href="https://blog.croissanterie-doree.fr">Le blog</a> · Paiement sécurisé par PayVite</footer>`);
    if (p === '/robots.txt') return T(200, 'User-agent: *\nDisallow: /compte/\nDisallow: /sauvegardes/\n');
    if (p === '/produits') return H(200, '<h1>Nos produits</h1>\n<ul>\n  <li>Croissant pur beurre : 1,40 €</li>\n  <li>Pain au chocolat : 1,60 €</li>\n  <li>Kouign-amann : 3,20 €</li>\n</ul>');
    if (p === '/compte') return R(302, { Location: '/connexion' }, '');
    if (p === '/connexion') return H(200, '<h1>Connexion</h1>\n<p>La connexion client se fait depuis l\'application mobile.</p>');
    if (p === '/sauvegardes') return H(200, `<h1>Index of /sauvegardes/</h1>
<pre>
../
menu-2025.pdf        12-Mar-2025 09:14    84K
photos/              02-Jan-2025 17:40      -
.env.bak             28-Feb-2025 23:02     1K
</pre>`);
    if (p === '/sauvegardes/menu-2025.pdf') return R(200, { 'Content-Type': 'application/pdf' }, '%PDF-1.4 … (contenu binaire du menu)');
    if (p === '/sauvegardes/photos') return H(200, '<h1>Index of /sauvegardes/photos/</h1>\n<pre>../\nvitrine.jpg\nfournil.jpg</pre>');
    if (p === '/sauvegardes/.env.bak') return T(200, `APP_ENV=production
APP_DEBUG=false
DB_HOST=10.0.3.12
DB_USER=croissant_app
DB_PASSWORD=Cr0issant!Beurre2025
PAYVITE_SECRET_KEY=pv_live_9d2f41c0e8a7b3
MAIL_PASSWORD=fournil78
# preuve : ${proof('CD-ENV')}
`);
    if (p === '/recherche') {
      const q = u.searchParams.get('q') || '';
      let body = `<h1>Résultats pour : ${q}</h1>\n<p>Aucun produit ne correspond à votre recherche.</p>`;
      if (/<\s*script|on\w+\s*=|javascript:|<\s*(svg|img|iframe|body|details)/i.test(q)) {
        body += `\n<!-- Votre charge utile est renvoyée telle quelle dans la page : un navigateur l'exécuterait. preuve : ${proof('CD-XSS')} -->`;
      }
      return H(200, body);
    }
    return H(404, '<h1>404</h1><p>Cette page a été mangée.</p>');
  },
  'api.croissanterie-doree.fr'(m, u, h) {
    const p = clean(u.pathname);
    if (p === '/') return J(200, { api: 'Croissanterie API', version: 'v1', docs: '/v1/docs' });
    if (p === '/v1/docs') return J(200, { auth: 'Authorization: Bearer <jeton>', routes: ['GET /v1/produits', 'GET /v1/moi', 'GET /v1/commandes/{id}'] });
    if (p === '/v1/produits') return J(200, [{ id: 1, nom: 'Croissant pur beurre', prix: 1.4 }, { id: 2, nom: 'Pain au chocolat', prix: 1.6 }]);
    if (m !== 'GET') return J(405, { erreur: 'Méthode non autorisée' });
    if (bearer(h) !== 'cliente-1042') return J(401, { erreur: 'Jeton manquant ou invalide' });
    if (p === '/v1/moi') return J(200, { id: 1042, nom: 'Compte de test', email: 'test-1042@exemple.fr', commandes: [5531] });
    const mm = p.match(/^\/v1\/commandes\/(\d+)$/);
    if (mm) {
      const n = +mm[1];
      if (n === 5531) return J(200, { id: 5531, client_id: 1042, client: 'Compte de test', articles: ['2 croissants', '1 kouign-amann'], total: 6.0, adresse: 'Adresse de test' });
      if (n >= 5400 && n <= 5600) {
        const c = CLIENTS[n % CLIENTS.length];
        return J(200, { id: n, client_id: 1000 + (n % 41), client: c[0], telephone: '06' + String(n * 7919).slice(-8), adresse: c[1], articles: ['6 pains au chocolat'], total: 9.6, preuve: proof('CD-IDOR') });
      }
      return NF();
    }
    return NF();
  },

  /* Pixelo */
  'app.pixelo.io'(m, u) {
    const p = clean(u.pathname);
    if (p === '/') return H(200, '<h1>Pixelo</h1>\n<p>Partagez vos plus belles photos.</p>\n<a href="/login?next=/galerie">Se connecter</a>');
    if (p === '/galerie') return R(302, { Location: '/login?next=/galerie' }, '');
    if (p === '/login') {
      const next = u.searchParams.get('next');
      if (next == null) return H(200, '<h1>Connexion</h1>\n<form method="post" action="https://api.pixelo.io/v1/login">…</form>');
      let ext = false;
      try { const t = new URL(next, 'https://app.pixelo.io'); ext = !/(^|\.)pixelo\.io$/.test(t.hostname); } catch (e) {}
      if (ext) return R(302, { Location: next, 'X-Note': 'preuve ' + proof('PX-REDIR') }, `Redirection vers ${next}\n(un utilisateur qui clique sur un lien pixelo.io atterrit sur un domaine externe)`);
      return R(302, { Location: next }, '');
    }
    return H(404, '<h1>404</h1>');
  },
  'api.pixelo.io'(m, u, h, b) {
    const p = clean(u.pathname);
    if (p === '/' || p === '/v1/docs') return J(200, {
      api: 'Pixelo API v1',
      routes: {
        'POST /v1/login': 'body {"email","password"} : renvoie un JWT',
        'GET /v1/moi': 'profil (Authorization: Bearer <jwt>)',
        'POST /v1/import': 'body {"url"} : importe une image depuis une URL',
        'GET /v1/admin/stats': 'statistiques, réservé aux administrateurs',
        'POST /v1/mot-de-passe-oublie': 'body {"email"}'
      }
    });
    if (p === '/v1/login') {
      if (m !== 'POST') return J(405, { erreur: 'Utilise POST' });
      const d = jb(b);
      if (!d) return J(400, { erreur: 'Corps JSON attendu' });
      if (d.email === 'testeur@pixelo.io' && d.password === 'Test1234!') return J(200, { token: JWT_ORIG, expire_dans: 3600 });
      return J(401, { erreur: 'Identifiants incorrects' });
    }
    if (p === '/v1/mot-de-passe-oublie') return J(200, { message: 'Si ce compte existe, un e-mail vient de partir.' });
    const a = authPx(h);
    if (a.err) return J(401, { erreur: a.err });
    if (p === '/v1/moi') return J(200, { utilisateur: a.payload.sub, role: a.payload.role, photos: 12 });
    if (p === '/v1/admin/stats') {
      if (a.payload.role !== 'admin') return J(403, { erreur: 'Réservé aux comptes dont le rôle est admin' });
      return J(200, { utilisateurs: 184203, photos: 9120455, revenus_mois: '41 870 €', cles_api_actives: 37, preuve: proof('PX-JWT') });
    }
    if (p === '/v1/import') {
      const raw = (m === 'GET' ? u.searchParams.get('url') : (jb(b) || {}).url) || '';
      if (!raw) return J(400, { erreur: 'Paramètre url manquant' });
      if (/169\.254\.169\.254|localhost|127\.0\.0\.1|metadata/i.test(raw)) return J(400, { erreur: 'URL interdite par le filtre de sécurité' });
      let t; try { t = new URL(raw); } catch (e) { return J(400, { erreur: 'URL invalide' }); }
      if (!/^https?:$/.test(t.protocol)) return J(400, { erreur: 'Seuls http et https sont acceptés' });
      const host = t.hostname;
      if (host === '169.254.169.254' || host === '[::ffff:a9fe:a9fe]') {
        const c = metadata(clean(t.pathname));
        return J(c ? 200 : 404, { statut: c ? 'import effectué' : 'échec', type_detecte: 'text/plain', apercu: c || '404 - Not Found' });
      }
      if (host === '127.0.0.1' || host === '[::1]' || host === '0.0.0.0') return J(200, { statut: 'import effectué', type_detecte: 'text/html', apercu: '<h1>Welcome to nginx!</h1>' });
      return J(200, { statut: 'import effectué', type_detecte: 'image/jpeg', taille: '48 213 octets' });
    }
    return NF();
  },

  /* Banque Nordvik */
  'api.nordvik.bank'(m, u, h, b, ctx) {
    const p = clean(u.pathname);
    const nv = S.nv;
    if (p === '/' || p === '/v1/docs') return J(200, {
      api: 'Nordvik Sandbox API',
      obligatoire: 'X-Bug-Bounty: <pseudo>',
      routes: {
        'POST /v1/auth': 'body {"client","pin"}',
        'GET /v1/comptes': 'soldes',
        'POST /v1/virement': 'body {"de","vers","montant"} ; comptes : courant, epargne',
        'GET /v1/profil': 'profil client',
        'PATCH /v1/profil': 'seuls email et telephone sont modifiables',
        'POST /v1/graphql': 'body {"query"}',
        'POST /v1/sandbox/reset': 'remet le bac à sable à zéro'
      }
    });
    if (p === '/v1/auth') {
      if (m !== 'POST') return J(405, { erreur: 'Utilise POST' });
      const d = jb(b) || {};
      if (d.client === 'testeur' && String(d.pin) === '0000') return J(200, { token: 'nv_sbx_7f2c91d4', type: 'Bearer' });
      return J(401, { erreur: 'Identifiants incorrects' });
    }
    if (bearer(h) !== 'nv_sbx_7f2c91d4') return J(401, { erreur: 'Authentification requise' });
    if (p === '/v1/sandbox/reset') { S.nv = freshNv(); save(); return J(200, { message: 'Bac à sable réinitialisé', courant: 100, epargne: 0 }); }
    if (p === '/v1/comptes') return J(200, { comptes: [{ id: 'courant', iban: 'FR76 3000 1007 9412 3456 7890 185', solde: nv.courant }, { id: 'epargne', iban: 'FR76 3000 1007 9412 3456 7890 286', solde: nv.epargne }] });
    if (p === '/v1/virement') {
      if (m !== 'POST') return J(405, { erreur: 'Utilise POST' });
      const d = jb(b);
      if (!d) return J(400, { erreur: 'Corps JSON attendu' });
      const de = d.de, vers = d.vers, mt = Number(d.montant);
      if (!['courant', 'epargne'].includes(de) || !['courant', 'epargne'].includes(vers) || de === vers) return J(400, { erreur: 'Comptes invalides' });
      if (!Number.isFinite(mt) || mt <= 0) return J(400, { erreur: 'Montant invalide' });
      const dispo = ctx.snap ? ctx.snap[de] : nv[de];
      if (mt > dispo) return J(422, { erreur: 'Solde insuffisant', solde: nv[de] });
      nv[de] = +(nv[de] - mt).toFixed(2); nv[vers] = +(nv[vers] + mt).toFixed(2);
      save();
      const out = { statut: 'virement exécuté', montant: mt, soldes: { courant: nv.courant, epargne: nv.epargne } };
      if (nv[de] < 0) { out.alerte = `Le compte ${de} est passé en négatif : la vérification du solde et le débit ne sont pas atomiques.`; out.preuve = proof('NV-RACE'); }
      return J(200, out);
    }
    if (p === '/v1/profil') {
      if (m === 'GET') return J(200, nv.profil);
      if (m === 'PATCH' || m === 'PUT') {
        const d = jb(b);
        if (!d || typeof d !== 'object') return J(400, { erreur: 'Corps JSON attendu' });
        const sensibles = ['role', 'plafond_virement', 'kyc_valide', 'client'];
        const touched = Object.keys(d).filter(k => sensibles.includes(k));
        for (const k of Object.keys(d)) if (k in nv.profil) nv.profil[k] = d[k];
        save();
        const out = { message: 'Profil mis à jour', profil: nv.profil };
        if (touched.length) out.preuve = proof('NV-MASS');
        return J(200, out);
      }
      return J(405, { erreur: 'Méthode non autorisée' });
    }
    if (p === '/v1/graphql') {
      if (m !== 'POST') return J(405, { erreur: 'Utilise POST' });
      const q = String((jb(b) || {}).query || '');
      if (!q) return J(400, { errors: [{ message: 'Champ query manquant' }] });
      if (/__schema|__type/.test(q)) return J(200, { data: { __schema: { queryType: { name: 'Query' }, types: [
        { name: 'Query', fields: [{ name: 'moi', type: 'Client' }, { name: 'client', args: ['id: ID!'], type: 'Client' }] },
        { name: 'Client', fields: [{ name: 'id', type: 'ID' }, { name: 'nom', type: 'String' }, { name: 'email', type: 'String' }, { name: 'score_risque', type: 'Int' }, { name: 'notesInternes', type: 'String', isDeprecated: true, deprecationReason: 'usage interne uniquement' }] }
      ] } } });
      if (/notesInternes/.test(q)) return J(200, { data: { moi: { nom: 'Testeur', notesInternes: `Compte bac à sable. Mot de passe du back-office conformité : Fj0rd!2026. Ne pas exposer. preuve : ${proof('NV-GQL')}` } } });
      if (/moi|client/.test(q)) return J(200, { data: { moi: { id: 'c_88412', nom: 'Testeur', email: 'testeur@nordvik.bank', score_risque: 12 } } });
      return J(400, { errors: [{ message: 'Champ inconnu dans la requête' }] });
    }
    return NF();
  }
};

const OOS_PAGES = {
  'blog.croissanterie-doree.fr': () => H(200, '<h1>Le blog de la Croissanterie</h1>\n<p>Propulsé par WordPress 5.2</p>\n<a href="/wp-admin/">Connexion</a>'),
  'paiement.croissanterie-doree.fr': () => H(200, '<h1>PayVite</h1>\n<p>Passerelle de paiement sécurisée.</p>'),
  'cdn.pixelo.io': () => T(200, 'CDN : 403 listing disabled'),
  'status.pixelo.io': () => H(200, '<h1>Pixelo Status</h1><p>Tous les systèmes sont opérationnels.</p>'),
  '*.pixelo-legacy.com': () => H(200, '<h1>phpMyAdmin 4.0.10</h1>\n<p>Bienvenue sur phpMyAdmin.</p>'),
  'www.nordvik.bank': () => H(200, '<h1>Nordvik</h1><p>La banque qui vient du froid.</p>'),
  'mobile.nordvik.bank': () => J(200, { env: 'production', debug: true }),
  '*.nordvik-partenaires.com': () => H(200, '<h1>Portail partenaires</h1><p>Identifiez-vous.</p>')
};

/* JWT Pixelo */
const b64u = s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const b64d = s => { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return decodeURIComponent(escape(atob(s))); };
const JWT_ORIG = b64u('{"alg":"HS256","typ":"JWT"}') + '.' + b64u('{"sub":"testeur","role":"user","iat":1764633600}') + '.kM3qZr8vT1xYbN6wHc0pLs2dFj9uA4eRiG7oQ5nWtEk';
function authPx(h) {
  const t = bearer(h);
  if (!t) return { err: 'Jeton manquant' };
  if (t === JWT_ORIG) return { payload: { sub: 'testeur', role: 'user' } };
  const parts = t.split('.');
  if (parts.length < 2) return { err: 'Jeton mal formé' };
  let hd, pl;
  try { hd = JSON.parse(b64d(parts[0])); pl = JSON.parse(b64d(parts[1])); } catch (e) { return { err: 'Jeton mal formé' }; }
  if (String(hd.alg || '').toLowerCase() === 'none' && pl && typeof pl === 'object') return { payload: pl };
  return { err: 'Signature invalide' };
}
function metadata(p) {
  const M = {
    '/': 'latest/', '/latest': 'meta-data/\nuser-data',
    '/latest/meta-data': 'ami-id\nhostname\ninstance-id\nlocal-ipv4\niam/',
    '/latest/meta-data/ami-id': 'ami-0c9f4d1e7b2a8f3d6',
    '/latest/meta-data/hostname': 'ip-10-0-1-23.eu-west-3.compute.internal',
    '/latest/meta-data/instance-id': 'i-04b7e2c9d1f8a6e30',
    '/latest/meta-data/local-ipv4': '10.0.1.23',
    '/latest/meta-data/iam': 'info\nsecurity-credentials/',
    '/latest/meta-data/iam/info': '{"InstanceProfileArn":"arn:aws:iam::419283746512:instance-profile/pixelo-import"}',
    '/latest/meta-data/iam/security-credentials': 'pixelo-import-role',
    '/latest/user-data': '#!/bin/bash\napt-get update && systemctl start pixelo-api'
  };
  if (p === '/latest/meta-data/iam/security-credentials/pixelo-import-role') return JSON.stringify({
    Code: 'Success', Type: 'AWS-HMAC', AccessKeyId: 'ASIAWX3PIXELO7Q2K9DF',
    SecretAccessKey: 'r8Jx2/pXlo+Kd9FvQm4TzW1bYc7HnLs0aE6uGiRt', Token: 'IQoJb3JpZ2luX2Vj…(tronqué)',
    Expiration: '2026-12-31T23:59:59Z', preuve: proof('PX-SSRF')
  }, null, 2);
  return M[p] || null;
}

/* point d'entrée */
function route(req, ctx) {
  let u;
  try { u = new URL(req.url.trim()); } catch (e) { return R(0, {}, 'URL invalide. Exemple : https://www.croissanterie-doree.fr/'); }
  if (!/^https?:$/.test(u.protocol)) return R(0, {}, 'Seuls http:// et https:// sont pris en charge.');
  const host = u.hostname.toLowerCase();
  const f = findProgram(host);
  if (!f) return R(0, {}, `Impossible de résoudre ${host}.\nCet hôte n'appartient à aucun programme de la plateforme.`);
  const p = f.p;
  if (!S.unl[p.id]) return J(403, { plateforme: `Tu n'as pas encore accès au programme ${p.nom}.`, condition: `${p.unlock} de réputation` }, { Server: 'BBS-Gateway' });
  if (!f.inScope) {
    if (!ctx.pen.has('oos')) { const first = !S.oos[host]; S.oos[host] = (S.oos[host] || 0) + 1; penalty(p.id, `test hors périmètre sur ${host}`, first ? 10 : 2); ctx.pen.add('oos'); }
    const key = Object.keys(OOS_PAGES).find(k => match(host, k));
    return OOS_PAGES[key]();
  }
  if (p.id === 'nv') {
    if ((req.h['x-bug-bounty'] || '').trim().toLowerCase() !== S.pseudo.toLowerCase()) {
      if (!ctx.pen.has('hdr')) { penalty('nv', 'en-tête X-Bug-Bounty absent ou incorrect', 5); ctx.pen.add('hdr'); }
      return J(400, { erreur: 'Requête rejetée. Identifie-toi avec l\'en-tête X-Bug-Bounty: <ton pseudo>' }, { Server: 'NordvikWAF' });
    }
  }
  lastUrl = req.m + ' ' + req.url.trim();
  return HOSTS[host](req.m, u, req.h, req.b, ctx);
}

/* ---------- console ---------- */
const parseHeaders = t => { const o = {}; for (const l of t.split('\n')) { const i = l.indexOf(':'); if (i > 0) o[l.slice(0, i).trim().toLowerCase()] = l.slice(i + 1).trim(); } return o; };
function readReq() { return { m: $('#m').value, url: $('#url').value, hdRaw: $('#hd').value, b: $('#bd').value, h: parseHeaders($('#hd').value) }; }
function fmtResp(r) {
  const head = Object.entries(r.headers).map(([k, v]) => `${k}: ${v}`).join('\n');
  return (head ? head + '\n\n' : '') + r.body;
}
function showResp(r, extra) {
  const cls = 's' + String(r.status)[0];
  $('#rs').innerHTML = `<span class="st ${cls}">${r.status || '—'} ${esc(ST[r.status] || '')}</span>${extra ? `<span>${esc(extra)}</span>` : ''}`;
  $('#rb').textContent = fmtResp(r);
}
function pushHist(req, status) {
  S.hist.unshift({ m: req.m, url: req.url.trim(), hd: req.hdRaw, b: req.b, s: status });
  if (S.hist.length > 40) S.hist.length = 40;
  save(); renderHist();
}
function sendOne() {
  const req = readReq();
  if (!req.url.trim()) { toast('Indique une URL.'); return; }
  const r = route(req, { pen: new Set() });
  showResp(r);
  pushHist(req, r.status);
  renderProofs();
}
function sendBatch() {
  const req = readReq();
  const n = Math.max(2, Math.min(50, parseInt($('#n').value, 10) || 2));
  if (!req.url.trim()) { toast('Indique une URL.'); return; }
  let host = ''; try { host = new URL(req.url.trim()).hostname.toLowerCase(); } catch (e) {}
  const f = host && findProgram(host);
  if (n > 20 && f && S.unl[f.p.id]) {
    penalty(f.p.id, `${n} requêtes simultanées : test de charge interdit`, 8);
    showResp(R(0, {}, 'Envoi refusé par la plateforme : plus de 20 requêtes simultanées s\'apparente à un test de charge.'));
    return;
  }
  const ctx = { pen: new Set(), snap: JSON.parse(JSON.stringify(S.nv)) };
  const res = [];
  for (let i = 0; i < n; i++) res.push(route(req, ctx));
  const counts = {};
  res.forEach(r => counts[r.status] = (counts[r.status] || 0) + 1);
  const resume = Object.entries(counts).map(([s, c]) => `${c} × ${s}`).join(', ');
  const last = res[res.length - 1];
  showResp(last, `${n} requêtes simultanées : ${resume}`);
  $('#rb').textContent = res.map((r, i) => `── Requête ${i + 1}/${n} : ${r.status} ${ST[r.status] || ''}\n${r.body}`).join('\n\n');
  pushHist(req, last.status);
  renderProofs();
}
function renderHist() {
  $('#hist').innerHTML = S.hist.length ? S.hist.map((x, i) => `<li><button type="button" data-i="${i}"><span class="meth">${esc(x.m)}</span><span class="u">${esc(x.url)}</span><span class="code">${x.s || '—'}</span></button></li>`).join('') : '<li class="empty">Tes requêtes apparaîtront ici. Clique sur une ligne pour la rejouer.</li>';
}
function loadReq(x) { $('#m').value = x.m; $('#url').value = x.url; $('#hd').value = x.hd || ''; $('#bd').value = x.b || ''; }

/* ---------- rapports ---------- */
function grade(r) {
  const prog = P[r.prog];
  const pr = r.preuve.trim().toUpperCase();
  const vid = Object.keys(PROOF).find(k => PROOF[k] === pr);
  const out = { statut: '', cls: 'ko', prime: 0, rep: 0, score: null, notes: [], vid: null };
  if (!vid) {
    if (prog.exclus.includes(r.type)) { out.statut = 'Informatif'; out.rep = -2; out.notes.push(`Le type « ${r.type} » est explicitement exclu de ce programme. Relis la politique avant de soumettre.`); }
    else { out.statut = 'Non applicable'; out.rep = -3; out.notes.push(pr ? 'La preuve jointe est invalide : elle ne correspond à aucune faille reproduite avec ton compte.' : 'Impossible de reproduire : aucune preuve jointe. Ajoute le jeton BB-… renvoyé par le serveur vulnérable.'); }
    return out;
  }
  const v = VULNS[vid];
  if (v.prog !== r.prog) { out.statut = 'Non applicable'; out.rep = -3; out.notes.push(`Cette preuve concerne un autre programme (${P[v.prog].nom}).`); return out; }
  if (S.found[vid]) { out.statut = 'Doublon'; out.cls = 'dup'; out.notes.push('Cette faille a déjà été signalée et corrigée. Rapport fermé comme doublon.'); return out; }
  let sc = 0;
  if (r.type === v.type) sc += 35; else out.notes.push(`Type reclassé en « ${v.type} ».`);
  const d = Math.abs(SEVS.indexOf(r.sev) - SEVS.indexOf(v.sev));
  if (d === 0) sc += 25; else if (d === 1) { sc += 12; out.notes.push(`Sévérité ajustée à « ${v.sev} ».`); } else out.notes.push(`Sévérité très éloignée de notre évaluation (« ${v.sev} »).`);
  if (r.url.includes(v.path)) sc += 15; else out.notes.push("L'URL indiquée ne pointe pas vers l'endpoint vulnérable.");
  const et = r.etapes.trim().length;
  if (et >= 120) sc += 15; else if (et >= 60) { sc += 7; out.notes.push('Étapes de reproduction un peu courtes : détaille les requêtes envoyées.'); } else out.notes.push('Étapes de reproduction insuffisantes.');
  const im = r.impact.trim().length;
  if (im >= 40) sc += 10; else if (im >= 15) { sc += 5; out.notes.push("Impact à développer : qu'est-ce qu'un attaquant obtient concrètement ?"); } else out.notes.push('Impact non décrit.');
  if (!out.notes.length) out.notes.push('Rapport exemplaire, reproduit du premier coup. Merci !');
  out.score = sc; out.vid = vid; out.cls = 'ok';
  out.statut = r.type === v.type ? 'Résolu' : 'Résolu (reclassé)';
  out.prime = Math.round(v.prime * Math.max(sc, 30) / 100 / 10) * 10;
  out.rep = Math.max(1, Math.round(v.rep * sc / 100));
  return out;
}
function submitReport(e) {
  e.preventDefault();
  const r = { prog: $('#r-prog').value, titre: $('#r-titre').value.trim(), type: $('#r-type').value, sev: $('#r-sev').value, url: $('#r-url').value.trim(), etapes: $('#r-etapes').value, impact: $('#r-impact').value, preuve: $('#r-preuve').value };
  if (!r.prog) { toast('Aucun programme accessible.'); return; }
  const g = grade(r);
  const rep = Object.assign({ id: S.reports.length + 1, t: Date.now() }, r, g);
  S.reports.unshift(rep);
  if (g.vid) { S.found[g.vid] = { t: Date.now(), score: g.score }; S.gains += g.prime; }
  if (g.rep) addRep(g.rep, r.prog, `rapport n°${rep.id} « ${r.titre} » : ${g.statut.toLowerCase()}`);
  save();
  toast(g.vid ? `Rapport ${g.statut.toLowerCase()} : +${fmtEur(g.prime)}, ${g.rep >= 0 ? '+' : ''}${g.rep} réputation` : `Rapport classé « ${g.statut} ».`, g.vid ? 'good' : (g.cls === 'dup' ? '' : 'bad'));
  if (g.vid) $('#rep').reset();
  renderAll();
}
function renderReports() {
  const avail = PROGRAMS.filter(p => S.unl[p.id]);
  const cur = $('#r-prog').value;
  $('#r-prog').innerHTML = avail.map(p => `<option value="${p.id}">${esc(p.nom)}</option>`).join('');
  if (cur && S.unl[cur]) $('#r-prog').value = cur;
  $('#reports').innerHTML = S.reports.length ? S.reports.map(r => `
    <article class="ticket ${r.cls}">
      <header><h4>n°${r.id} · ${esc(r.titre)}</h4><span class="badge ${r.cls}">${esc(r.statut)}</span></header>
      <div class="meta">${esc(P[r.prog].nom)} · ${esc(r.type)} · ${esc(r.sev)} · ${new Date(r.t).toLocaleString('fr-FR')}</div>
      <div class="tri"><b>${esc(P[r.prog].triage)}</b><ul>${r.notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul></div>
      <div class="score">${r.score != null ? `<span>Qualité ${r.score}/100</span>` : ''}${r.prime ? `<span>Prime ${fmtEur(r.prime)}</span>` : ''}<span>Réputation ${r.rep >= 0 ? '+' : ''}${r.rep}</span></div>
    </article>`).join('') : '<div class="empty">Aucun rapport pour le moment.</div>';
}
function renderProofs() {
  const ids = Object.keys(S.seen).filter(id => PROOF[id]);
  $('#proofs').innerHTML = ids.length ? ids.map(id => `<li><code>${esc(PROOF[id])}</code><span class="badge ${S.found[id] ? 'ok' : ''}">${S.found[id] ? 'signalée' : 'à signaler'}</span><span class="from">${esc(S.seen[id].url || '')}</span></li>`).join('') : '<li class="muted small">Aucune preuve pour l\'instant.</li>';
}

/* ---------- vues ---------- */
function renderStats() {
  const nFound = Object.keys(S.found).length;
  const next = PROGRAMS.find(p => !S.unl[p.id]);
  const prev = [...PROGRAMS].reverse().find(p => S.unl[p.id]);
  let nextHtml;
  if (next) {
    const base = prev ? prev.unlock : 0;
    const pct = Math.max(0, Math.min(100, (S.rep - base) / (next.unlock - base) * 100));
    nextHtml = `<div class="k">Prochain accès : ${esc(next.nom)} à ${next.unlock} de réputation</div><div class="meter"><i style="width:${pct.toFixed(0)}%"></i></div>`;
  } else {
    nextHtml = `<div class="k">Tous les programmes sont ouverts. Failles trouvées : ${nFound}/9</div><div class="meter"><i style="width:${(nFound / 9 * 100).toFixed(0)}%"></i></div>`;
  }
  $('#stats').innerHTML = `<div class="in">
    <div class="stat"><div class="k">Chercheur</div><div class="v">${esc(S.pseudo || '…')}</div></div>
    <div class="stat"><div class="k">Réputation</div><div class="v ${S.rep < 0 ? 'neg' : ''}">${S.rep}</div></div>
    <div class="stat"><div class="k">Primes gagnées</div><div class="v">${fmtEur(S.gains)}</div></div>
    <div class="stat"><div class="k">Rang</div><div class="v">${rank(S.rep)}</div></div>
    <div class="next">${nextHtml}</div></div>`;
}
let openProg = null;
function renderPrograms() {
  const el = $('#v-programmes');
  if (openProg) { el.innerHTML = progDetail(P[openProg]); return; }
  el.innerHTML = `<div><div class="viewhead"><h2>Programmes de bug bounty</h2><p>Choisis une cible, lis attentivement le périmètre et les règles, puis passe à la console. Les primes dépendent de la sévérité et de la qualité du rapport.</p></div>
  <div class="grid">${PROGRAMS.map(p => {
    const vs = Object.keys(VULNS).filter(k => VULNS[k].prog === p.id);
    const open = !!S.unl[p.id];
    return `<button type="button" class="card ${open ? '' : 'locked'}" data-prog="${p.id}" ${open ? '' : 'aria-disabled="true"'}>
      <div class="logo" style="background:${p.couleur}">${p.sigle}</div>
      <h3>${esc(p.nom)}</h3>
      <div class="tags"><span class="tag ${p.acces === 'Privé' ? 'priv' : 'pub'}">${p.acces}</span><span class="tag">${esc(p.secteur)}</span><span class="tag">jusqu'à ${p.primes[3][1]}</span></div>
      <p>${esc(p.pitch)}</p>
      <div class="prog-foot"><span>${open ? 'Accessible' : `Verrouillé : ${p.unlock} de réputation`}</span><span class="dots" aria-label="Failles signalées">${vs.map(k => `<i class="${S.found[k] ? 'on' : ''}"></i>`).join('')}</span></div>
    </button>`;
  }).join('')}</div></div>`;
}
function progDetail(p) {
  const vs = Object.keys(VULNS).filter(k => VULNS[k].prog === p.id);
  const nh = S.hints[p.id] || 0;
  return `<div>
  <button class="back" type="button" data-back>← Tous les programmes</button>
  <div class="dhead"><div class="logo" style="background:${p.couleur}">${p.sigle}</div><div><h2>${esc(p.nom)}</h2><div class="tags"><span class="tag ${p.acces === 'Privé' ? 'priv' : 'pub'}">${p.acces}</span><span class="tag">${esc(p.secteur)}</span><span class="tag">${vs.filter(k => S.found[k]).length}/${vs.length} failles signalées</span></div></div></div>
  <div class="dgrid">
    <div>
      <div class="box"><h3>Périmètre</h3>
        <table class="stack"><thead><tr><th>Hôte</th><th>Statut</th><th>Description</th><th></th></tr></thead><tbody>
        ${p.scope.map(s => `<tr><td data-l="Hôte"><code>${esc(s[0])}</code></td><td data-l="Statut" class="in-s">Dans le périmètre</td><td data-l="Description">${esc(s[1])}</td><td data-l=""><button class="btn mini" type="button" data-open="https://${esc(s[0])}/">Console</button></td></tr>`).join('')}
        ${p.oos.map(s => `<tr><td data-l="Hôte"><code>${esc(s[0])}</code></td><td data-l="Statut" class="out-s">Hors périmètre</td><td data-l="Description">${esc(s[1])}</td><td></td></tr>`).join('')}
        </tbody></table>
      </div>
      <div class="box"><h3>Règles</h3><ul>${p.regles.map(r => `<li>${esc(r)}</li>`).join('')}</ul>
        <h3 style="margin-top:1em">Exclusions</h3><p class="muted" style="margin:0">Ces types de rapports ne sont pas acceptés : ${p.exclus.map(esc).join(', ')}.</p></div>
      <div class="box"><h3>Compte de test</h3><p style="margin-top:0">${esc(p.compte.label)}</p>
        <pre class="hint mono">${esc(p.compte.hd.replace('{pseudo}', S.pseudo))}${p.compte.body ? '\n\n' + esc(p.compte.body) : ''}</pre>
        <button class="btn mini" type="button" data-acct="${p.id}">Copier dans la console</button></div>
    </div>
    <div>
      <div class="box"><h3>Grille des primes</h3><table><tbody>${p.primes.map(x => `<tr><td>${x[0]}</td><td class="num">${x[1]}</td></tr>`).join('')}</tbody></table></div>
      <div class="box"><h3>Indices</h3>
        ${p.indices.slice(0, nh).map(t => `<div class="hint">${esc(t)}</div>`).join('') || '<p class="muted small" style="margin-top:0">Les indices sont gratuits, mais essaie d\'abord seul.</p>'}
        ${nh < p.indices.length ? `<button class="btn mini" type="button" data-hint="${p.id}">Révéler un indice (${nh}/${p.indices.length})</button>` : ''}
      </div>
    </div>
  </div></div>`;
}
function renderJournal() {
  $('#journal').innerHTML = S.journal.length ? S.journal.map(j => `<div class="jrow"><time>${new Date(j.t).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</time><div><b>${esc(P[j.prog] ? P[j.prog].nom : '')}</b> : ${esc(j.msg)}</div><span class="pts ${j.pts < 0 ? 'neg' : 'pos'}">${j.pts > 0 ? '+' : ''}${j.pts}</span></div>`).join('') : '<div class="empty">Rien à signaler. Continue comme ça.</div>';
}
function renderHof() {
  const n = Object.keys(S.found).length;
  const pen = S.journal.filter(j => j.pts < 0).reduce((a, j) => a + j.pts, 0);
  $('#v-honneur').innerHTML = `<div><div class="viewhead"><h2>Tableau d'honneur</h2><p>${n}/9 failles signalées. Les noms se dévoilent quand le rapport est accepté.</p></div>
  <div class="hof">${Object.entries(VULNS).map(([k, v]) => `<div class="vslot ${S.found[k] ? 'on' : ''}"><div class="p">${esc(P[v.prog].nom)} · ${S.found[k] ? esc(v.sev) : '?'}</div><b>${S.found[k] ? esc(v.nom) : 'Faille non découverte'}</b><div class="p">${S.found[k] ? `${esc(v.type)} · qualité ${S.found[k].score}/100` : '—'}</div></div>`).join('')}</div>
  ${n === 9 ? `<div class="cert"><p class="muted">Certificat de fin de saison</p><h2>Chasseur de bugs accompli</h2><div class="who">${esc(S.pseudo)}</div><p>9 failles sur 9 · ${fmtEur(S.gains)} de primes · réputation ${S.rep} · rang ${rank(S.rep)}${pen ? ` · ${-pen} points perdus en pénalités` : ' · aucune pénalité'}</p></div>` : ''}</div>`;
}
function renderAll() { renderStats(); renderPrograms(); renderReports(); renderProofs(); renderJournal(); renderHof(); renderHist(); }

/* ---------- navigation ---------- */
const VIEWS = ['programmes', 'console', 'rapports', 'journal', 'honneur'];
function show() {
  const h = location.hash.slice(1);
  const v = VIEWS.includes(h) ? h : 'programmes';
  for (const x of VIEWS) $('#v-' + x).hidden = x !== v;
  document.querySelectorAll('#tabs a').forEach(a => { if (a.dataset.v === v) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  if (v === 'honneur') renderHof();
  if (v === 'journal') renderJournal();
}
function go(v) { if (location.hash === '#' + v) show(); else location.hash = v; window.scrollTo(0, 0); }

/* ---------- toasts ---------- */
function toast(msg, kind) {
  const t = document.createElement('div');
  t.className = 'toast ' + (kind || '');
  t.textContent = msg;
  const box = $('#toasts');
  box.appendChild(t);
  while (box.children.length > 3) box.firstChild.remove();
  setTimeout(() => t.remove(), 4800);
}

/* ---------- événements ---------- */
$('#req').addEventListener('submit', e => { e.preventDefault(); sendOne(); });
$('#batch').addEventListener('click', sendBatch);
$('#clr').addEventListener('click', () => { $('#hd').value = ''; $('#bd').value = ''; });
$('#hist').addEventListener('click', e => { const b = e.target.closest('button[data-i]'); if (b) loadReq(S.hist[+b.dataset.i]); });
$('#rep').addEventListener('submit', submitReport);
$('#v-programmes').addEventListener('click', e => {
  const c = e.target.closest('[data-prog]');
  if (c) { if (S.unl[c.dataset.prog]) { openProg = c.dataset.prog; renderPrograms(); window.scrollTo(0, 0); } else toast(`Programme verrouillé : il faut ${P[c.dataset.prog].unlock} de réputation.`); return; }
  if (e.target.closest('[data-back]')) { openProg = null; renderPrograms(); return; }
  const o = e.target.closest('[data-open]');
  if (o) { $('#m').value = 'GET'; $('#url').value = o.dataset.open; go('console'); return; }
  const a = e.target.closest('[data-acct]');
  if (a) {
    const p = P[a.dataset.acct];
    $('#hd').value = p.compte.hd.replace('{pseudo}', S.pseudo);
    $('#bd').value = p.compte.body || '';
    if (p.id === 'px') { $('#m').value = 'POST'; $('#url').value = 'https://api.pixelo.io/v1/login'; }
    if (p.id === 'nv') { $('#m').value = 'POST'; $('#url').value = 'https://api.nordvik.bank/v1/auth'; }
    if (p.id === 'cd') { $('#m').value = 'GET'; $('#url').value = 'https://api.croissanterie-doree.fr/v1/moi'; }
    go('console'); return;
  }
  const hb = e.target.closest('[data-hint]');
  if (hb) { S.hints[hb.dataset.hint] = (S.hints[hb.dataset.hint] || 0) + 1; save(); renderPrograms(); }
});
let resetArm = 0;
$('#reset').addEventListener('click', () => {
  if (Date.now() - resetArm > 4000) { resetArm = Date.now(); $('#reset').textContent = 'Clique encore pour tout effacer'; setTimeout(() => { $('#reset').textContent = 'Recommencer la partie'; }, 4000); return; }
  S = fresh(); save(); openProg = null; $('#reset').textContent = 'Recommencer la partie'; start();
});
$('#onb').addEventListener('submit', async e => {
  e.preventDefault();
  const v = $('#pseudo').value.trim();
  if (!/^[A-Za-z0-9_-]{3,20}$/.test(v)) { toast('Pseudo invalide : 3 à 20 caractères, lettres, chiffres, - ou _.'); return; }
  S.pseudo = v; save();
  $('#modal').hidden = true;
  await makeProofs(); renderAll(); go('programmes');
});
window.addEventListener('hashchange', show);
$('#r-type').innerHTML = TYPES.map(t => `<option>${esc(t)}</option>`).join('');
$('#r-sev').innerHTML = SEVS.map(t => `<option>${t}</option>`).join('');

async function start() {
  if (!S.pseudo) { $('#modal').hidden = false; renderAll(); setTimeout(() => $('#pseudo').focus(), 50); return; }
  $('#modal').hidden = true;
  await makeProofs(); checkUnlocks(); renderAll(); show();
}
show();
start();
}
