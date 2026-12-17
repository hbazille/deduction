# Atelier de déduction naturelle

Une page web pour apprendre la déduction naturelle (logique du premier ordre, classique) en manipulant des blocs façon Scratch.

## Lancer

Ouvrir `index.html` dans un navigateur suffit (y compris en `file://`) : l'application assemblée, `dist/app.js`, est fournie avec le projet. Pour servir le dossier :

```
npm run serve        # http://localhost:8000 (ou : python3 -m http.server 8000)
```

## Développement

L'application est écrite en **TypeScript** (`src/`, mode strict) ; esbuild l'assemble en un seul script classique, `dist/app.js`, que charge `index.html`. Après une modification de `src/`, relancer `npm run build` (ou laisser tourner `npm run build:watch`). Les niveaux, eux, restent de simples fichiers de données (`levels/`), lus sans compilation.

Node 20 ou plus récent. Les tests et les outils, écrits en TypeScript, sont exécutés par `tsx` (installé avec les autres outils) : cela ne dépend ni de la version de Node ni de la façon dont il a été compilé. Les outils (TypeScript, esbuild, tsx, ESLint, Prettier, Playwright) ne servent qu'au développement : la page elle-même n'a aucune dépendance.

```
npm install                       # outils de développement
npm run build                     # src/ → dist/app.js (npm run build:watch : à chaque modification)
npm run typecheck                 # vérification des types (tsc)
npm test                          # tests du moteur (node:test) : logique, graphe, chaque niveau résolu
npm run test:e2e                  # assemble, puis tests de bout en bout dans Chromium (Playwright)
npm run lint                      # ESLint (typescript-eslint)
npm run format                    # Prettier (npm run format:check pour vérifier seulement)
npm run check                     # lint + formatage + types + tests du moteur
npm run proof -- <id-de-niveau>   # affiche la preuve rédigée et l'arbre LaTeX d'un niveau
```

Pour les tests de bout en bout, installer le navigateur une fois (`npx playwright install chromium`) ou indiquer un Chromium existant avec la variable `CHROMIUM_PATH`.

## Principe

- **Au démarrage d'un niveau**, les boîtes sont centrées horizontalement dans la zone visible et placées en haut ; si elles ne tiennent pas en largeur, le zoom s'ajuste (jusqu'à 50 %). Sans hypothèse de départ, la boîte « À montrer » est placée plus bas, en restant visible, pour laisser la place de construire la preuve au-dessus.
- **Recentrer** (bouton ⌖ au-dessus de la zone de travail, ou touche C) ramène toute la preuve dans la zone visible, en dézoomant si nécessaire. **Recommencer** (bouton ⟲, à côté) remet le niveau dans son état de départ ; Ctrl + Z permet de revenir à la preuve effacée.
- **Entrée à justifier** : amène à l'écran une entrée qui n'est reliée à rien, sélectionne sa boîte et fait clignoter l'entrée ; un nouveau clic passe à la suivante (de haut en bas, puis de gauche à droite).
- **Fils en retrait** (bouton à deux états) : un fil passe sous les boîtes, y compris celles qu'il relie par une entrée ou une sortie ordinaire. Il reste au-dessus des cadres dans lesquels il circule : ceux qui contiennent ses extrémités, et le cadre dont il relie un port intérieur (hypothèse introduite, conclusion à atteindre). Les étiquettes de formule comptent comme leur boîte. Le choix est mémorisé.
- **Écrire une formule incompatible avec les fils** : si la formule convient à la boîte mais pas aux fils déjà branchés, la fenêtre surligne ces fils en orange et propose de les supprimer avant d'appliquer la formule.
- **Attraper une boîte** : par son titre ou par n'importe quelle étiquette de formule ; seul le point ● d'un port tire un fil (zone de clic agrandie). Un simple clic sur une étiquette permet d'écrire sa formule.
- **Canevas libre** : on pose les boîtes de règle où l'on veut (glisser depuis la palette, ou clic pour poser au centre), on les déplace, on les supprime (× ou Suppr). Les prémisses sont des boîtes en haut, le but une boîte en bas. On fait défiler le canevas en le tirant ; Ctrl + molette ou les boutons − / + règlent le zoom.
- **Sélection multiple** : tracer un rectangle sur le fond du canevas sélectionne les boîtes qu'il contient entièrement ; Maj (ou Ctrl) + clic ajoute ou retire une boîte ; Ctrl + A sélectionne tout ; Échap désélectionne. Tirer une boîte sélectionnée déplace toute la sélection. Alt + glisser, le bouton du milieu, la molette ou un doigt font défiler le canevas.
- **Ordre d'empilement** : la barre au-dessus du canevas (quand des boîtes sont sélectionnées) et le clic droit proposent « Arrière-plan », « Premier plan » et « Supprimer ». Le contenu d'un cadre reste toujours devant ce cadre.
- **Entrées en haut, sortie en bas**, comme dans un arbre de Gentzen. On tire un fil d'une sortie vers une entrée (ou l'inverse). Tirer depuis une entrée déjà reliée débranche son fil. Un clic sur un fil le sélectionne (× pour le supprimer).
- **Défis** : un chapitre de niveaux sans prérequis entre eux, ouverts tous ensemble après 43 niveaux réussis du parcours principal, sur 47 (annoncés par une fenêtre la première fois). On y dispose de techniques avancées — « A ou non A » (TE), « nier un pour tout » (¬∀), « nier un il existe » (¬∃), la contraposition (CP) — qui évitent des preuves démesurées, ainsi que l'équivalence `↔` et ses deux boîtes (« déduire les deux implications », « prouver par double implication »). Les défis sont rangés par thème (logique propositionnelle, paradoxes, relations, problèmes de Pelletier, théorie des ensembles, ordres) et notés de 1 à 5 étoiles selon le nombre de boîtes de la solution et de formules à trouver soi-même (voir `levels/README.md`).
- **Enregistrement** : la preuve de chaque niveau (ou exercice du bac à sable) est enregistrée à chaque modification, dans le stockage local du navigateur (clé `nd_proofs`). En revenant à un niveau, on la retrouve telle qu'on l'a laissée ; la dernière preuve réussie est gardée à part et reste consultable (« Revoir ma preuve réussie »). La carte marque d'un point les niveaux commencés. « Effacer ma progression » efface aussi les preuves. « Exporter » (carte des niveaux) télécharge toute la sauvegarde — progression, preuves, exercices du bac à sable — dans un fichier `.json` ; « Importer » la recharge, par exemple sur un autre appareil, après confirmation (elle remplace la progression actuelle).
- **Carte des niveaux** : les niveaux sont présentés sous forme de graphe ; chaque flèche relie un prérequis au niveau qu'il débloque. Le survol d'un niveau affiche son énoncé (hypothèses, formule à montrer) et met ses liens en évidence. « Effacer ma progression » se trouve en haut à droite de cette fenêtre.
- **Bac à sable** : un exercice créé reste « à valider » tant qu'il n'a pas été démontré ; une fois démontré, il rejoint « Mes exercices validés » (stockage local du navigateur, clé `nd_custom`), d'où l'on peut le rouvrir ou le retirer.
- **Mode manuel au chapitre 1** : les fils ne transmettent pas de formule ; il faut écrire celle d'un port (clic sur son étiquette) avant de le relier. Le premier niveau du chapitre « si… alors » annonce le passage au mode automatique, en vigueur ensuite (et dans le bac à sable).
- **Les formules se déduisent des fils, par unification.** Une boîte ∧I seule affiche `φ₃, ψ₃ ⟹ φ₃ ∧ ψ₃` ; reliée à `A`, elle devient `A, ψ₃ ⟹ A ∧ ψ₃`. Un fil incompatible est refusé avec une explication. Un clic sur un port permet d'**imposer** sa formule (utile pour ∃I ou ∀E quand rien d'autre ne la fixe).
- Toutes les boîtes se redimensionnent à la main par n'importe quel bord ou coin (le curseur change sur les bords, les coins apparaissent au survol). Une boîte simple ne descend pas sous la taille de son contenu ; un cadre ne devient pas plus petit que ce qu'il contient et s'agrandit dans toutes les directions pour le contenir. Les entrées et sorties de toutes les boîtes sont à cheval sur leur bord (point à l'extérieur, étiquette coupée par le bord).
- **Cadres** : →I, ¬I, ∨E, ∀I et ∃E sont de grandes boîtes. En haut de la zone intérieure : « Supposons … » (l'hypothèse) ; en bas : « et montrons que … » (ou « et aboutissons à une contradiction » pour ¬I). L'hypothèse est une sortie _dans_ le cadre ; seules les boîtes posées à l'intérieur peuvent l'utiliser, et la conclusion d'une boîte intérieure ne peut pas sortir du cadre. Déplacer un cadre déplace son contenu ; un cadre s'agrandit pour contenir ce qu'on y pose.
- ∀I et ∃E fixent une **variable propre** (y, z…), choisie fraîche à la création de la boîte. À chaque modification, on remonte les fils depuis l'entrée intérieure du cadre pour lister les hypothèses **non déchargées** dont dépend la sous-preuve (hypothèses de départ et hypothèses des cadres extérieurs ; celles des cadres intérieurs sont déchargées). Si la variable y apparaît librement, ou dans la conclusion (et, pour ∃E, dans `∃x φ(x)`), la boîte est signalée en erreur.
- **Une fois la preuve complète**, deux boutons apparaissent dans la fenêtre de victoire, puis (après « Revoir ma preuve ») près de « Recentrer » : **Arbre de preuve** (l'arbre à la Gentzen, exportable en LaTeX pour le paquet `bussproofs`) et **Preuve rédigée** (le raisonnement écrit étape par étape, avec les suppositions en retrait, copiable en texte).
- La preuve est **complète** quand le but est relié et que toutes les entrées en amont le sont, sans erreur. Les ports encore à relier clignotent en orange.

## Architecture

Le code est en TypeScript (modules ES), dans `src/`. Le **moteur** ne touche pas au DOM : les tests l'importent tel quel dans Node. L'**interface** (`src/ui/`) s'appuie sur lui. `src/app.ts` est le point d'entrée : esbuild en fait `dist/app.js`, un script classique (et non un module), pour que l'atelier fonctionne hors ligne et en `file://`.

Au chargement, `index.html` lit d'abord le sommaire des niveaux (`levels/index.js`), puis `dist/app.js`, qui charge chaque fichier de niveau et démarre l'interface. L'application expose `window.ND` : les fichiers de niveaux y trouvent `ND.addLevel`, et les tests de bout en bout (comme la console du navigateur) y trouvent le moteur et l'état de la preuve.

| Fichier                   | Rôle                                                                                                            |
| ------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `index.html`              | La page                                                                                                         |
| `css/style.css`           | Styles                                                                                                          |
| `dist/app.js`             | L'application assemblée (`npm run build`) — ne pas modifier à la main                                           |
| `src/app.ts`              | Point d'entrée : relie les modules de l'interface, expose `window.ND`, charge les niveaux, démarre              |
| `src/config.ts`           | Réglages : ouverture de tous les niveaux (`unlockAll`), zoom, historique, délais                                |
| **Moteur**                |                                                                                                                 |
| `src/logic.ts`            | Formules et termes (types), lecture, affichage, substitution, α-équivalence, unification avec métavariables     |
| `src/rules.ts`            | Les règles comme boîtes : une définition par règle (ports, formules, aperçu, schéma d'aide)                     |
| `src/graph.ts`            | Le graphe de preuve : boîtes, fils, cadres, portée, cycles, variables propres, complétude                       |
| `src/levels.ts`           | Chargement des niveaux, graphe des prérequis, ouverture des défis, difficulté, disposition de la carte          |
| `levels/`                 | **Un fichier par niveau**, rangés par chapitre ; sommaire `levels/index.js` ; guide `levels/README.md`          |
| `src/export.ts`           | Arbre de preuve (HTML, LaTeX) et preuve rédigée                                                                 |
| `src/storage.ts`          | Progression (cookie `nd_progress`, copie dans localStorage), preuves enregistrées, exercices validés            |
| **Textes**                |                                                                                                                 |
| `src/i18n/fr.ts`, `en.ts` | Tous les textes d'une langue : interface, fiche de chaque règle, preuve rédigée, conseils                       |
| `src/i18n/tips.ts`        | Liste des conseils « Comment faire » : chacun rattaché au premier niveau où il sert (textes dans chaque langue) |
| `src/i18n/index.ts`       | Langue courante, accès aux textes (`t`, `pick`, noms des règles), échappement HTML                              |
| `src/i18n/types.ts`       | Forme des textes d'une langue (vérifiée par TypeScript)                                                         |
| **Interface** (`src/ui/`) | Modules reliés par l'objet `ui` ; un module n'appelle les autres qu'à l'exécution, jamais au chargement         |
| `context.ts`              | État partagé (typé), éléments de la page, progression, sélection                                                |
| `geometry.ts`             | Coordonnées, cadres (qui contient quoi), agrandissement automatique, centrage, zoom, entrée à justifier         |
| `canvas.ts`               | Rendu des boîtes, des fils (et des fils en retrait) et du statut de la preuve                                   |
| `panels.ts`               | En-tête, palette des règles, fiche du niveau (indices, conseils, fiche de règle)                                |
| `overlays.ts`             | Fenêtre modale, bulles d'aide, menu contextuel                                                                  |
| `editing.ts`              | Historique et annulation, suppression, ordre d'empilement, copier-coller, saisie d'une formule                  |
| `dialogs.ts`              | Menu d'aide, aide, licence, arbre de preuve, preuve rédigée, victoire, annonces                                 |
| `levelmap.ts`             | Carte des niveaux et bac à sable                                                                                |
| `input.ts`                | Souris, doigt et clavier : gestes (un type par geste), raccourcis                                               |
| `main.ts`                 | Déroulement : niveaux, bac à sable, victoire, lancement                                                         |
| **Tests et outils**       |                                                                                                                 |
| `tests/unit/`             | Tests du moteur ; chaque niveau y est résolu avec sa solution de référence                                      |
| `tests/helpers/`          | Chargement du moteur et des niveaux dans Node, solutions des niveaux (`solutions.ts`)                           |
| `tests/e2e/`              | Tests de bout en bout de l'interface (Playwright)                                                               |
| `tools/`                  | Assemblage (`build.ts`), serveur statique de développement, affichage de la preuve d'un niveau                  |

## Aide

L'encadré « Comment faire » de chaque niveau ne montre que les conseils déjà utiles : chacun apparaît à partir du premier niveau où il sert (`src/i18n/tips.ts`, champ `from` = id du niveau), avec un badge « nouveau » à ce niveau-là. Son texte est dans la rubrique `tips` de chaque langue.

Le bouton « ? » à côté des langues (ou la touche ? ou F1) ouvre la liste des gestes à la souris et des raccourcis clavier.

## Ajouter un niveau

Tout est expliqué dans [`levels/README.md`](levels/README.md) : créer le fichier du niveau dans le dossier de son chapitre, l'inscrire dans le sommaire `levels/index.js`, écrire sa solution dans `tests/helpers/solutions.ts`, puis lancer `npm test`. Aucun besoin de réassembler l'application pour un nouveau niveau.

Les niveaux se débloquent selon un **graphe de prérequis** : une réussite peut en ouvrir plusieurs d'un coup, et les niveaux **facultatifs** (défis, entraînements longs) ne bloquent jamais la suite. Détails dans le même guide.

Par défaut (`unlockAll: false` dans `src/config.ts`), les niveaux s'ouvrent au fil de la progression. **Mode enseignant** : `unlockAll: true` ouvre tous les niveaux d'emblée, pour relire ou faire une démonstration en classe ; après le changement, relancer `npm run build` (sans quoi `dist/app.js` garde l'ancien réglage), et penser à revenir à `false` avant de donner l'atelier aux élèves.

## Ajouter une règle

Une règle s'écrit en deux endroits seulement (puis `npm run build`) :

1. **`src/rules.ts`** : un bloc `def({...})` — sigle, catégorie (`adv` pour une technique avancée), entrées, cadres, formules des ports (`schema`), aperçu pour la palette (`mini`) et schéma pour l'aide (`help`). L'ordre des blocs est celui de la palette.
2. **`src/i18n/fr.ts` et `src/i18n/en.ts`**, rubrique `rules` : une fiche avec `name`, `desc`, `formal` et `proof` (la phrase de la preuve rédigée, par exemple `'De {0}, par contraposition, on déduit {f}.'`).

Il reste à rendre la règle disponible : soit dans un chapitre (`rules` dans `levels/index.js`), soit dans un niveau. Une technique avancée apparaît d'elle-même dans l'annonce des défis. `npm test` signale tout élément manquant (`tests/unit/rules.test.ts`), et TypeScript refuse une fiche incomplète.

## Ajouter une langue

1. Copier `src/i18n/en.ts` en `src/i18n/<code>.ts` (par exemple `de.ts`) et en traduire les textes : interface (`strings`), règles (`rules`), preuve rédigée (`proof`), conseils (`tips`).
2. L'inscrire dans `DATA` (`src/i18n/index.ts`) et dans `tests/helpers/engine.ts`, puis ajouter son bouton dans `index.html` (`<button data-lang="de">DE</button>`).
3. Traduire les niveaux : dans chaque fichier de `levels/`, ajouter la langue aux champs bilingues (`title`, `text`, `hint`, `announce`…). Un texte absent est affiché en français.
4. `npm run build`, puis `npm test` : TypeScript signale une fiche de règle ou un conseil manquant, et les tests vérifient chaque règle dans chaque langue.

## Syntaxe des formules

- Prédicats en majuscule : `P`, `P(x)`, `R(x,f(a))` ; termes en minuscule : `x`, `a`, `f(x)`.
- `¬` (`~`, `!`), `∧` (`&`, `/\`), `∨` (`|`, `\/`), `→` (`->`), `↔` (`<->`, `<=>`), `⊥` (`bot`), `∀x` (`forall x`), `∃x` (`exists x`).
- Priorités : ¬ et les quantificateurs > ∧ > ∨ > → (associative à droite) > ↔. Une équivalence dans une autre s'écrit entre parenthèses. `∀x P(x) → Q` se lit `(∀x P(x)) → Q` ; `∀x. φ` étend la portée au maximum.

## Licence

© 2026 Hugo Bazille. Ce projet (code, niveaux et textes) est mis à disposition selon les termes de la licence [Creative Commons BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.fr) : vous pouvez le partager et l'adapter, en citant l'auteur, sans usage commercial, et en diffusant vos adaptations sous la même licence. Tout autre usage, notamment commercial, demande l'accord de l'auteur. Voir le fichier `LICENSE`.

Les niveaux proposés par des contributeurs sont publiés sous la même licence ; en proposant un niveau, vous acceptez que l'auteur puisse aussi l'utiliser dans d'autres versions du projet, y compris commerciales (voir `levels/README.md`).
