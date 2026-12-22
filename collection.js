'use strict';
// Each story has a cover and numbered WebP pages under library/<id>/.
// A page pairs the line to read with an image description for screen readers.
window.stillCollection = {
  stories: [
    {
      id: 'the-last-match', title: 'The Last Match',
      thumb: 'library/the-last-match/cover.webp',
      blurb: 'I turned six in a mountain hut during a blizzard.',
      pages: [
        ['Dad and I made it to the hut just before the trail disappeared.', 'A father and his son huddle in a mountain hut as snow buries the trail.'],
        ['At midnight I tugged his scarf. “Am I six yet?”', 'The boy in a blue scarf reaches for his father’s red scarf.'],
        ['Dad checked his pockets. One match and the heel of a loaf of bread.', 'A single red-tipped match sits in the open box.'],
        ['“Close your eyes,” he said. “It’s chocolate.”', 'Dad holds out a crust of bread with a tiny flame on top.'],
        ['For years he told me how sorry he was about that cake.', 'The boy sleeps against his father’s chest as the sun rises.'],
        ['On Dad’s seventieth, the waiter brought the dessert menu. “Just the bread, please.”', 'The grown son presents his father with bread and a single glowing candle.']
      ]
    },
    {
      id: 'borrowed-time', title: 'Borrowed Time',
      thumb: 'library/borrowed-time/cover.webp',
      blurb: 'Every morning, Dad set the chessboard for two.',
      pages: [
        ['“A game tonight?” Dad asked. “As soon as I finish work.”', 'An old clockmaker waits by the chessboard as his son hurries past.'],
        ['Somehow, every night, I got the extra hour I needed.', 'His son works by lamplight beside a brass hourglass.'],
        ['One night I caught him pouring his hours into mine.', 'The clockmaker quietly pours golden sand into his son’s hourglass.'],
        ['I’d met every deadline. We hadn’t played a single game.', 'The old man rests under a blanket. His cane lies beside an almost empty hourglass.'],
        ['In the morning I laid both our clocks on their sides.', 'Two hands lower an hourglass onto its side beside the chess pieces.'],
        ['Dad beat me in six moves. We had time for another.', 'Father and son play chess in the morning sun. The sand has stopped falling.']
      ]
    },
    {
      id: 'the-other-side', title: 'The Other Side',
      thumb: 'library/the-other-side/cover.webp',
      blurb: 'One night, my reflection walked away.',
      pages: [
        ['Every night I practiced saying “I’m fine” in the mirror.', 'A figure in a turquoise scarf bends toward a tall mirror.'],
        ['One night, halfway through, my reflection walked out.', 'The reflection turns and walks down a path of violet light.'],
        ['I thought even he was tired of hearing it.', 'The figure sits alone on the floor beside the empty glass.'],
        ['Then he came back carrying two chairs.', 'The glass glows again. The reflection carries a wooden chair in each hand.'],
        ['“How are you?” he asked again.', 'The reflection gestures toward two empty seats in a violet forest.'],
        ['The sun was coming up by the time I finished answering.', 'The two sit side by side above a valley at sunrise.']
      ]
    }
  ],
  characters: [
    {
      id:'red-scarf', title:'Red Scarf', subtitle:'The Last Match',
      src:'library/characters/1.webp', related:'#read/the-last-match',
      alt:'A father in a snowy red scarf shelters a small flame.',
      bio:'He can find north in a whiteout. His son remembers him for the way he sang off-key.'
    },
    {
      id:'clockmaker', title:'The Clockmaker', subtitle:'Borrowed Time',
      src:'library/characters/2.webp', related:'#read/borrowed-time',
      alt:'An elderly clockmaker in round glasses holds a golden hourglass.',
      bio:'He fixes clocks for a living. The one in the kitchen has been five minutes slow since his son started school.'
    },
    {
      id:'reflection', title:'The Reflection', subtitle:'The Other Side',
      src:'library/characters/3.webp', related:'#read/the-other-side',
      alt:'A figure in a turquoise scarf holds a glowing lilac butterfly.',
      bio:'He knows every answer you rehearse in front of the mirror. He has been waiting to hear the one you keep to yourself.'
    },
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
