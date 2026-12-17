// L'ordre des quantificateurs
ND.addLevel({
  id: 'exAll',
  premises: ['∃x ∀y R(x,y)'],
  goal: '∀y ∃x R(x,y)',
  rules: [],
  requires: ['exE', 'allI'],
  title: {
    fr: "L'ordre des quantificateurs",
    en: 'The order of quantifiers',
  },
  text: {
    fr: "« Il existe un x tel que, pour tout y… » entraîne « pour tout y, il existe un x tel que… ». La réciproque est fausse : « toute serrure possède une clé qui l'ouvre » ne signifie pas « une même clé ouvre toutes les serrures ».",
    en: '“There is an x such that, for all y…” implies “for all y, there is an x such that…”. The converse is false: “every lock has a key that opens it” does not mean “one single key opens every lock”.',
  },
  hint: {
    fr: [
      "Prenez un y quelconque, puis nommez l'objet dont l'hypothèse affirme l'existence.",
      'Cet objet convient pour le « il existe » à démontrer.',
    ],
    en: [
      'Take an arbitrary y, then name the object whose existence the hypothesis asserts.',
      'That object works for the “there exists” to be proved.',
    ],
  },
  more: {
    fr: "L'application interdit de démontrer la réciproque grâce aux objets quelconques des cadres ∀I et ∃E : tentez-le pour voir à quel endroit la démonstration échoue.",
    en: 'The application prevents the converse from being proved thanks to the arbitrary objects of the ∀I and ∃E frames: try it to see where the proof fails.',
  },
});
