import type { Article } from '../../learn/types.ts'

export const iching: Article = {
  id: 'iching',
  name: 'I Ching',
  native: '易經 · 梅花易數',
  summary: 'The Chinese Book of Changes, 64 figures of six lines used to ask about a situation, and Plum Blossom numerology, a quick way of casting them from numbers and time.',
  sections: [
    {
      heading: 'What it is',
      paras: [
        'The Book of Changes (易經, I Ching) is one of the oldest Chinese books. At its core are 64 hexagrams 卦, figures of six lines stacked from the bottom up. Each line is either solid (yang) or broken (yin), and six lines can be combined in exactly 64 ways.',
        'Each hexagram has a name, a short judgement 卦辭 and a statement for each of its six lines 爻辭. A person with a question produces a hexagram by chance or by a counting rule, then reads the text for it. Some lines are “moving” and turn into their opposite, giving a second hexagram that shows where the matter is heading.',
        'Plum Blossom numerology 梅花易數 is a later method of using the same hexagrams. It builds the figure from numbers, often taken from the date and hour, and reads it mainly through the five elements of its two halves. That is the method the Fortune telling tab uses.',
      ],
    },
    {
      heading: 'Where it comes from',
      paras: [
        'Tradition gives the book three sages. The legendary Fu Xi 伏羲 is said to have drawn the eight trigrams 八卦 after studying the patterns of heaven, earth, birds and animals. King Wen 文王 of Zhou is said to have doubled them into the 64 hexagrams and written the judgements while held prisoner by the last Shang king, and his son the Duke of Zhou 周公 to have written the line statements. None of this can be shown, but it is how the book was understood for two thousand years.',
        'What historians can say is that the core text, the 周易 or Changes of Zhou, was put together in the Western Zhou period, roughly the 9th century BCE. The Shang kings before them had divined by heating cattle bones and turtle shells and reading the cracks. The Zhou also used a method of counting yarrow 蓍 stalks, and the 周易 was the manual for reading the result.',
        'Later came the Ten Wings 十翼, seven commentaries (three in two parts) that explain the judgements, the images and the ideas behind the whole system. Tradition credits them to Confucius 孔子; scholars now date them to the Warring States and early Han, after his lifetime. The Wings, especially the Great Commentary (繫辭), turned a diviner’s manual into a book of philosophy about change, and they hold the oldest account of the yarrow method.',
        'In 136 BCE the Han court made the Changes one of the Five Classics taught to officials, and it stayed at the centre of Chinese learning until the empire ended in 1912. A silk copy found in 1973 in a Han tomb at Mawangdui, sealed in 168 BCE, has the hexagrams in a different order from the received text, a reminder that the book was not fixed in one form.',
      ],
    },
    {
      heading: 'Plum Blossom and Shao Yong',
      paras: [
        'Shao Yong 邵雍 (1011–1077) was a Song dynasty thinker who worked on the numbers and diagrams behind the Changes. He is linked with the “Before Heaven” 先天 order of the trigrams, credited to Fu Xi, which gives them the numbers heaven (乾) 1, lake (兌) 2, fire (離) 3, thunder (震) 4, wind (巽) 5, water (坎) 6, mountain (艮) 7 and earth (坤) 8. His main book is the 皇極經世.',
        'Tradition credits him with the 梅花易數. The name comes from a story in the book: watching plum blossom one winter, Shao Yong saw two sparrows fight on a branch and fall. He cast a hexagram from the date and hour, Revolution, lake over fire (澤火革), and foretold that a girl would come the next evening to pick blossom, fall from the tree and hurt her leg, which happened. The book as we have it seems to have been put together well after his death, probably in the Ming, but the method has kept his name.',
        'The appeal of Plum Blossom is speed. There are no stalks to count. Anything that can be turned into a number will do: the time of the question, the number of strokes in a word, a sound heard, a number someone says.',
      ],
    },
    {
      heading: 'What people use it for',
      paras: [
        'People consult the I Ching when they face a choice or an unclear situation: whether to take a job, how a relationship is going, whether a plan will work, where something lost might be. The tradition says to ask one sincere question and not to keep asking until the answer pleases you. Hexagram 4, Youthful Folly (蒙), says as much: the first casting answers, asking two or three times is disrespect, and then there is no answer.',
        'Many readers also use the book without casting at all, reading it as a guide to conduct. Confucian scholars studied it for its ideas about timing, restraint and how situations turn into their opposites.',
      ],
    },
    {
      heading: 'How it works: the parts',
      paras: [
        'The eight trigrams are the building blocks. Each has three lines, a name, an image from nature, and in later use an element: 乾 heaven (Metal), 兌 lake (Metal), 離 fire (Fire), 震 thunder (Wood), 巽 wind (Wood), 坎 water (Water), 艮 mountain (Earth) and 坤 earth (Earth).',
        'A hexagram is two trigrams, one on top of the other. The lower trigram 下卦 covers lines one to three and stands for the inner side of the matter; the upper trigram 上卦 covers lines four to six and the outer side. The name usually comes from the pair: water over fire is 既濟, “already across”.',
        'A moving line 動爻 is a line in the middle of turning. Flip it, yin to yang or yang to yin, and you get the changed hexagram 變卦, read as the outcome. Take lines two to four and three to five as two new trigrams and you get the nuclear hexagram 互卦, read as what is happening inside the matter or along the way.',
      ],
    },
    {
      heading: 'How it works: casting',
      paras: [
        'The classical yarrow method uses fifty stalks, one of which is set aside. The rest are divided and counted off in fours, three times over for each line, and the remainders give a number from 6 to 9. Seven and eight are still lines; six (old yin) and nine (old yang) are moving. Building six lines this way takes a good while.',
        'A faster method with three coins became common later. Each throw gives one line, with one side counted as 3 and the other as 2, so the totals again run from 6 to 9.',
        'Plum Blossom works with remainders. In the time method, the numbers of the year’s branch, the lunar month and the lunar day are added; the remainder after dividing by 8 gives the upper trigram by its Before Heaven number (a remainder of 0 counts as 8). Adding the hour’s branch number gives the lower trigram the same way. The same total divided by 6 gives the one moving line (0 counts as 6). Other methods take two or three numbers from the person asking.',
      ],
    },
    {
      heading: 'How it works: reading a Plum Blossom cast',
      paras: [
        'Plum Blossom has only one moving line, and it splits the hexagram into two roles 體用. The trigram without the moving line is the body 體, standing for the person asking. The trigram with it is the use 用, standing for the matter or the other side.',
        'The reading then compares the elements. If the use’s element feeds the body’s, things come to you and the omen is good. If the body controls the use, you can get what you want with effort. The same element on both sides is harmony. If the body feeds the use, you spend yourself on it, and if the use controls the body, the matter goes against you.',
        'The same test is run on the nuclear trigrams, for how things develop, and on the changed trigram, for how they end. The season matters too: a body whose element rules the current month is strong 旺, and one whose element is cut down by it is weak. The tradition also gives rough timing 應期 from the trigram numbers, counted in days, months or years by how fast the matter moves.',
        'The hexagram texts are still read alongside, but in Plum Blossom the elements carry most of the weight. Readers also add signs from the moment of casting, such as a sound or something seen, which a computer cannot do.',
      ],
    },
    {
      heading: 'Schools and disagreements',
      paras: [
        'Two broad approaches run through the history of the book. The image and number school 象數 reads the trigrams’ images, numbers and positions closely and builds systems on them; Han scholars and later Shao Yong belong here. The meaning and principle school 義理 reads the text for its moral sense.',
        'Wang Bi 王弼 (226–249) wrote the best-known commentary of the second kind, telling readers to grasp the meaning and forget the images. Zhu Xi 朱熹 (1130–1200) pushed back in his 周易本義, insisting that the Changes began as a book of divination and should be read that way, while keeping its moral teaching. Together with the commentary of Cheng Yi 程頤, his reading became the standard one for the imperial exams.',
        'Practitioners disagree on smaller points too: how to read several moving lines at once, whether coins give the same odds as yarrow (they do not, quite), and in Plum Blossom whether to count with the lunar or solar calendar.',
      ],
    },
    {
      heading: 'How it is used today',
      paras: [
        'The I Ching reached Europe through Jesuit missionaries. In 1701 Joachim Bouvet sent Gottfried Leibniz a diagram of the hexagrams in Shao Yong’s order. Leibniz saw that if a broken line is 0 and a solid line 1, the order runs as binary counting, which he had been working on, and he said so in his 1703 paper on binary arithmetic.',
        'James Legge’s English translation appeared in 1882. Richard Wilhelm’s German translation of 1924, made with the Chinese scholar Lao Naixuan 勞乃宣, became the best-known Western version, especially in Cary F. Baynes’s English rendering of 1950 with a foreword by Carl Jung. Jung used it to explain his idea of synchronicity, meaningful coincidence.',
        'Today the book is read in East Asian schools and universities as a classic, used by fortune tellers in temples and markets, and cast by many people at home with coins or an app. Plum Blossom is popular in Chinese-speaking countries because it is quick and needs nothing but the time.',
      ],
    },
    {
      heading: 'What it can and cannot tell you',
      paras: [
        'The I Ching is a cultural and literary tradition, not a way of knowing the future. There is no evidence that a hexagram drawn by chance or from the clock predicts what will happen. Its texts are short and open, so readers tend to find in them what fits their situation.',
        'That openness is also why many people find it useful. A reading can make you look at a question from an angle you had not thought of, or slow you down before a decision. Use it that way, as a prompt for thinking, and keep important choices about health, money or law with people who know the facts.',
      ],
    },
    {
      heading: 'In Destiny Atlas',
      paras: [
        'The Fortune telling tab, reached from Oracle Isle on the map, holds Plum Blossom. You can cast by the time of your question; by a sign you notice and the direction it was in (外應, with the 說卦傳 images and the Later Heaven compass); by a count of things or sounds plus the hour (物數占, 聲音占); by a word or name, counting letters where the classic counts strokes (字占); by two numbers with the hour added for the moving line; or by three numbers. The app shows its working step by step: the lunar date and hour, the sums and the remainders.',
        'It then gives the main, nuclear and changed hexagrams, which trigram is body and which is use, how their elements meet at each stage, the body’s strength in the season, an overall outlook, and the rough timing count. You can choose one of ten kinds of question, from career and money to lost things and the weather, and the reading is worded for it. Each hexagram comes with its classic judgement 卦辭 in Chinese and a plain-English summary and advice.',
        'Next to Plum Blossom, the same tab has finger reckoning (小六壬; not an I Ching method: six places on the hand, counted by the lunar month, day and hour), the Great Six Ren board (大六壬) with its four lessons and three transmissions (also not an I Ching method), and three-coin casting (六爻), read by giving each line a calendar sign (納甲), with the eight palaces, world and response lines, the six relatives and six spirits, the void and the key line for the question. The app does not have yarrow-stalk casting or the line statements 爻辭, and it cannot weigh the other signs of the moment that a Plum Blossom reader in the room would add to a reading. Your last 20 casts are kept in your browser and nowhere else. It reproduces Shao Yong’s own plum-watching example: Revolution (澤火革), moving line 1, nuclear Coming to Meet (天風姤), changed Influence (澤山咸).',
      ],
    },
  ],
  terms: [
    { term: '易經', plain: 'The Book of Changes', meaning: 'The Book of Changes, also called the 周易, Changes of Zhou.' },
    { term: '卦', plain: 'A figure of lines', meaning: 'A figure of lines: a trigram of three or a hexagram of six.' },
    { term: '八卦', plain: 'The eight three-line figures', meaning: 'The eight trigrams: heaven, lake, fire, thunder, wind, water, mountain, earth.' },
    { term: '上卦 / 下卦', plain: 'Top and bottom halves', meaning: 'Upper and lower trigram: the top three and bottom three lines of a hexagram.' },
    { term: '爻', plain: 'One line', meaning: 'A single line, solid for yang or broken for yin.' },
    { term: '動爻', plain: 'A line that is changing', meaning: 'Moving line: a line about to turn into its opposite.' },
    { term: '卦辭', plain: 'The main text', meaning: 'The judgement: the short text for the hexagram as a whole.' },
    { term: '爻辭', plain: 'The text for each line', meaning: 'Line statements: the text for each of the six lines.' },
    { term: '本卦', plain: 'The situation now', meaning: 'The main hexagram, the one first cast: the situation now.' },
    { term: '互卦', plain: 'How it develops', meaning: 'Nuclear hexagram, from lines 2–4 and 3–5: how things develop.' },
    { term: '變卦', plain: 'Where it ends up', meaning: 'Changed hexagram, after the moving line flips: the outcome.' },
    { term: '體用', plain: 'You and the matter', meaning: 'Body and use: the trigram for you and the trigram for the matter.' },
    { term: '先天', plain: 'The oldest order of the figures', meaning: 'Before Heaven: the trigram order and numbers credited to Fu Xi, used for Plum Blossom.' },
    { term: '旺相休囚死', plain: 'Strength by season', meaning: 'Five grades of seasonal strength, from ruling the season down to dead.' },
    { term: '應期', plain: 'When it will happen', meaning: 'Timing: the tradition’s estimate of when the matter will come about.' },
    { term: '十翼', plain: 'The early commentaries', meaning: 'The Ten Wings, the early commentaries traditionally credited to Confucius.' },
    { term: '蓍', plain: 'Yarrow stalks', meaning: 'Yarrow, whose dried stalks were counted to cast a hexagram.' },
    { term: '象數 / 義理', plain: 'Two ways of reading the book', meaning: 'The image-and-number and meaning-and-principle ways of reading the book.' },
  ],
  sources: [
    '周易 (Zhouyi), the core text, Western Zhou',
    '十翼 (Ten Wings), traditionally credited to Confucius, Warring States to early Han',
    'Mawangdui silk manuscript of the Zhouyi, before 168 BCE',
    'Wang Bi 王弼 (226–249), 周易注',
    'Zhu Xi 朱熹 (1130–1200), 周易本義',
    'Shao Yong 邵雍 (1011–1077), 皇極經世; 梅花易數 traditionally credited to him',
    'Gottfried Leibniz, Explication de l’arithmétique binaire, 1703',
    'James Legge, The Yî King, 1882',
    'Richard Wilhelm, I Ging: Das Buch der Wandlungen, 1924; English by Cary F. Baynes, 1950, with a foreword by C. G. Jung',
  ],
}
