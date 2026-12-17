/* =====================================================================
 * levels/index.js — Sommaire des niveaux
 * ---------------------------------------------------------------------
 * Chaque chapitre a un dossier (dir) et la liste ORDONNÉE des niveaux
 * qu'il contient : l'ordre ici est l'ordre du jeu. Le niveau « hyp »
 * du chapitre « 1-et » est lu dans levels/1-et/hyp.js.
 * manual: true → mode manuel pour tous les niveaux du chapitre (un fil ne
 * transmet pas de formule : il faut l'écrire avant de relier).
 * bonus: true → chapitre de défis : ses niveaux n'ont pas de prérequis entre eux et
 * s'ouvrent tous quand le parcours principal (niveaux obligatoires) est terminé ;
 * ils disposent de toutes les règles de base et des règles du chapitre (rules).
 * Voir levels/README.md pour ajouter un niveau.
 * ===================================================================== */
window.ND = window.ND || {};
ND.levelIndex = {
  chapters: [
    {
      id: 'c1',
      dir: '1-et',
      manual: true, // premiers pas : formules à écrire avant de relier
      title: { fr: 'Premiers pas : le « et »', en: 'First steps: “and”' },
      levels: ['hyp', 'andI', 'unplug', 'andE', 'andComm', 'andAssoc'],
    },
    {
      id: 'c2',
      dir: '2-si-alors',
      title: { fr: 'Si… alors', en: 'If… then' },
      levels: ['impI', 'impE', 'frameIn', 'group', 'syll', 'weak', 'swap', 'impAnd', 'curry'],
    },
    {
      id: 'c3',
      dir: '3-ou',
      title: { fr: 'Le « ou »', en: '“Or”' },
      levels: ['orI', 'orE', 'cases', 'orDist', 'orAssoc'],
    },
    {
      id: 'c4',
      dir: '4-non',
      title: { fr: 'La négation et la contradiction', en: 'Negation and contradiction' },
      levels: [
        'notI',
        'nonContra',
        'contra',
        'exfalso',
        'orToImp',
        'deMorgan',
        'tollens',
        'dne',
        'absurd',
        'peirce',
        'tnd',
        'impToOr',
        'deMorgan2',
      ],
    },
    {
      id: 'c5',
      dir: '5-pour-tout-il-existe',
      title: { fr: '« Pour tout » et « il existe »', en: '“For all” and “there exists”' },
      levels: [
        'allE',
        'exI',
        'socrates',
        'allI',
        'allSwap',
        'allImp',
        'allAnd',
        'exE',
        'exImp',
        'exOr',
        'allEx',
        'notEx',
        'exAll',
        'notAll',
      ],
    },
    {
      id: 'c6',
      dir: '6-defis',
      bonus: true,
      // techniques avancées : elles évitent des preuves démesurées
      rules: ['lem', 'notAllE', 'notExE', 'contrap', 'iffE', 'iffI'],
      title: { fr: 'Défis', en: 'Challenges' },
      // les défis s'ouvrent quand ce nombre de niveaux du parcours principal est réussi
      unlockAfter: 43,
      // les défis sont rangés par thème (au lieu d'une liste levels), du plus facile au plus difficile
      themes: [
        {
          title: { fr: 'Logique propositionnelle', en: 'Propositional logic' },
          levels: ['contraction', 'eitherImp'],
        },
        {
          title: { fr: 'Paradoxes', en: 'Paradoxes' },
          levels: ['liar', 'omnipotence', 'drinker', 'unicorns', 'blame'],
        },
        {
          title: { fr: 'Relations', en: 'Relations' },
          levels: ['symTrans', 'lovers'],
        },
        {
          title: { fr: 'Problèmes de Pelletier', en: 'Pelletier’s problems' },
          levels: ['extraHyp', 'doubleEdge'],
        },
        {
          title: { fr: 'Théorie des ensembles', en: 'Set theory' },
          levels: ['powerSelf', 'epsInduction', 'barber', 'noUniversal'],
        },
        {
          title: { fr: 'Ordres et bornes inférieures', en: 'Orders and greatest lower bounds' },
          levels: ['meetComm', 'meetMono', 'meetCompl'],
        },
      ],
    },
  ],
};
