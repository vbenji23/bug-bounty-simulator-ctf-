
site est en ligne sur https://vbenji23.github.io/bug-bounty-simulator-ctf-/

# Bug Bounty Simulator

Simulateur de chasse aux bugs dans le navigateur. Tu joues un chercheur en sécurité face à trois entreprises fictives qui ont ouvert un programme de bug bounty. Tu dois trouver les failles, en apporter la preuve et rédiger des rapports. Le site les fait trier par une équipe de sécurité simulée.

L'objectif est de reproduire le vrai métier, pas seulement l'exploitation :

- **Le périmètre compte.** Chaque programme liste des hôtes dans le scope et hors scope. Tester un hôte hors périmètre coûte de la réputation.
- **Les règles comptent.** Certains programmes imposent un en-tête d'identification ou interdisent les tests de charge.
- **Le rapport compte.** Le triage automatique note le type de faille, la sévérité, l'endpoint, les étapes de reproduction et l'impact. La prime dépend de cette note.
- **La réputation ouvre des portes.** Les programmes plus difficiles, dont un programme privé sur invitation, se débloquent avec la réputation.

## Les programmes

| Programme | Accès | Thème |
|---|---|---|
| Croissanterie Dorée | Public, dès le départ | Boutique en ligne et API mobile |
| Pixelo | Public, 15 de réputation | Startup de photos hébergée sur le cloud |
| Banque Nordvik | Privé, 40 de réputation | API bancaire en bac à sable |

Il y a 9 failles à trouver au total, de sévérité faible à critique.

## Jouer

- En ligne : activer GitHub Pages sur la branche `main` (dossier racine).
- En local : ouvrir `index.html`, ou lancer `python3 -m http.server` dans le dossier puis aller sur `http://localhost:8000`.

La partie est sauvegardée dans le navigateur (localStorage).

## Comment ça marche

- **Console de requêtes** : méthode, URL, en-têtes, corps, ainsi qu'un mode « envoi en parallèle ». Elle sert de proxy simulé : aucune requête ne quitte le navigateur, et tous les domaines sont fictifs.
- **Preuves** : quand une faille est réellement exploitée, la réponse contient un jeton `BB-…`. Ce jeton est dérivé du pseudo du joueur, donc la preuve d'un autre joueur est refusée.
- **Triage** : un rapport sans preuve est classé « Non applicable ». Un type exclu par le programme est classé « Informatif ». Une faille déjà signalée est un « Doublon ».

## Compétences travaillées

Reconnaissance, lecture de documentation d'API, contrôle d'accès, XSS, SSRF et contournement de filtre, JWT, redirections, conditions de course, mass assignment, GraphQL, et rédaction de rapports de vulnérabilité.

## Stack

HTML, CSS et JavaScript sans dépendance ni build.

---

Projet pédagogique : les entreprises, domaines, personnes et données sont fictifs.
