'use strict';
// Each story has a cover and numbered WebP pages under library/<id>/.
// A page pairs the line to read with an image description for screen readers.
window.stillCollection = {
  characters: [
    {
      id:'climber', title:'The Climber', subtitle:'We Were Never Meant to Survive Alone',
      src:'library/characters/4.webp', related:'#watch/survive-alone',
      alt:'A climber with a ponytail reaches out from a cliff in the rain.',
      bio:'On every climb she counts the people behind her. Once, halfway up a mountain, someone forgot to count her.'
    },
    {
      id:'quiet-one', title:'The Quiet One', subtitle:'“You’re Always So Calm.”',
      src:'library/characters/5.webp', related:'#watch/always-so-calm',
      alt:'A tired office worker rolls up a sleeve over red cracks in his arm.',
      bio:'He types a long reply, deletes it and sends “Of course.” The first draft stays with him all the way home.'
    },
    {
      id:'gardener', title:'The Gardener', subtitle:'They Never See the Price of Your Dream',
      src:'library/characters/6.webp', related:'#watch/price-of-your-dream',
      alt:'A gardener cups a tiny golden sprout under the trees.',
      bio:'He keeps a photograph of an empty patch of dirt. Nobody else remembers what it took to get the first leaf.'
    }
  ],
  art: [
    ['price-of-your-dream','The First Leaf','A glowing seedling in a pair of hands under a fruit tree.'],
    ['making-a-living','The Price of Making a Living','Two workers hold up a platform while a crowned figure sits among gold coins.'],
    ['keep-going','Keep Going','A figure surrounded by red flames strains under a stack of cracked slabs.'],
    ['survive-alone','The Reach','A hand reaches down from the edge of a cliff in a storm.'],
    ['always-so-calm','Under the Surface','A red-eyed shadow towers behind an office worker.']
  ].map(([id,title,alt]) => ({
    id,title,alt,subtitle:'Film poster',bio:'1086 × 1448  ·  JPG',
    thumb:'art/' + id + '.webp',src:'library/posters/' + id + '.jpg',related:'#watch/' + id
  }))
};
