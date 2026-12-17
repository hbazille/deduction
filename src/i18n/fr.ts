/* =====================================================================
 * i18n/fr.ts — Textes de l'interface en français
 * ---------------------------------------------------------------------
 *   strings : textes de l'interface ; {nom} est remplacé à l'affichage
 *             (voir I.t dans i18n/index.ts). Les clés e_* sont les messages d'erreur du
 *             moteur, pe_* ceux du lecteur de formules.
 *   rules   : pour chaque règle (même ordre que src/rules.ts) :
 *             name, desc   nom simple et description (palette, fiche) ;
 *             formal       nom formel (« Pour aller plus loin ») ;
 *             label        (facultatif) sigle traduit, à la place du symbole ;
 *             proof        phrase de la preuve rédigée : {0}, {1}… renvoient aux
 *                          lignes des entrées, {f} est la conclusion. Pour une
 *                          règle à cadre, un objet de phrases (start, end…).
 *   proof   : phrases générales de la preuve rédigée.
 * Ajouter une langue : copier ce fichier, traduire, l'inscrire dans
 * src/i18n/index.ts (DATA).
 * ===================================================================== */
import type { LangData } from './types.ts';

export const fr: LangData = {
  strings: {
    appTitle: 'Atelier de déduction naturelle',
    tutoBadge: 'tutoriel',
    manualLab: 'Formules à écrire',
    manualNote:
      "Dans ce chapitre, les boîtes ne devinent rien : cliquez sur une étiquette pour <b>écrire sa formule</b> (la boîte complète alors ses autres formules selon sa règle), puis reliez. Un fil n'est accepté qu'entre deux formules <b>identiques</b>.",
    newsLab: 'Nouveauté',
    newsOk: 'Compris',
    unlockedOne: 'Niveau débloqué :',
    unlockedMany: 'Niveaux débloqués :',
    allReqDone: 'Vous avez terminé le parcours principal. Les niveaux qui restent sont des défis pour aller plus loin.',
    notation: 'Comment lire',
    moreTitle: 'Pour aller plus loin',
    ruleTreeIntro:
      "En logique, on écrit cette règle comme un petit arbre : ce qu'il faut avoir au-dessus du trait, ce qu'on obtient en dessous. Les crochets désignent une hypothèse qu'on a le droit d'utiliser seulement pour la branche du dessous.",
    formalName: 'Nom formel',
    hyps: 'Hypothèses',
    noHyp: 'aucune', // après « Hypothèses : »
    noHypList: 'aucune hypothèse', // seul, dans la liste des exercices du bac à sable
    toProve: 'À montrer',
    and: 'et',
    readNone: '<b>Objectif :</b> sans aucune hypothèse, démontrer {g}.',
    readOne: '<b>Objectif :</b> sachant {h}, démontrer {g}.',
    readMany: '<b>Objectif :</b> sachant {h}, démontrer {g}.',
    levels: 'Niveaux',
    sandbox: 'Bac à sable',
    undo: 'Annuler',
    reset: 'Recommencer',
    hint: 'Indice',
    hintMore: 'Un autre indice',
    goal: 'À montrer',
    premise: 'Hypothèse',
    recenter: 'Recentrer',
    difficulty: 'Difficulté : {n} sur 5',
    seek: 'Entrée à justifier',
    seekTip: "Aller à une entrée qui n'est reliée à rien (cliquer à nouveau pour passer à la suivante)",
    allLinked: 'Toutes les entrées sont reliées.',
    unlinkedAt: 'Entrée non reliée {i} sur {n}',
    wiresBehind: 'Fils en retrait',
    wiresBehindOffTip:
      'Faire passer les fils sous les boîtes qui ne les concernent pas (désactivé : les fils passent par-dessus tout)',
    wiresBehindOnTip:
      'Activé : un fil passe sous les boîtes qui ne le concernent pas. Cliquer pour le remettre par-dessus tout.',
    resetTip: 'Remettre le niveau dans son état de départ (Ctrl + Z pour revenir en arrière)',
    treeBtn: 'Arbre de preuve',
    textBtn: 'Preuve rédigée',
    treeTitle: 'Arbre de preuve',
    textTitle: 'Preuve rédigée',
    treeIntro:
      "Chaque trait horizontal est une étape du raisonnement : au-dessus, ce qui est utilisé ; au-dessous, ce qui en est déduit, avec à droite le nom de la règle. Une hypothèse entre crochets, suivie d'un numéro, est une supposition : elle est levée par la règle qui porte le même numéro.",
    textIntro:
      'Le même raisonnement, rédigé comme dans une copie. Les étapes en retrait se déroulent sous une supposition, qui cesse de valoir à la fin du retrait.',
    copyLatex: 'Copier en LaTeX',
    copyText: 'Copier le texte',
    copied: 'Copié dans le presse-papiers.',
    copyFail: 'La copie a été refusée par le navigateur.',
    recenterTip: 'Ramener toute la preuve dans la zone visible (touche C)',
    rulesTitle: 'Règles',
    newBadge: 'nouveau',
    noRuleYet: "Aucune règle pour l'instant : ce niveau se résout avec un seul fil.",
    palHelp: 'Faites glisser une règle sur la zone de travail, ou cliquez dessus pour la placer au centre.',
    howTitle: 'Comment faire',
    howAll: "L'ensemble des commandes est décrit sous le bouton ? (en haut à droite).",
    assume: 'Supposons',
    botImpI: 'et montrons que',
    botShow: 'montrons que',
    botContra: 'et aboutissons à une contradiction',
    letFresh: 'Soit {y} quelconque',
    letSuch: 'Soit {y} tel que',
    remove: 'Supprimer',
    removeWire: 'Supprimer ce fil',
    level: 'Niveau {n}',
    progress: '{d} / {t} niveaux réussis',
    stGoal: "Reliez une sortie à l'entrée de « À montrer ».",
    stMissing: '{n} entrée(s) à relier en amont du but',
    stErrors: '{n} erreur(s) à corriger en amont du but',
    complete: 'Preuve complète',
    zoomOut: 'Dézoomer',
    zoomIn: 'Zoomer',
    tipIn: "Entrée : à relier à une sortie. Un clic sur l'étiquette permet d'en écrire la formule.",
    tipOut:
      "Sortie : tirer un fil depuis le point jusqu'à une entrée. Un clic sur l'étiquette permet d'en écrire la formule.",
    pendingQ: "Formule indéterminée : reliez cette boîte, ou cliquez sur l'une de ses étiquettes.",
    fixedPort: "La formule de ce port est fixée par l'exercice.",
    pinHoles: 'Remplacez {list} : ces parties de la formule ne sont pas encore connues.',
    pinTitle: 'Imposer une formule',
    pinText:
      'Formule actuelle : <b>{f}</b>. Saisissez la formule que doit porter ce port (utile notamment pour ∃I ou ∀E). Laissez le champ vide pour retirer la contrainte.',
    pinRemove: 'Retirer la contrainte',
    pinConflict1:
      'Cette formule convient à la boîte, mais pas au fil déjà branché qui est surligné en orange : il faudrait le retirer.',
    pinConflictN:
      'Cette formule convient à la boîte, mais pas aux {n} fils déjà branchés qui sont surlignés en orange : il faudrait les retirer.',
    pinFix1: 'Supprimer ce fil et appliquer la formule',
    pinFixN: 'Supprimer ces {n} fils et appliquer la formule',
    cancel: 'Annuler',
    confirm: 'Valider',
    preview: 'Lu comme',
    syntaxHelp:
      'Clavier : ~ ou ! pour ¬, & pour ∧, | pour ∨, -> pour →, <-> pour ↔, forall x, exists x, bot pour ⊥. Prédicats en majuscule P(x), termes en minuscule a, x, f(a).',
    e_mismatch: 'Ces formules sont incompatibles : {a} ne peut pas coïncider avec {b}.',
    e_scope:
      "Cette hypothèse n'est utilisable qu'à l'intérieur de son cadre : placez la boîte destinataire dans ce cadre.",
    e_scopeOut:
      "Cette boîte se trouve dans un cadre : son résultat dépend d'une supposition faite dans ce cadre et ne peut donc pas en sortir.",
    e_cycle: 'Ce fil créerait une boucle : une conclusion ne peut pas servir à se démontrer elle-même.',
    e_direction: "Un fil va d'une sortie (en bas d'une boîte) vers une entrée (en haut).",
    e_needForm: 'Une formule de la forme {form} est attendue ici, et non {f}.',
    e_noInst: "{g} n'est pas un cas particulier de {p}.",
    e_eigen: '{y} doit rester un objet quelconque : il ne doit pas apparaître dans {f}.',
    e_pin: 'La formule imposée {f} est incompatible avec {g}.',
    e_conflict: 'Formules incompatibles.',
    e_manualOpen:
      "Dans ce chapitre, les fils ne complètent pas les formules : écrivez d'abord la formule de ce port ({f}) en cliquant sur son étiquette, puis reliez.",
    pe_char: 'Caractère inattendu « {c} ».',
    pe_expected: 'Il manque « {what} ».',
    pe_var: 'Après ∀ ou ∃, il faut une variable en minuscule.',
    pe_lowerPred: "« {w} » commence par une minuscule : c'est un terme. Les prédicats commencent par une majuscule.",
    pe_eof: 'Formule incomplète.',
    pe_formula: 'Formule attendue ici.',
    pe_term: 'Terme attendu (nom en minuscule).',
    pe_trailing: 'Texte en trop après la formule.',
    pe_empty: "Rien n'est écrit.",
    winTitle: 'Preuve complète !',
    winText: 'Toutes les entrées en amont du résultat sont reliées, sans erreur. Le niveau est enregistré.',
    toLevels: 'Liste des niveaux',
    resumed: "Preuve reprise là où vous l'aviez laissée.",
    showSolution: 'Revoir ma preuve réussie',
    showSolutionTip: 'Remplacer la preuve affichée par celle qui a réussi (Ctrl + Z pour revenir)',
    inProgress: 'en cours',
    exportBtn: 'Exporter',
    exportTip:
      'Télécharger un fichier contenant votre progression, vos preuves et vos exercices (pour les retrouver sur un autre appareil)',
    importBtn: 'Importer',
    importTip: 'Reprendre une progression enregistrée dans un fichier exporté',
    exported: 'Progression exportée dans un fichier.',
    importBad: "Ce fichier n'est pas une sauvegarde de l'atelier.",
    importAsk:
      'Niveaux réussis dans ce fichier : {n}. Il remplacera votre progression actuelle (niveaux réussis : {cur}) et vos preuves enregistrées.',
    importYes: 'Remplacer',
    imported: 'Progression importée. Niveaux réussis : {n}.',
    importFail: "Impossible d'enregistrer la progression dans ce navigateur (stockage plein ou désactivé).",
    copied1: '1 boîte copiée (Ctrl + V pour la coller)',
    copiedN: '{n} boîtes copiées (Ctrl + V pour les coller)',
    pasteNone: 'Ces boîtes utilisent des règles qui ne sont pas disponibles ici.',
    catAdv: 'Avancé',
    bonusSep: 'Défis : ouverts après {n} niveaux réussis du parcours principal ({k} sur {n})',
    bonusSepOpen: 'Défis',
    bonusTitle: 'De nouveaux défis',
    bonusDone: 'Preuve complète ! Vous avez réussi {n} niveaux du parcours principal.',
    bonusText:
      "De nouveaux niveaux sont ouverts. Leurs démonstrations seraient très longues avec les seules règles de base : vous y disposerez donc de <b>techniques avancées</b>. Chacune résume en une boîte un raisonnement que l'on peut mener avec les règles déjà connues.",
    bonusIff:
      "Certains défis utilisent aussi l'<b>équivalence</b> : « φ ↔ ψ » (au clavier : <kbd>&lt;-&gt;</kbd>) se lit « φ si et seulement si ψ » et signifie que chacune des deux affirmations implique l'autre. Deux boîtes permettent de l'utiliser :",
    bonusLevels: 'Nouveaux niveaux :',
    stay: 'Revoir ma preuve',
    allDone:
      "Vous avez terminé l'ensemble des niveaux. Félicitations. Le bac à sable vous permet désormais de composer vos propres exercices.",
    sbTitle: 'Bac à sable',
    sbPremises: 'Prémisses (une par ligne)',
    sbGoal: 'À montrer',
    sbStart: "Créer l'exercice",
    sbText: 'Toutes les règles sont disponibles.',
    sbIntro:
      "Choisissez des hypothèses et une formule à démontrer. L'exercice ne sera <b>validé</b> qu'une fois que vous l'aurez démontré : c'est la garantie qu'il est réalisable. Il rejoint alors vos exercices validés.",
    sbPending: 'Exercice à valider',
    sbPendingText: "Démontrez-le pour établir qu'il est réalisable ; il sera alors ajouté à vos exercices validés.",
    sbValid: 'Exercice validé',
    sbValidText:
      'Cet exercice a été démontré : il est réalisable, et figure dans vos exercices validés (liste des niveaux).',
    sbWinNew: "L'exercice est validé : il est réalisable, et il a été ajouté à vos exercices validés.",
    sbWinAgain: 'Cet exercice, déjà validé, est de nouveau démontré.',
    mineTitle: 'Mes exercices validés',
    mineNone: "Aucun exercice validé pour l'instant.",
    available: 'disponible',
    dagHelp:
      "Chaque flèche relie un niveau à ceux qu'il débloque. Survolez un niveau pour en voir l'énoncé et ses liens.",
    resetProgress: 'Effacer ma progression',
    resetConfirm: 'Effacer toute la progression ? Cliquer à nouveau pour confirmer.',
    locked: 'verrouillé',
    done: 'réussi',
    close: 'Fermer',
    ruleHelp: 'Survolez une règle pour en afficher la description.',
    fresh: 'y frais',
    tipHow: 'À faire glisser sur la zone de travail ; un clic la place au centre.',
    helpTitle: 'Aide : souris et raccourcis',
    licenseTitle: 'Licence',
    licenseIntro:
      "© 2026 Hugo Bazille. L'Atelier de déduction naturelle (code, niveaux et textes) est mis à disposition selon les termes de la licence <b>Creative Commons Attribution – Pas d'utilisation commerciale – Partage dans les mêmes conditions 4.0 International</b> (CC BY-NC-SA 4.0). Vous pouvez le partager, le copier, le distribuer et l'adapter, par exemple pour vos cours, aux conditions suivantes :",
    licenseList: [
      ['Attribution', "citer l'auteur, indiquer la licence et signaler les modifications éventuelles."],
      ["Pas d'utilisation commerciale", 'ne pas en faire un usage commercial.'],
      ['Partage dans les mêmes conditions', 'diffuser vos adaptations sous la même licence.'],
    ],
    licenseOther: "Tout autre usage, notamment commercial, demande l'accord de l'auteur.",
    licenseLink: 'Lire le résumé de la licence sur le site de Creative Commons',
    cookiesTitle: 'Cookies et données locales',
    cookiesIntro:
      "Cette page utilise un cookie et le stockage local de votre navigateur pour garder votre travail. Ces données restent sur votre appareil : la page ne les envoie à aucun serveur, et n'utilise ni cookie publicitaire ni mesure d'audience.",
    cookiesWarn:
      '<b>Attention :</b> effacer les cookies et données des sites de votre navigateur (« Cookies et autres données des sites », « Cookies et données de sites », « Données de sites web »… selon le navigateur) supprime définitivement ces données.',
    cookiesExport:
      'Pour ne rien perdre, ou pour continuer sur un autre appareil, utilisez <b>Exporter</b> dans la carte des niveaux : toute votre sauvegarde est téléchargée dans un fichier, que <b>Importer</b> recharge.',
    helpBtn: 'Aide et raccourcis clavier (?)',
    helpMouse: 'À la souris',
    helpKeys: 'Au clavier',
    helpMouseList: [
      ['Glisser une règle de la palette', 'poser une boîte sur la zone de travail (un clic la pose au centre)'],
      ["Tirer d'une sortie ● vers une entrée ●", 'relier par un fil'],
      ['Tirer depuis une entrée reliée', 'débrancher (ou rebrancher ailleurs) son fil'],
      ['Clic sur un fil, puis ×', 'supprimer le fil'],
      ['Clic sur un port', 'imposer la formule de ce port'],
      ['Tirer une boîte', "la déplacer (avec la sélection, et le contenu d'un cadre)"],
      ['Rectangle sur le fond', 'sélectionner plusieurs boîtes'],
      ['Maj + clic, Ctrl + clic', 'ajouter ou retirer une boîte de la sélection'],
      ["Bord ou coin d'une boîte", 'la redimensionner'],
      ['Clic droit sur une boîte', 'arrière-plan, premier plan, supprimer'],
      ['Molette, Alt + glisser, bouton du milieu', 'faire défiler la zone de travail'],
      ['Bouton ⟲ Recommencer', 'remettre le niveau dans son état de départ (Ctrl + Z pour revenir en arrière)'],
      ['Bouton ⌖ Recentrer', 'ramener toute la preuve dans la zone visible'],
      [
        'Boutons Arbre de preuve, Preuve rédigée',
        "une fois la preuve complète : l'afficher sous forme d'arbre, ou rédigée",
      ],
      ['Ctrl + molette', 'zoomer'],
    ],
    helpKeysList: [
      ['Ctrl + Z', 'annuler'],
      ['Suppr, Retour arrière', 'supprimer la sélection (boîtes ou fil)'],
      ['Ctrl + A', 'sélectionner toutes les boîtes'],
      [
        'Ctrl + C, Ctrl + V',
        'copier les boîtes sélectionnées, puis les coller : elles sont dupliquées avec leurs fils internes',
      ],
      ['Échap', 'désélectionner, fermer une fenêtre'],
      ['Tab, Entrée', 'sur une règle de la palette : la poser au centre de la zone de travail'],
      ['Entrée', 'dans une fenêtre de formule : valider'],
      ['C', 'recentrer : ramener toute la preuve dans la zone visible (aussi le bouton ⌖ Recentrer)'],
      ['?, F1', 'ouvrir cette aide'],
    ],
    helpMac: 'Sur Mac, Ctrl correspond à la touche ⌘.',
    selCount: '{n} sélectionnée(s)',
    toBack: 'Arrière-plan',
    toFront: 'Premier plan',
    toBackTip: 'Passer derrière les autres boîtes',
    toFrontTip: 'Passer devant les autres boîtes',
  },
  /** conseils « Comment faire » (liste et niveaux : tips.ts) */
  tips: {
    save: "Votre travail est <b>enregistré automatiquement</b> : en revenant à un niveau, même plus tard, vous retrouvez votre preuve là où vous l'aviez laissée. Le bouton ⟲ Recommencer repart de zéro (Ctrl + Z pour revenir en arrière).",
    wire: "Tirez un fil d'une <b>sortie</b> (● sous une boîte) vers une <b>entrée</b> (● au-dessus d'une autre). Un fil n'est possible qu'entre deux formules <b>identiques</b>.",
    place:
      'Faites glisser une règle de la palette sur la zone de travail pour y placer une boîte (un clic sur la règle la place au centre).',
    writeFormula:
      "Pour écrire la formule d'une entrée ou d'une sortie, cliquez sur son étiquette. La boîte complète ses autres formules selon sa règle. Reliez ensuite : un fil n'est accepté qu'entre deux formules identiques.",
    autoFill:
      "Désormais, les formules se complètent <b>d'elles-mêmes</b> quand on relie les boîtes. Un clic sur une étiquette permet toujours d'en forcer une manuellement, lorsque rien d'autre ne la détermine.",
    unplug:
      "Pour débrancher un fil, faites-le glisser depuis l'entrée où il aboutit et relâchez-le dans le vide. <b>Ctrl + Z</b> annule la dernière action.",
    frameScope: "L'hypothèse d'un cadre n'est utilisable que par les boîtes placées <b>à l'intérieur</b> de ce cadre.",
    moveResize:
      "Une boîte se déplace en la faisant glisser par son titre ou par l'une de ses étiquettes ; elle se redimensionne par n'importe quel bord ou coin.",
    multiSelect:
      "Un rectangle tracé sur le fond sélectionne plusieurs boîtes (Maj + clic en ajoute une), que l'on déplace ensuite d'un seul tenant. Le clic droit propose : arrière-plan, premier plan, supprimer.",
  },
  rules: {
    andI: {
      name: 'Démontrer un « et »',
      desc: 'Pour démontrer « φ et ψ », il suffit de démontrer φ, puis ψ.',
      formal: 'introduction de la conjonction',
      proof: 'De {0} et {1}, on déduit {f}.',
    },
    andE1: {
      name: 'Exploiter un « et » (gauche)',
      desc: 'De « φ et ψ », on déduit φ.',
      formal: 'élimination de la conjonction (gauche)',
      proof: 'De {0}, on déduit en particulier {f}.',
    },
    andE2: {
      name: 'Exploiter un « et » (droite)',
      desc: 'De « φ et ψ », on déduit ψ.',
      formal: 'élimination de la conjonction (droite)',
      proof: 'De {0}, on déduit en particulier {f}.',
    },
    impI: {
      name: 'Démontrer un « si… alors »',
      desc: "Pour démontrer « si φ, alors ψ », on suppose φ et l'on démontre ψ.",
      formal: "introduction de l'implication",
      proof: { start: 'Supposons {f}.', end: 'Ainsi, {f}.' },
    },
    impE: {
      name: 'Exploiter un « si… alors »',
      desc: 'De « si φ, alors ψ » et de φ, on déduit ψ.',
      formal: "élimination de l'implication (modus ponens)",
      proof: 'De {0} et {1}, on déduit {f}.',
    },
    orI1: {
      name: 'Démontrer un « ou » (gauche)',
      desc: 'Pour démontrer « φ ou ψ », il suffit de démontrer φ.',
      formal: 'introduction de la disjonction (gauche)',
      proof: 'De {0}, on déduit {f}.',
    },
    orI2: {
      name: 'Démontrer un « ou » (droite)',
      desc: 'Pour démontrer « φ ou ψ », il suffit de démontrer ψ.',
      formal: 'introduction de la disjonction (droite)',
      proof: 'De {0}, on déduit {f}.',
    },
    orE: {
      name: 'Raisonner par disjonction de cas',
      desc: 'De « φ ou ψ », si χ se déduit de φ comme de ψ, on déduit χ.',
      formal: 'élimination de la disjonction',
      proof: {
        cases: "D'après {0}, on a {a} ; raisonnons par cas.",
        case1: 'Premier cas : supposons {f}.',
        case2: 'Second cas : supposons {f}.',
        end: 'Dans les deux cas, {f}.',
      },
    },
    notI: {
      name: 'Réfuter',
      desc: "Pour réfuter φ, c'est-à-dire démontrer « non φ », on suppose φ et l'on aboutit à une contradiction (⊥).",
      formal: 'introduction de la négation',
      proof: {
        start: 'Supposons {f}.',
        absurd: "Supposons, par l'absurde, {f}.",
        end: 'Cette supposition mène à une contradiction ; donc {f}.',
      },
    },
    notE: {
      name: 'Établir une contradiction',
      desc: 'Disposer à la fois de « non φ » et de φ constitue une contradiction (⊥).',
      formal: 'élimination de la négation',
      proof: '{0} et {1} sont contradictoires : {f}.',
    },
    botE: {
      name: "Conclure d'une contradiction",
      desc: "D'une contradiction (⊥), on peut déduire n'importe quelle affirmation φ.",
      formal: "élimination de l'absurde (ex falso)",
      proof: 'La contradiction {0} permet de conclure {f}.',
    },
    notNotE: {
      name: 'Éliminer une double négation',
      desc: 'De « non non φ », on déduit φ.',
      formal: 'élimination de la double négation (règle classique)',
      proof: 'De {0}, par élimination de la double négation, on déduit {f}.',
    },
    allI: {
      name: 'Démontrer un « pour tout »',
      desc: "Pour démontrer « pour tout x, φ(x) », on considère un objet y quelconque et l'on démontre φ(y).",
      formal: 'introduction du quantificateur universel',
      proof: { start: 'Soit {y} un objet quelconque.', end: 'Comme {y} est quelconque, {f}.' },
    },
    allE: {
      name: 'Exploiter un « pour tout »',
      desc: "De « pour tout x, φ(x) », on déduit φ(t) pour n'importe quel objet t.",
      formal: 'élimination du quantificateur universel',
      proof: "En particulier, d'après {0}, {f}.",
    },
    exI: {
      name: 'Démontrer un « il existe »',
      desc: "Pour démontrer « il existe x tel que φ(x) », on fournit un exemple t et l'on démontre φ(t).",
      formal: 'introduction du quantificateur existentiel',
      proof: 'De {0}, on déduit {f}.',
    },
    exE: {
      name: 'Exploiter un « il existe »',
      desc: "De « il existe x tel que φ(x) », on nomme y un tel objet et l'on exploite φ(y) ; la conclusion χ ne doit pas faire intervenir y.",
      formal: 'élimination du quantificateur existentiel',
      proof: {
        start: "D'après {0}, un tel objet existe ; notons-le {y}. On a alors {h}.",
        end: 'Cette conclusion ne faisant pas intervenir {y}, {f}.',
      },
    },
    lem: {
      name: 'A ou non A',
      desc: 'Sans aucune entrée : pour toute formule φ, on dispose de « φ ou non φ ».',
      formal: 'tiers exclu (règle dérivée)',
      label: 'TE',
      proof: 'Par le tiers exclu, {f}.',
    },
    notAllE: {
      name: 'Nier un « pour tout »',
      desc: 'De « il est faux que, pour tout x, φ(x) », on déduit « il existe x tel que non φ(x) ».',
      formal: 'loi de De Morgan pour ∀ (règle dérivée)',
      proof: "De {0}, on déduit {f} (négation d'un « pour tout »).",
    },
    notExE: {
      name: 'Nier un « il existe »',
      desc: "De « il n'existe pas de x tel que φ(x) », on déduit « pour tout x, non φ(x) ».",
      formal: 'loi de De Morgan pour ∃ (règle dérivée)',
      proof: "De {0}, on déduit {f} (négation d'un « il existe »).",
    },
    contrap: {
      name: 'Contraposer',
      desc: 'De « si φ alors ψ », on déduit « si non ψ, alors non φ ».',
      formal: 'contraposition (règle dérivée)',
      proof: 'De {0}, par contraposition, on déduit {f}.',
    },
    iffE: {
      name: 'Déduire les deux implications',
      desc: 'De « φ si et seulement si ψ », on déduit « si φ, alors ψ » et « si ψ, alors φ ».',
      formal: "élimination de l'équivalence",
      proof: 'De {0}, on déduit les deux implications : {f}.',
    },
    iffI: {
      name: 'Prouver par double implication',
      desc: 'Pour démontrer « φ si et seulement si ψ », il suffit de démontrer « si φ, alors ψ » et « si ψ, alors φ ».',
      formal: "introduction de l'équivalence",
      proof: 'De {0} et {1}, on déduit {f}.',
    },
  },
  proof: {
    intro: 'Hypothèses :',
    none: 'Aucune hypothèse.',
    hyp: 'hypothèse',
    direct: "L'hypothèse {0} est exactement ce qu'il fallait démontrer : {f}.",
    end: 'Ce qui achève la démonstration.',
  },
};
