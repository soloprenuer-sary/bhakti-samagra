const __w = {};
/* Divine Heritage – catalogue
   Real products and prices from the seller's own listings (verify before launch).
   Ratings and reviews are deliberately not included. */
(function () {
  var plate = {
    cream: 'var(--p-cream)', champagne: 'var(--p-champagne)', sand: 'var(--p-sand)',
    teal: 'var(--p-mist-teal)', rose: 'var(--p-mist-rose)',
    pink: 'var(--p-mist-pink)', sky: 'var(--p-mist-sky)', sage: 'var(--p-mist-sage)', saffron: 'var(--p-mist-saffron)', lilac: 'var(--p-mist-lilac)'
  };
  function P(id, name, deity, deityLabel, finish, h, pose, price, mrp, pl, collections, best, isNew, desc, craft) {
    return { id: id, name: name, deity: deity, deityLabel: deityLabel, finish: finish, h: h, pose: pose, price: price, mrp: mrp,
      plate: plate[pl], collections: collections, best: best, isNew: !!isNew, desc: desc, craft: craft, img: '/assets/products/' + id + '.webp' };
  }
  var products = [
    P('shiva-mahayogi', 'Mahayogi Shiva', 'shiva', 'Lord Shiva', 'Black', 8.89, 'Meditation, dhyan mudra', 1497.5, 2999, 'pink', ['mahadev'], 1, false,
      'Lord Adiyogi in deep meditation, calm and still. A figure for the quiet corner of the home.', 'Fine muscle and drapery detail, preserved by layer-fine UV resin printing.'),
    P('panchmukhi-hanuman', 'Panchmukhi Hanuman', 'hanuman', 'Lord Hanuman', 'Orange black', 9, 'Blessing, abhay mudra', 998, 2999, 'sky', ['hanuman'], 2, false,
      'The five-faced Hanuman enthroned, in a rich terracotta and black finish.', 'Five faces, a carved throne and a raised blessing hand, all finished by hand.'),
    P('ram-darbar', 'Ram Darbar', 'ram', 'Lord Ram', 'Black', 8, 'Seated court', 1997, 4999, 'saffron', ['heritage'], 3, false,
      'Ram, Sita and Lakshman enthroned, with Hanuman at their feet.', 'A crowded court scene with clean separation of every figure and ornament.'),
    P('maa-kali', 'Maa Kali', 'kali', 'Maa Kali', 'Black', 9, 'Boon-giving, varad mudra', 998, 2999, 'sage', ['goddess'], 4, false,
      'The fierce mother in her Mahakali form, standing over the demon she has vanquished.', 'Many arms, a garland and a base inscribed with fine relief.'),
    P('vighnaharta-ganesha', 'Vighnaharta Ganesha', 'ganesha', 'Lord Ganesha', 'Black', null, 'Seated', 998, 2999, 'lilac', ['heritage'], 5, false,
      'The remover of obstacles, a first blessing for any home.', 'Soft, rounded forms with careful detail in the trunk and ornaments.'),
    P('nataraja', 'Nataraja', 'shiva', 'Lord Shiva', 'Golden', 10.16, 'Cosmic dance', 998, 2999, 'sky', ['mahadev', 'golden'], 6, true,
      'Shiva as the cosmic dancer, within the ring of fire that circles the universe.', 'An open, lace-like ring of flames, finished in a warm antique gold.'),
    P('krishna-shyamsundar', 'Shyamsundar Krishna', 'krishna', 'Lord Krishna', 'Black', 10.16, 'Standing with flute', 998, 2999, 'pink', ['heritage'], 7, false,
      'Krishna in his Gopal form, playing the flute beside his butter pot.', 'A slender standing figure with flowing drapery and a delicate flute.'),
    P('dhyanveer-hanuman', 'Dhyanveer Hanuman', 'hanuman', 'Lord Hanuman', 'Black', 8.28, 'Meditation, dhyan mudra', 998, 2999, 'sage', ['hanuman'], 8, false,
      'Hanuman seated in meditation, with Ram’s name inscribed on the base.', 'The sacred name is picked out in colour on a deep black finish.'),
    P('ram-rasik-hanuman', 'Shri Ram Rasik Hanuman', 'hanuman', 'Lord Hanuman', 'Orange black', 8, 'Bhajan pose', 998, 2999, 'lilac', ['hanuman'], 9, false,
      'Hanuman kneeling in devotion, absorbed in bhajan.', 'A dynamic kneeling pose with expressive hands and face.'),
    P('shiva-standing', 'Mahayogi Shiva, Standing', 'shiva', 'Lord Shiva', 'Grey', null, 'Standing', 998, 2999, 'saffron', ['mahadev'], 10, false,
      'Shiva standing with flowing drapes and the trident, in a stone-grey finish.', 'Layered drapery and a long, slender stance.'),
    P('ayyappa-swamy', 'Ayyappa Swamy', 'ayyappa', 'Lord Ayyappa', 'Black', 9, 'Blessing, abhay mudra', 998, 2999, 'pink', ['south'], 11, false,
      'Lord Ayyappan seated within his sacred arch, in the yogic pose of the hill shrine.', 'An ornate prabha arch and lotus seat, carved in fine relief.'),
    P('murugan-golden', 'Arulmigu Murugan, Golden', 'murugan', 'Lord Murugan', 'Golden', 10.16, 'Standing', 998, 2999, 'lilac', ['south', 'golden'], 12, true,
      'Lord Murugan standing tall with his vel, in a warm golden finish.', 'A crowned figure with jewelled detail, finished in antique gold.'),
    P('murugan-black', 'Arulmigu Murugan', 'murugan', 'Lord Murugan', 'Black', null, 'Standing', 998, 2999, 'sage', ['south'], 13, false,
      'Lord Murugan standing with his vel, in a deep black finish.', 'The same crowned figure in a restrained, dark finish.'),
    P('tian-tan-buddha', 'Tian Tan Buddha', 'buddha', 'Lord Buddha', 'Grey', null, 'Seated on lotus', 998, 2999, 'saffron', ['heritage'], 14, false,
      'The serene Buddha on a lotus base, in a soft grey finish.', 'Gentle robes and a calm, composed face on an inscribed lotus base.')
  ];
  var deities = [
    { key: 'ganesha', label: 'Lord Ganesha', cover: 'vighnaharta-ganesha', note: 'Remover of obstacles' },
    { key: 'shiva', label: 'Lord Shiva', cover: 'shiva-mahayogi', note: 'The great yogi' },
    { key: 'krishna', label: 'Lord Krishna', cover: 'krishna-shyamsundar', note: 'The divine flautist' },
    { key: 'hanuman', label: 'Lord Hanuman', cover: 'panchmukhi-hanuman', note: 'Strength and devotion' },
    { key: 'ram', label: 'Lord Ram', cover: 'ram-darbar', note: 'The ideal king' },
    { key: 'kali', label: 'Maa Kali', cover: 'maa-kali', note: 'The fierce mother' },
    { key: 'murugan', label: 'Lord Murugan', cover: 'murugan-golden', note: 'God of the hills' },
    { key: 'ayyappa', label: 'Lord Ayyappa', cover: 'ayyappa-swamy', note: 'Guardian of Sabarimala' },
    { key: 'buddha', label: 'Lord Buddha', cover: 'tian-tan-buddha', note: 'The awakened one' }
  ];
  var collections = [
    { key: 'mahadev', label: 'The Mahadev Collection' },
    { key: 'hanuman', label: 'The Hanuman Collection' },
    { key: 'golden', label: 'The Golden Heritage Collection' },
    { key: 'south', label: 'The South Indian Sanctum' },
    { key: 'heritage', label: 'The Heritage Collection' },
    { key: 'goddess', label: 'The Goddess Collection' }
  ];
  __w.DIVINE = { products: products, deities: deities, collections: collections, finishes: ['Black', 'Orange black', 'Golden', 'Grey'] };
})();

export default __w.DIVINE;
