'use strict';
// Each story has a cover and numbered WebP pages under library/<id>/.
// A page pairs the line to read with an image description for screen readers.
window.stillCollection = {
  stories: [{
    id:'of-course',
    title:'Of Course',
    src:'library/of-course/cover.webp',
    blurb:'My little brother had his first show. I had one small part to play from the front row.',
    replyFrame:34,
    sounds:{1:'two',2:'reply',3:'rehearsal',17:'first',18:'second',20:'desk',23:'reply',24:'stage',34:'two',35:'reply',36:'home'},
    pages:[
      ["My little brother knocked twice before every song.", "A boy in a yellow hoodie raises a fist above his acoustic guitar."],
      ["He waited for me to knock back.", "His big brother taps the back of a wooden chair."],
      ["For six months, I was his entire audience.", "In a sunlit attic the boy plays between two curtains. His brother sits in the only chair."],
      ["Tonight, for the first time, I needed a ticket.", "The boy hands him a little ticket marked A1 with a gold star."],
      ["“You’ll do your part, right?”", "The boy grips his brother’s sleeve at the front door."],
      ["“Of course.”", "The brothers touch foreheads."],
      ["I could see the theater from my desk.", "Across the rainy street, the theater lights come on."],
      ["He marked my seat so he’d know where to look.", "Before the doors open, the boy fixes a gold star to a front-row seat."],
      ["At six thirty, I was on my way out.", "His ticket in his pocket, the older brother heads for the exit with his jacket."],
      ["“Can you stay and finish this?”", "A hand in a suit sleeve sets a thick red folder on the desk."],
      ["I typed, “I can’t. My little brother’s on at seven.”", "He types with the star ticket propped against his monitor."],
      ["My contract was up for renewal on Friday.", "His finger holds down the backspace key."],
      ["“Of course.”", "He hangs his head in the blue light of his monitor."],
      ["“Knew I could count on you.”", "His boss leaves him alone with the file in the empty office."],
      ["Seven o’clock.", "The boy peers out from behind the red curtain."],
      ["", "The auditorium is full except for the front-row seat with the golden star."],
      ["Knock.", "The boy stands alone in a pool of stage light, guitar against his chest."],
      ["Knock.", "His fist lands on the guitar again."],
      ["", "He waits, eyes searching the front row."],
      ["I knocked back. On my desk.", "The older brother taps his desk next to the unused ticket."],
      ["My brother walked off the stage.", "The boy goes down the steps into the audience with his guitar."],
      ["", "He stops beside the empty seat with the star."],
      ["Knock.", "The boy taps the wooden armrest himself."],
      ["", "Back in the spotlight, the boy plays."],
      ["I signed the last page at 8:42.", "His brother runs through the rain toward the theater."],
      ["“Did I miss him?”", "He shows his ticket as the crowd streams out."],
      ["", "The curtains are closed. He stands alone in the aisle."],
      ["“I asked why he came down here. He said, ‘That’s my brother’s part.’”", "An usher shines a light at the star on the seat."],
      ["I tried out a dozen apologies on the way home.", "He rests his forehead against the apartment door."],
      ["", "The boy has fallen asleep on the couch beside his guitar."],
      ["There was something on my chair.", "The wooden chair is marked with a yellow star. A slip of paper lies on the seat."],
      ["", "A handmade ticket reads ‘Second show. When you get home. Seat A1.’"],
      ["“I’m sorry I missed it.”\n“Do you still know your part?”", "The older brother kneels beside the couch with the guitar. The boy opens his eyes."],
      ["Knock. Knock.", "The boy looks up at his brother as he knocks twice on his guitar."],
      ["“Of course.”", "His brother’s knuckles touch the wooden chair beside the star."],
      ["", "At home, the little brother is playing again. His only audience, still in his work shirt, is in the front row."]
    ]
  }],
  characters: [
    {
      id:'climber', title:'The Climber', subtitle:'We Were Never Meant to Survive Alone',
      src:'library/characters/4.webp', related:'#watch/survive-alone',
      alt:'A climber with a ponytail reaches out from a cliff in the rain.',
      bio:'On every climb she counts the people behind her. Once, halfway up a mountain, someone forgot to count her.'
    },
    {
      id:'quiet-one', title:'The Quiet One', story:'of-course', subtitle:'“You’re Always So Calm.”',
      src:'library/characters/5.webp', related:'#watch/always-so-calm',
      alt:'A tired office worker rolls up a sleeve over red cracks in his arm.',
      bio:'He types a long reply, deletes it and sends “Of course.” The first draft stays with him all the way home.'
    },
    {
      id:'gardener', title:'The Gardener', subtitle:'They Never See the Price of Your Dream',
      src:'library/characters/6.webp', related:'#watch/price-of-your-dream',
      alt:'A gardener cups a tiny golden sprout under the trees.',
      bio:'He keeps a photograph of an empty patch of dirt. Nobody else remembers what it took to get the first leaf.'
    },
    {
      id:'worker', title:'The Worker', subtitle:'The Price of Making a Living',
      src:'library/characters/7.webp', related:'#watch/making-a-living',
      alt:'A worker in a turquoise headband sits on the factory steps with a single gold coin in his palm.',
      bio:'He used to count the coins that fell from the press. Now he counts the seconds between the hiss of the piston and the moment he has to lift his arms.'
    },
    {
      id:'witness', title:'The Witness', subtitle:'Someone Needs You to Keep Going',
      src:'library/characters/8.webp', related:'#watch/keep-going',
      alt:'A figure pushes up from the rubble as a glowing ember drifts down into the pit.',
      bio:'For days he heard a scraping sound through the wall. He thought it was the concrete giving way. Then he heard someone stop to catch their breath.'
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
