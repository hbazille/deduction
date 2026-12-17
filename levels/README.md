# Ajouter un niveau

Ce dossier contient tous les niveaux du jeu, **un fichier par niveau**, rangés par chapitre :

```
levels/
├── index.js                  ← le sommaire : chapitres et ordre des niveaux
├── 1-et/                     ← chapitre « Premiers pas : le « et » »
│   ├── hyp.js
│   ├── andI.js
│   └── …
├── 2-si-alors/
├── 3-ou/
├── 4-non/
└── 5-pour-tout-il-existe/
```

Les niveaux sont de simples fichiers de données en JavaScript, sans compilation : le jeu lit `index.js`, puis charge chaque fichier qui y est listé. Ajouter ou modifier un niveau ne demande pas de réassembler l'application (`npm run build`).

---

## En bref : les quatre étapes

1. **Créer le fichier** `levels/<dossier du chapitre>/<id>.js` (copier un niveau voisin est le plus simple), avec ses prérequis (`requires`).
2. **L'inscrire dans le sommaire** : ajouter son `id` dans la liste `levels` du bon chapitre de `levels/index.js`, **à la position voulue**. Cet ordre est celui de l'affichage et de la numérotation ; le déblocage, lui, suit les prérequis.
3. **Écrire sa solution** dans `tests/helpers/solutions.ts` (voir plus bas), puis lancer `npm test`.
4. **Essayer le niveau** dans le navigateur (ouvrir `index.html`).

Le nom du fichier doit être exactement l'`id` du niveau, suivi de `.js`.

---

## Le fichier d'un niveau

```js
// Utiliser un « si… alors »            ← commentaire libre (le titre, par exemple)
ND.addLevel({
  id: 'impE',                            // identifiant unique, lettres et chiffres
  premises: ['A → B', 'A'],              // les hypothèses de départ (peut être [])
  goal: 'B',                             // ce qu'il faut démontrer
  rules: ['impE'],                       // règles NOUVELLES à ce niveau (souvent [])
  requires: ['impI'],                    // prérequis : niveaux à réussir pour ouvrir celui-ci
  optional: true,                        // facultatif : personne n'est obligé de le réussir
  title: { fr: '…', en: '…' },
  text:  { fr: '…', en: '…' },           // l'énoncé, affiché dans la fiche de droite
  hint:  { fr: ['…', '…'], en: ['…', '…'] }, // 1 ou 2 indices, dévoilés l'un après l'autre
  notation: { fr: '…', en: '…' },        // facultatif : encadré « Comment lire »
  more: { fr: '…', en: '…' },            // facultatif : repli « Pour aller plus loin »
  tuto: true,                            // facultatif : badge « tutoriel »
  manual: true,                          // facultatif : mode manuel (voir plus bas)
  announce: { fr: '…', en: '…' },        // facultatif : encadré « Nouveauté », aussi montré en fenêtre à la 1re visite
  setup: { … },                          // facultatif : boîtes déjà posées au départ
});
```

### Champs

| Champ                   | Obligatoire | Rôle                                                                                                                                                                                                                                                                                                                                                                                                           |
| ----------------------- | ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`                    | oui         | Identifiant unique. **Ne plus le changer une fois publié** : la progression des joueurs (cookie) enregistre les `id` des niveaux réussis.                                                                                                                                                                                                                                                                      |
| `premises`              | oui         | Liste des hypothèses, écrites dans la syntaxe ci-dessous.                                                                                                                                                                                                                                                                                                                                                      |
| `goal`                  | oui         | La formule à démontrer.                                                                                                                                                                                                                                                                                                                                                                                        |
| `rules`                 | oui         | Les règles **introduites** par ce niveau. La palette affiche les règles introduites par ce niveau et par **tous ses prérequis, directs ou indirects** ; les règles nouvelles portent un badge « nouveau ». Pour un exercice d'entraînement, mettre `[]`. Une technique avancée (`lem`…) peut être prêtée à un seul niveau, annoncée par `announce`, à condition qu'aucun niveau n'en dépende (voir `impToOr`). |
| `requires`              | conseillé   | Les `id` des niveaux à réussir pour ouvrir celui-ci (voir « Déblocage »). Absent : le niveau obligatoire qui le précède dans le sommaire. `[]` : ouvert dès le départ.                                                                                                                                                                                                                                         |
| `optional`              | non         | `true` pour un niveau **facultatif** (défi, entraînement long) : aucun autre niveau ne peut en dépendre, mais il compte parmi les niveaux réussis qui ouvrent les défis. Rien ne le distingue à l'écran.                                                                                                                                                                                                       |
| `title`, `text`, `hint` | oui         | Textes en français (`fr`) et en anglais (`en`). `hint` est une liste d'**un ou deux indices** (voir « Écrire les textes »).                                                                                                                                                                                                                                                                                    |
| `notation`              | non         | « Comment lire » : à réserver au niveau où **un symbole apparaît pour la première fois**.                                                                                                                                                                                                                                                                                                                      |
| `more`                  | non         | « Pour aller plus loin » : vocabulaire formel, notations des logiciens, remarques historiques.                                                                                                                                                                                                                                                                                                                 |
| `tuto`                  | non         | Affiche le badge « tutoriel » dans la liste des niveaux.                                                                                                                                                                                                                                                                                                                                                       |
| `manual`                | non         | Mode manuel (`true`) ou automatique (`false`). Absent : le réglage du chapitre dans `index.js`, et à défaut le mode automatique.                                                                                                                                                                                                                                                                               |
| `announce`              | non         | Présente un changement de fonctionnement : encadré « Nouveauté » dans la fiche, et fenêtre affichée une seule fois, à la première visite.                                                                                                                                                                                                                                                                      |
| `setup`                 | non         | Boîtes et fils déjà en place au démarrage (utile pour les tutoriels).                                                                                                                                                                                                                                                                                                                                          |

Le chapitre n'est pas indiqué dans le fichier : c'est le sommaire `index.js` qui le détermine.

### Déblocage : un graphe de prérequis

Les niveaux ne se débloquent pas forcément les uns après les autres : chaque niveau indique ses **prérequis** (`requires`), et il s'ouvre dès que **tous** sont réussis. L'ensemble forme un graphe sans cycle. Une même réussite peut donc ouvrir plusieurs niveaux d'un coup : la fenêtre de victoire les annonce, et la carte des niveaux dessine ce graphe : une flèche relie chaque prérequis au niveau qu'il débloque (couches calculées automatiquement par `ND.levels.layout()` ; rien à placer à la main).

Le graphe actuel, en résumé (les chapitres se suivent ; à l'intérieur, quelques embranchements) :

- **« Et »** : `hyp` → `andI` → `unplug` → `andE`, puis `andComm` et `andAssoc`, tous deux nécessaires pour `impI`.
- **« Si… alors »** : `impI` → `impE` → `frameIn` → `group` ; puis `syll` et `weak`, nécessaires pour `swap` ; `swap` ouvre `impAnd` et `curry`.
- **« Ou »** : `orI` (après `impAnd` et `curry`) → `orE`, qui ouvre `cases`, `orDist` et `orAssoc`.
- **Négation** : `notI` (après `orDist` et `orAssoc`) ouvre `contra`, `exfalso`, `deMorgan`, `tollens` ; `exfalso` → `dne` → `absurd`, qui ouvre `nonContra`, `tnd` et `peirce` ; les deux sens de `A → B` ⇔ `¬A ∨ B` : `orToImp` ← `exfalso`, `impToOr` ← `absurd` ; `deMorgan` → `deMorgan2`.
- **Quantificateurs** : `allE` et `exI` s'ouvrent après `nonContra`. `allE` ouvre `socrates` et `allI` (qui ouvre `allSwap`, `allImp`, `allAnd`) ; `exI` ouvre `exE`. Les niveaux qui mêlent plusieurs notions demandent chacune d'elles : `allEx` ← `exI`, `allE` ; `notEx` ← `exI`, `allI` ; `exAll` ← `exE`, `allI` ; `exImp` ← `exE`, `socrates` ; `notAll` ← `exAll`, `notEx`.
- **Niveaux facultatifs** : les défis et entraînements longs (`deMorgan2`, `tnd`, `peirce`, `exOr`, `notAll`). Ils ne bloquent jamais la suite.

#### Les défis (chapitre `6-defis`)

Le chapitre marqué `bonus: true` dans `levels/index.js` rassemble des **défis** :

- ils n'ont **aucun prérequis** entre eux (`requires` est ignoré) et s'ouvrent **tous ensemble** dès que l'élève a réussi `unlockAfter` niveaux des autres chapitres, facultatifs compris (43 sur 47 actuellement ; sans `unlockAfter`, il faudrait réussir tous les niveaux obligatoires). La carte affiche l'avancement vers ce seuil ;
- ils disposent de **toutes les règles de base**, plus les **techniques avancées** déclarées par le chapitre (`rules: ['lem', 'notAllE', 'notExE', …]`) : inutile de les répéter dans le niveau, qui garde `rules: []` ;
- la carte des niveaux les range à part, sous le graphe, sans flèches ; le premier passage du seuil ouvre une fenêtre qui annonce les défis et les techniques avancées ;
- leur titre ne mentionne pas « bonus » ni « défi » : c'est le chapitre qui les situe.

Pour ajouter un défi : créer `levels/6-defis/<id>.js`, l'inscrire dans un des thèmes du chapitre `c6` (champ `themes` de `levels/index.js`, à la place de `levels`), écrire sa solution dans `tests/helpers/solutions.ts`. Les techniques avancées sont là pour éviter les preuves démesurées : un défi doit rester faisable en une vingtaine de boîtes.

**Difficulté.** Chaque défi a deux champs :

- `intuitions` : le nombre de formules que l'élève doit trouver lui-même, faute de pouvoir les lire dans l'énoncé ou les obtenir en appliquant une règle à ce qui est déjà là. Ce sont une hypothèse à poser pour la réfuter, une conclusion intermédiaire, ou la formule du tiers exclu. Un commentaire dit lesquelles.
- `stars` : la note, de 1 à 5 étoiles. Elle se calcule à partir du nombre de boîtes de la solution de référence et de `intuitions`, chaque formule à trouver comptant pour 5 boîtes : jusqu'à 6 points, 1 étoile ; jusqu'à 11, 2 ; jusqu'à 16, 3 ; jusqu'à 21, 4 ; au-delà, 5 (`LV.starsFor` dans `src/levels.ts`).

Les tests vérifient que `stars` suit cette règle, et que dans chaque thème les défis vont du plus facile au plus difficile. Si la solution de référence change, le test indique la nouvelle note.

Règles à respecter (les tests les vérifient) :

- chaque `id` de `requires` doit exister, et le graphe ne doit pas contenir de cycle ;
- **aucun niveau ne peut dépendre d'un niveau facultatif**, pour qu'aucun élève ne reste bloqué ;
- un niveau facultatif n'introduit pas de règle (`rules: []`) ;
- en ne réussissant que les niveaux obligatoires, tous les niveaux doivent pouvoir s'ouvrir ;
- la solution ne doit utiliser que les règles introduites par le niveau et ses prérequis : si un niveau a besoin d'une règle d'un autre chapitre, ajouter ce chapitre à ses `requires`.

Un niveau déjà réussi reste toujours ouvert. Mode enseignant : `unlockAll: true` dans `src/config.ts` ouvre tout (par défaut `false` ; après un changement, `npm run build`).

### Mode manuel et mode automatique

- En **mode automatique** (le cas général, y compris pour un nouveau niveau ou chapitre), les fils transmettent les formules : une boîte posée seule affiche `φ₃`, `ψ₃`, qui se précisent à mesure qu'on la relie.
- En **mode manuel**, les fils ne transmettent rien. L'élève doit d'abord **écrire** la formule d'une entrée ou d'une sortie (clic sur son étiquette) ; la boîte complète alors ses autres formules selon sa règle (écrire `A` et `B` sur les entrées de ∧I donne `A ∧ B` en sortie). Un fil n'est accepté qu'entre deux formules déjà écrites et identiques.

Le mode manuel se règle pour tout un chapitre dans `index.js` (`manual: true`), ou niveau par niveau avec le champ `manual`. Il est actuellement activé pour le chapitre 1 ; le premier niveau du chapitre 2 (« Démontrer un « si… alors » ») annonce le passage au mode automatique par le champ `announce`.

Les conseils « Comment faire » de `src/i18n/tips.ts` peuvent eux aussi dépendre du mode : `manual: true` (affiché seulement en mode manuel) ou `manual: false` (seulement en mode automatique).

---

## Écrire les formules

| Symbole             | Se tape aussi | Exemple   |
| ------------------- | ------------- | --------- |
| `∧` (et)            | `&` ou `/\`   | `A ∧ B`   |
| `∨` (ou)            | `\|` ou `\/`  | `A ∨ B`   |
| `→` (si… alors)     | `->`          | `A → B`   |
| `¬` (non)           | `~` ou `!`    | `¬A`      |
| `⊥` (contradiction) | `bot`         | `¬A → ⊥`  |
| `∀` (pour tout)     | `forall`      | `∀x P(x)` |
| `∃` (il existe)     | `exists`      | `∃x P(x)` |

- **Majuscules** : affirmations et propriétés (`A`, `P(x)`, `R(x,y)`). **Minuscules** : objets (`a`, `s`, `x`, `f(a)`).
- **Priorités** : `¬`, `∀`, `∃` lient le plus fort, puis `∧`, puis `∨`, puis `→`. `A → B → C` se lit `A → (B → C)`. `∀x P(x) → Q` se lit `(∀x P(x)) → Q` ; `∀x. P(x) → Q` étend la portée du `∀` jusqu'au bout.
- En cas de doute, mettre des parenthèses. L'équivalence `↔` n'existe pas : écrire `(A → B) ∧ (B → A)`.

Dans `text`, `notation` et `more`, une formule entre accents graves (`` `A ∧ B` ``) est affichée dans la police mathématique. Les balises `<b>` et `<i>` sont permises.

---

## Les règles et leurs ports

Chaque règle est une boîte. Ses **entrées** sont en haut (`in0`, `in1`, de gauche à droite), sa **sortie** en bas (`out`). Les règles à **cadre** ont, pour chaque cadre `K` (0, ou 0 et 1 pour ∨E), une sortie d'hypothèse `rKh` en haut du cadre et une entrée `rKin` en bas du cadre.

| `id`      | Boîte    | Nom affiché                      | Ports                                                                   |
| --------- | -------- | -------------------------------- | ----------------------------------------------------------------------- |
| `andI`    | ∧I       | Démontrer un « et »              | `in0` φ, `in1` ψ → `out` φ ∧ ψ                                          |
| `andE1`   | ∧E₁      | Exploiter un « et » (gauche)     | `in0` φ ∧ ψ → `out` φ                                                   |
| `andE2`   | ∧E₂      | Exploiter un « et » (droite)     | `in0` φ ∧ ψ → `out` ψ                                                   |
| `impI`    | →I       | Démontrer un « si… alors »       | cadre : `r0h` φ, `r0in` ψ → `out` φ → ψ                                 |
| `impE`    | →E       | Exploiter un « si… alors »       | `in0` φ → ψ, `in1` φ → `out` ψ                                          |
| `orI1`    | ∨I₁      | Démontrer un « ou » (gauche)     | `in0` φ → `out` φ ∨ ψ                                                   |
| `orI2`    | ∨I₂      | Démontrer un « ou » (droite)     | `in0` ψ → `out` φ ∨ ψ                                                   |
| `orE`     | ∨E       | Raisonner par disjonction de cas | `in0` φ ∨ ψ ; cadres `r0h` φ / `r0in` χ et `r1h` ψ / `r1in` χ → `out` χ |
| `notI`    | ¬I       | Réfuter                          | cadre : `r0h` φ, `r0in` ⊥ → `out` ¬φ                                    |
| `notE`    | ¬E       | Établir une contradiction        | `in0` ¬φ, `in1` φ → `out` ⊥                                             |
| `botE`    | ⊥E       | Conclure d'une contradiction     | `in0` ⊥ → `out` φ                                                       |
| `notNotE` | ¬¬E      | Éliminer une double négation     | `in0` ¬¬φ → `out` φ                                                     |
| `allI`    | ∀I       | Démontrer un « pour tout »       | cadre (objet y, sans hypothèse) : `r0in` φ(y) → `out` ∀x φ(x)           |
| `allE`    | ∀E       | Exploiter un « pour tout »       | `in0` ∀x φ(x) → `out` φ(t)                                              |
| `exI`     | ∃I       | Démontrer un « il existe »       | `in0` φ(t) → `out` ∃x φ(x)                                              |
| `exE`     | ∃E       | Exploiter un « il existe »       | `in0` ∃x φ(x) ; cadre (objet y) : `r0h` φ(y), `r0in` χ → `out` χ        |
| `lem`     | TE (LEM) | A ou non A                       | aucune entrée → `out` φ ∨ ¬φ (défis seulement)                          |
| `notAllE` | ¬∀       | Nier un « pour tout »            | `in0` ¬∀x φ(x) → `out` ∃x ¬φ(x) (défis seulement)                       |
| `notExE`  | ¬∃       | Nier un « il existe »            | `in0` ¬∃x φ(x) → `out` ∀x ¬φ(x) (défis seulement)                       |

Les règles sont définies dans `src/rules.ts` ; leurs noms et descriptions dans `src/i18n/fr.ts` et `src/i18n/en.ts`.

---

## Un canevas préparé : `setup`

Pour un tutoriel, on peut placer des boîtes et des fils dès le départ :

```js
setup: {
  boxes: [
    { rule: 'impI', x: 60, y: 140, w: 240, h: 230 },   // boîte n° 0 (un cadre)
    { rule: 'andI', x: 430, y: 250 },                  // boîte n° 1
    { rule: 'andE1', x: 90, y: 220, in: [0, 0] },      // boîte n° 2, posée dans le cadre 0 de la boîte n° 0
    { rule: 'andI', x: 150, y: 290, pins: { in0: 'B', in1: 'A' } },  // formules déjà écrites (utile en mode manuel)
  ],
  wires: [
    [0, 'out', 'G', 'in0'],     // sortie de la boîte 0 → entrée du but
    ['P1', 'out', 1, 'in1'],    // première hypothèse → entrée droite de la boîte 1
  ],
},
```

- Une boîte est désignée par son **numéro** dans `boxes` (à partir de 0), par `'P1'`, `'P2'`… pour les hypothèses, ou par `'G'` pour la boîte « À montrer ».
- `w` et `h` (facultatifs) fixent la taille d'un cadre ; `in: [n, k]` place la boîte dans le cadre `k` de la boîte `n` ; `pins` écrit d'avance la formule de certains ports. En mode manuel, un fil préparé n'est accepté que si les formules de ses deux extrémités sont écrites.
- **Coordonnées** : les hypothèses sont posées en haut (`y = 30`), espacées de 230 pixels à partir de `x = 40` ; la boîte « À montrer » est en bas (`y = 560`). Au démarrage, l'ensemble est recentré horizontalement : seules les positions **relatives** comptent.
- Un fil refusé au chargement (formules incompatibles, cadre non respecté) est signalé dans la console du navigateur.

---

## Écrire les textes

Le public visé est un élève de **fin de lycée scientifique**. Le registre est **soutenu sans être pédant** :

- vouvoiement et tournures de manuel : « Reliez… », « Lorsque l'on sait φ ∧ ψ, on sait en particulier φ », « il suffit de démontrer » ;
- vocabulaire courant dans l'énoncé : « démontrer un « et » », « objet quelconque », « exemple », « contradiction » ;
- le vocabulaire **formel** (séquent, prémisse, introduction/élimination, _modus ponens_, témoin, intuitionniste…) va dans `more`, jamais dans `text` ;
- un exemple concret aide souvent (« s'il pleut, le sol est mouillé ») ;
- les indices désignent les boîtes par leur étiquette (∧I, →E…) et décrivent les fils à tirer ;
- en français, mettre des espaces insécables à l'intérieur des guillemets : `« ` et ` »`.

Les conseils de l'encadré « Comment faire » (manipulations de l'interface) ne sont pas dans les niveaux : leur liste est dans `src/i18n/tips.ts`, chacun apparaissant à partir du niveau dont l'`id` est indiqué dans `from`, et leur texte dans la rubrique `tips` de chaque langue (`src/i18n/fr.ts`, `en.ts`…). Un nouveau niveau qui introduit une **nouvelle manipulation** peut ajouter un conseil : une entrée dans `tips.ts` (avec un `id`), puis son texte dans chaque langue — TypeScript signale une langue où il manque.

---

### Les indices

Un indice met sur la voie ; il ne donne pas la solution. Un niveau simple en a **un**, un niveau plus riche **deux** au plus : le second, dévoilé à la demande (« Un autre indice »), précise le premier.

- Indiquer une **stratégie**, pas une suite de boîtes. Par exemple, pour `A ∨ ¬A` : « Ce niveau peut être résolu avec deux preuves par l'absurde imbriquées », puis « La première suppose ¬(A ∨ ¬A) ; la seconde réfute A. »
- Les tutoriels font exception : leur indice décrit le geste à faire dans l'interface.
- Texte brut, sans balise : les formules s'écrivent telles quelles.

## Écrire la solution dans `tests/helpers/solutions.js`

Chaque niveau doit avoir une solution dans l'objet `SOLUTIONS` de `tests/helpers/solutions.js`. Le test la rejoue, vérifie que la preuve est complète **et** que chaque règle utilisée est déjà disponible à ce niveau. C'est la garantie que le niveau est faisable.

```js
impE: ({ P, G, B, c }) => {
  const e = B('impE');                 // poser une boîte →E
  c(P(1), 'out', e, 'in0');            // hypothèse 1 → entrée gauche
  c(P(2), 'out', e, 'in1');            // hypothèse 2 → entrée droite
  c(e, 'out', G, 'in0');               // sortie → « À montrer »
},
```

- `P(i)` : la i-ème hypothèse ; `G` : la boîte « À montrer » ; `B(règle)` pose une boîte ; `B(règle, R(f))` la pose dans le cadre 0 de la boîte `f`, `R(f, 1)` dans son cadre 1.
- `c(boîte, port, boîte, port)` tire un fil (de la sortie vers l'entrée).
- `w(boîte, port, 'formule')` écrit la formule d'un port ; **indispensable en mode manuel**, avant de tirer les fils correspondants.
- Pour un niveau avec `setup`, `S[n]` donne le numéro interne de la boîte n° `n` du `setup`.

Lancer ensuite :

```
npm test                    # tous les tests du moteur, dont un par niveau
npm run proof -- <id>       # la preuve rédigée et l'arbre LaTeX obtenus
```

Chaque niveau a son propre test (« niveau « id » : solution, règles disponibles, exports ») ; en cas d'échec, le message dit quel fil ou quelle formule a été refusé.

---

## Liste de vérification

- [ ] Le fichier s'appelle `<id>.js` et se trouve dans le dossier du bon chapitre.
- [ ] L'`id` est inscrit dans `levels/index.js`, à la bonne place.
- [ ] `rules` ne contient que les règles **nouvelles** à ce niveau.
- [ ] `requires` liste les niveaux qui doivent le précéder (et apportent les règles utilisées) ; jamais un niveau facultatif.
- [ ] Un défi ou un entraînement long est marqué `optional: true`.
- [ ] Les textes existent en français et en anglais, dans le registre indiqué.
- [ ] `notation` seulement si un symbole apparaît pour la première fois ; le vocabulaire formel est dans `more`.
- [ ] La solution est ajoutée dans `tests/helpers/solutions.js` et `npm test` passe.
- [ ] Le niveau a été essayé dans le navigateur.

## Licence des contributions

Le projet est publié sous licence [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.fr) (voir `LICENSE`). En proposant un niveau (fichier, textes, solution), vous acceptez :

- qu'il soit publié sous cette même licence ;
- que l'auteur du projet, Hugo Bazille, puisse aussi l'utiliser, le modifier et le diffuser sous d'autres conditions, y compris dans une version commerciale du projet.

Vous restez libre de réutiliser votre propre niveau comme vous l'entendez. Indiquez votre nom dans le message qui accompagne la proposition si vous souhaitez être crédité.
