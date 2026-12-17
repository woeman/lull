// Poems, passages, books, characters and writers' desks for the Literature & Poetry station.
// Every poem and passage quoted is in the public domain; the haiku by Bashō and the poem by Li Bai are
// translated for LULL. Facts are written for LULL from Encyclopaedia Britannica, the Poetry Foundation,
// the British Library and the writers' house museums.
globalThis.lullLiterature={
// Living manuscript: [title, author, year, kind, lines, rhyme scheme (one letter per line, or ''), notes].
// Notes: [line, label, explanation, words on that line to underline].
texts:[
['Sonnet 18','William Shakespeare','1609','Sonnet',[
'Shall I compare thee to a summer’s day?','Thou art more lovely and more temperate:','Rough winds do shake the darling buds of May,','And summer’s lease hath all too short a date;','Sometime too hot the eye of heaven shines,','And often is his gold complexion dimm’d;','And every fair from fair sometime declines,','By chance or nature’s changing course untrimm’d;','But thy eternal summer shall not fade,','Nor lose possession of that fair thou ow’st;','Nor shall Death brag thou wander’st in his shade,','When in eternal lines to time thou grow’st:','So long as men can breathe or eyes can see,','So long lives this, and this gives life to thee.'],'ABABCDCDEFEFGG',[
[0,'Iambic pentameter','Each line has ten syllables in five da-DUM beats: shall I | com-PARE | thee TO | a SUM | mer’s DAY.','compare thee'],
[0,'A question','The poem opens by asking whether to use a comparison, then spends eight lines showing that summer is not good enough.','Shall I'],
[4,'Metaphor','The eye of heaven is the Sun.','eye of heaven'],
[8,'The turn (volta)','At line 9 the poem changes direction with But: summer fades, but you will not.','But'],
[10,'Personification','Death is a person who could brag.','Death brag'],
[12,'Rhyming couplet','A Shakespearean sonnet ends with two rhyming lines that sum up: as long as people read this poem, you live on in it.','So long']]],
['The Eagle','Alfred, Lord Tennyson','1851','Fragment',[
'He clasps the crag with crooked hands;','Close to the sun in lonely lands,','Ring’d with the azure world, he stands.','The wrinkled sea beneath him crawls;','He watches from his mountain walls,','And like a thunderbolt he falls.'],'AAABBB',[
[0,'Alliteration','Repeated hard c sounds: clasps, crag, crooked. You can hear the grip.','clasps the crag with crooked'],
[0,'Personification','The eagle’s claws are called hands, as if it were a person.','hands'],
[2,'Imagery','Azure means sky blue: the eagle is surrounded by sky.','azure world'],
[3,'Metaphor','From so high up, the waves look like wrinkles and the sea seems to crawl.','wrinkled sea'],
[5,'Simile','A comparison using like: the eagle drops as fast and as suddenly as lightning.','like a thunderbolt']]],
['The Tyger (first verse)','William Blake','1794','Lyric',[
'Tyger Tyger, burning bright,','In the forests of the night;','What immortal hand or eye,','Could frame thy fearful symmetry?'],'AABB',[
[0,'Repetition','Calling the tiger twice makes it sound like a chant or a spell.','Tyger Tyger'],
[0,'Metaphor','The tiger is burning: its orange stripes blaze like fire in the dark.','burning bright'],
[0,'Trochaic metre','Strong beat first: TY-ger TY-ger BURN-ing BRIGHT, like a drumbeat.',''],
[2,'Rhetorical question','A question with no answer expected: what kind of maker could create something so beautiful and so dangerous?','What immortal hand'],
[3,'Half rhyme','Eye and symmetry only nearly rhyme, which leaves the question feeling unsettled.','symmetry']]],
['I Wandered Lonely as a Cloud (first verse)','William Wordsworth','1807','Lyric',[
'I wandered lonely as a cloud','That floats on high o’er vales and hills,','When all at once I saw a crowd,','A host, of golden daffodils;','Beside the lake, beneath the trees,','Fluttering and dancing in the breeze.'],'ABABCC',[
[0,'Simile','The poet compares himself to a cloud: drifting, alone, high above everything.','lonely as a cloud'],
[2,'Metaphor','The flowers are a crowd and a host, as if they were people.','crowd'],
[5,'Personification','The daffodils dance like people at a party.','dancing'],
[5,'Romanticism','Romantic poets believed nature could lift the spirit; the poem ends with the memory of the daffodils filling his heart with pleasure.','']]],
['“Hope” is the thing with feathers (first verse)','Emily Dickinson','written about 1861, printed 1891','Lyric',[
'“Hope” is the thing with feathers -','That perches in the soul -','And sings the tune without the words -','And never stops - at all -'],'ABCB',[
[0,'Extended metaphor','Hope is a little bird living inside us, and the whole poem keeps that picture going.','thing with feathers'],
[1,'Dashes','Dickinson’s dashes make you pause, like catching your breath.','-'],
[2,'Common metre','Lines of 8 and 6 syllables in turn, the pattern of many hymns.',''],
[3,'Slant rhyme','Soul and all almost rhyme. Dickinson liked these near rhymes.','at all']]],
['The old pond','Matsuo Bashō','1686','Haiku',[
'The old pond:','a frog leaps in,','the sound of water.'],'',[
[0,'Haiku','In Japanese it has 17 sound units in three parts of 5, 7 and 5: furu ike ya / kawazu tobikomu / mizu no oto.',''],
[0,'Cutting word','Ya, at the end of the first line in Japanese, is a kireji: a pause that splits the poem into two images.','The old pond'],
[1,'Season word','A haiku includes a kigo, a word for the season. Frogs mean spring.','frog'],
[2,'Stillness','One small sound makes you notice the silence around it. This may be the most famous poem in Japanese.','the sound of water']]],
['Quiet Night Thought','Li Bai','8th century','Chinese quatrain (jueju)',[
'Before my bed, bright moonlight;','I wonder if it is frost on the ground.','I lift my head and gaze at the moon,','I lower my head and think of home.'],'',[
[0,'Quatrain','Four lines of five characters each in Chinese. Almost every child in China learns this poem by heart.',''],
[1,'Image','The moonlight is so white the poet mistakes it for frost.','frost'],
[2,'Parallelism','Lines 3 and 4 mirror each other: lift my head / lower my head, moon / home.','lift my head'],
[3,'Symbol','The moon is the same everywhere, so in Chinese poetry it stands for missing home and far-away family.','think of home']]],
['Pride and Prejudice (opening)','Jane Austen','1813','Novel',[
'It is a truth universally acknowledged, that','a single man in possession of a good fortune,','must be in want of a wife.','However little known the feelings or views of','such a man may be on his first entering a','neighbourhood, this truth is so well fixed in','the minds of the surrounding families, that he is','considered as the rightful property of some one','or other of their daughters.'],'',[
[0,'Irony','It sounds like a grand rule of life, but it is really about what mothers hope. The truth is not universal at all.','universally acknowledged'],
[2,'Reversal','It is the families who want the rich man, not the man who wants a wife.','in want of a wife'],
[7,'Comedy','Calling a man the property of the neighbours’ daughters makes fun of the marriage market of Austen’s time.','rightful property']]],
['A Tale of Two Cities (opening)','Charles Dickens','1859','Novel',[
'It was the best of times, it was the worst of times,','it was the age of wisdom, it was the age of foolishness,','it was the epoch of belief, it was the epoch of incredulity,','it was the season of Light, it was the season of Darkness,','it was the spring of hope, it was the winter of despair.'],'',[
[0,'Anaphora','The same words, it was the, begin phrase after phrase, building a rhythm like a speech.','It was the'],
[0,'Antithesis','Opposites side by side: best and worst, wisdom and foolishness. The novel is set in London and Paris at the time of the French Revolution.','best of times'],
[3,'Contrast','Light and Darkness get capital letters, making them feel like great forces.','Light']]]],

// Pop-up books: [title, author, year, from, opening (quoted only when public domain), what it is about,
//   why it matters, scene]. Scene: [sky, [layer, ...]] back to front; each layer a list of [shape, x, y, size].
books:[
['The Odyssey','Homer','c. 8th century BC','Ancient Greece','“Tell me, Muse, of the man of many ways, who wandered far…” (opening, translated)','Odysseus spends ten years trying to sail home to Ithaca after the Trojan War, meeting a one-eyed giant, a witch and the Sirens on the way.','One of the two oldest works of Western literature, first sung by bards. Its name now means any long journey.',['dusk',[[['sun',.75,.42,.12]],[['hills',0,.62,.18],['island',.18,.6,.22]],[['ship',.55,.72,.3]],[['waves',0,.82,.12]]]]],
['The Tale of Genji','Murasaki Shikibu','c. 1010','Heian Japan','','The life and loves of Hikaru Genji, the “shining prince” of the Japanese imperial court.','Often called the world’s first novel. It has over 400 characters and was written by a lady-in-waiting to the empress.',['night',[[['moon',.78,.3,.09]],[['hills',0,.6,.16]],[['pavilion',.42,.74,.36],['blossom',.12,.74,.3]],[['water',0,.86,.08]]]]],
['Don Quixote','Miguel de Cervantes','1605 and 1615','Spain','“In a village of La Mancha, the name of which I have no desire to call to mind…” (translated)','An old gentleman reads so many tales of knights that he sets out as a knight himself, and attacks windmills he thinks are giants.','Often called the first modern novel and one of the best-selling books ever. Tilting at windmills means fighting imaginary enemies.',['day',[[['sun',.2,.3,.1]],[['hills',0,.6,.2]],[['windmill',.6,.66,.34],['windmill',.82,.62,.24]],[['rider',.28,.84,.26]]]]],
['Romeo and Juliet','William Shakespeare','c. 1595','England','“Two households, both alike in dignity, / In fair Verona, where we lay our scene…”','Two teenagers from families at war fall in love in secret, with tragic results.','The most famous love story in English. Its balcony scene and “Wherefore art thou Romeo?” (meaning why are you Romeo) are known everywhere.',['night',[[['moon',.25,.28,.08]],[['skyline',0,.66,.24]],[['balcony',.62,.8,.42],['tree',.2,.82,.32]],[['figure',.4,.88,.16]]]]],
['Pride and Prejudice','Jane Austen','1813','England','“It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife.”','Clever Elizabeth Bennet and proud Mr Darcy misjudge each other, then slowly change their minds.','A sharp, funny look at money, class and marriage, and one of the most loved novels in English.',['day',[[['sun',.8,.28,.08]],[['hills',0,.62,.16]],[['house',.5,.76,.48]],[['tree',.12,.84,.3],['tree',.88,.84,.26]]]]],
['Frankenstein','Mary Shelley','1818','England','“You will rejoice to hear that no disaster has accompanied the commencement of an enterprise which you have regarded with such evil forebodings.”','A young scientist builds a living creature from dead body parts, then abandons it.','Written when Mary Shelley was 18 to 19, it is often called the first science fiction novel.',['night',[[['moon',.7,.26,.08],['bolt',.35,.2,.22]],[['peaks',0,.6,.3]],[['tower',.66,.78,.46]],[['figure',.32,.88,.22]]]]],
['Moby-Dick','Herman Melville','1851','United States','“Call me Ishmael.”','Captain Ahab hunts the white whale that bit off his leg, across all the oceans of the world.','A huge novel about obsession and the sea, packed with facts about whaling. Its first line is one of the most famous in literature.',['dusk',[[['sun',.3,.44,.1]],[['waves',0,.7,.1]],[['whale',.62,.74,.46]],[['ship',.2,.8,.24],['waves',0,.88,.1]]]]],
['Alice’s Adventures in Wonderland','Lewis Carroll','1865','England','“Alice was beginning to get very tired of sitting by her sister on the bank, and of having nothing to do…”','Alice falls down a rabbit hole into a world of nonsense: a grinning cat, a mad tea party and a furious queen of hearts.','A book of word play and logic puzzles by a mathematician, loved by children and adults alike.',['day',[[['sun',.15,.26,.08]],[['hills',0,.66,.14]],[['mushroom',.6,.8,.36],['door',.25,.78,.3]],[['clock',.8,.86,.18]]]]],
['War and Peace','Leo Tolstoy','1869','Russia','“Well, Prince, so Genoa and Lucca are now just family estates of the Buonapartes.” (translated)','Families of the Russian nobility live through Napoleon’s invasion of Russia in 1812.','One of the longest and greatest novels ever written, with more than 500 characters.',['dusk',[[['moon',.82,.24,.06]],[['domes',.5,.66,.6]],[['snow',0,.84,.1]],[['figure',.2,.9,.16],['figure',.3,.9,.14]]]]],
['Things Fall Apart','Chinua Achebe','1958','Nigeria','','Okonkwo, a proud Igbo wrestler and farmer, sees his village change when British missionaries and colonial rulers arrive.','The most widely read novel in modern African literature, translated into more than 50 languages. It tells the story of colonialism from the African side.',['day',[[['sun',.75,.28,.1]],[['hills',0,.62,.14]],[['hut',.35,.8,.3],['hut',.6,.78,.24],['tree',.85,.82,.34]]]]],
['One Hundred Years of Solitude','Gabriel García Márquez','1967','Colombia','','Seven generations of the Buendía family in the town of Macondo, where everyday life and magic happen side by side.','The best-known novel of magical realism. García Márquez won the Nobel Prize in Literature in 1982.',['day',[[['sun',.5,.28,.08]],[['jungle',0,.66,.22]],[['house',.45,.82,.36]],[['butterflies',.7,.62,.2],['butterflies',.25,.7,.14]]]]]],

// Character constellations: [title, author, groups, characters [name, group, about], links [a, b, relationship]].
casts:[
['Hamlet','William Shakespeare',['Royal family','Polonius’s family','Friends and others'],[
 ['Hamlet',0,'Prince of Denmark. His father has died and his uncle has married his mother. He thinks deeply, delays and pretends to be mad.'],
 ['Claudius',0,'Hamlet’s uncle, now king. He murdered Hamlet’s father by pouring poison in his ear.'],
 ['Gertrude',0,'Hamlet’s mother, the queen, who married Claudius soon after her husband died.'],
 ['The Ghost',0,'The ghost of Hamlet’s father, who tells Hamlet he was murdered and asks for revenge.'],
 ['Polonius',1,'The king’s chief adviser, a busybody who spies behind a curtain.'],
 ['Ophelia',1,'Polonius’s daughter, who loves Hamlet. His cruelty and her father’s death drive her to despair.'],
 ['Laertes',1,'Ophelia’s brother, who returns to avenge his father and duels with Hamlet.'],
 ['Horatio',2,'Hamlet’s loyal friend from university, the one who survives to tell the story.'],
 ['Rosencrantz and Guildenstern',2,'Old school friends sent by the king to spy on Hamlet.'],
 ['Fortinbras',2,'Prince of Norway, a man of action who takes the throne at the end.']],[
 [0,3,'son of'],[0,1,'nephew; seeks revenge on'],[1,2,'married to'],[0,2,'son of'],[1,3,'murdered his brother'],[4,5,'father of'],[4,6,'father of'],[0,5,'loves, then rejects'],[0,4,'kills by mistake'],[6,0,'duels with'],[0,7,'best friend'],[8,0,'spy on'],[1,8,'employs'],[9,0,'takes the throne after']]],
['Romeo and Juliet','William Shakespeare',['House of Montague','House of Capulet','Others'],[
 ['Romeo',0,'Son of Montague, a passionate teenager who falls in love with Juliet at first sight.'],
 ['Lord Montague',0,'Romeo’s father, head of the house of Montague.'],
 ['Benvolio',0,'Romeo’s cousin, who tries to keep the peace.'],
 ['Juliet',1,'Daughter of Capulet, nearly fourteen, brave and quick-witted.'],
 ['Lord Capulet',1,'Juliet’s father, who orders her to marry Paris.'],
 ['Lady Capulet',1,'Juliet’s mother.'],
 ['Tybalt',1,'Juliet’s hot-headed cousin, who kills Mercutio.'],
 ['The Nurse',1,'Juliet’s nurse since birth, funny and talkative, who carries messages between the lovers.'],
 ['Mercutio',2,'Romeo’s witty friend, a relative of the prince. Dying, he curses both houses.'],
 ['Friar Laurence',2,'A priest who secretly marries the lovers and invents the sleeping-potion plan.'],
 ['Paris',2,'A nobleman who wants to marry Juliet.']],[
 [0,3,'secretly marries'],[1,0,'father of'],[2,0,'cousin of'],[4,3,'father of'],[5,3,'mother of'],[6,3,'cousin of'],[7,3,'nurse to'],[8,0,'best friend'],[6,8,'kills'],[0,6,'kills'],[9,0,'marries the lovers'],[10,3,'wants to marry'],[0,10,'kills'],[1,4,'feud with']]],
['Pride and Prejudice','Jane Austen',['Bennet family','Darcy and Bingley circle','Others'],[
 ['Elizabeth Bennet',0,'The second of five sisters: clever, lively and quick to judge.'],
 ['Jane Bennet',0,'The eldest sister, gentle and kind, who sees the best in everyone.'],
 ['Lydia Bennet',0,'The youngest sister, wild and silly, who runs off with Wickham.'],
 ['Mr Bennet',0,'Their father, witty but lazy about his family.'],
 ['Mrs Bennet',0,'Their mother, desperate to marry her daughters off.'],
 ['Mr Darcy',1,'A very rich, proud gentleman who first insults Elizabeth, then falls in love with her.'],
 ['Mr Bingley',1,'Darcy’s cheerful, wealthy friend, who falls for Jane.'],
 ['Caroline Bingley',1,'Bingley’s snobbish sister, who wants Darcy for herself.'],
 ['Georgiana Darcy',1,'Darcy’s shy younger sister.'],
 ['Mr Wickham',2,'A charming officer who lies about Darcy.'],
 ['Mr Collins',2,'A pompous clergyman who will inherit the Bennets’ house.'],
 ['Charlotte Lucas',2,'Elizabeth’s practical friend, who marries Mr Collins for security.'],
 ['Lady Catherine de Bourgh',2,'Darcy’s bossy aunt, Mr Collins’s patron.']],[
 [0,5,'misjudges, then marries'],[1,6,'marries'],[2,9,'elopes with'],[3,0,'father of'],[4,1,'mother of'],[0,1,'sister of'],[0,2,'sister of'],[5,6,'best friend'],[7,6,'sister of'],[8,5,'sister of'],[9,8,'tried to elope with'],[9,0,'lies to'],[10,0,'proposes to'],[10,11,'marries'],[12,5,'aunt of'],[12,10,'patron of'],[11,0,'best friend']]],
['The Odyssey','Homer',['Odysseus’s family and household','Gods','Monsters and magic'],[
 ['Odysseus',0,'King of Ithaca, clever and full of tricks, trying to get home from the Trojan War.'],
 ['Penelope',0,'His wife, who waits twenty years and tricks her suitors by unweaving a shroud every night.'],
 ['Telemachus',0,'Their son, who grows up while his father is away and sets out to find news of him.'],
 ['Eumaeus',0,'Odysseus’s loyal swineherd, who shelters him in disguise.'],
 ['Argos',0,'Odysseus’s old dog, the only one who recognises him at once.'],
 ['The suitors',0,'Over a hundred young men who move into the palace to court Penelope and eat the family out of house and home.'],
 ['Athena',1,'Goddess of wisdom, Odysseus’s protector.'],
 ['Poseidon',1,'God of the sea, who keeps Odysseus from getting home.'],
 ['Zeus',1,'King of the gods.'],
 ['Polyphemus',2,'A one-eyed giant, a Cyclops and son of Poseidon, blinded by Odysseus.'],
 ['Circe',2,'A witch who turns Odysseus’s men into pigs.'],
 ['Calypso',2,'A sea nymph who keeps Odysseus on her island for seven years.']],[
 [0,1,'married to'],[0,2,'father of'],[3,0,'loyal servant'],[4,0,'dog of'],[5,1,'court'],[0,5,'defeats'],[6,0,'protects'],[7,0,'hunts'],[7,9,'father of'],[0,9,'blinds'],[10,0,'turns his men into pigs'],[11,0,'keeps him for seven years'],[8,6,'father of'],[8,11,'orders her to free him']]],
['Macbeth','William Shakespeare',['Macbeth’s house','King Duncan’s side','Others'],[
 ['Macbeth',0,'A brave Scottish general who murders his way to the throne after witches predict he will be king.'],
 ['Lady Macbeth',0,'His wife, who pushes him to kill the king, then is haunted by guilt and sleepwalks.'],
 ['Duncan',1,'The good king of Scotland, murdered in his sleep.'],
 ['Malcolm',1,'Duncan’s elder son, who flees and returns to become king.'],
 ['Macduff',1,'A nobleman who suspects Macbeth and finally kills him.'],
 ['Lady Macduff',1,'Macduff’s wife, murdered with her children on Macbeth’s orders.'],
 ['Banquo',2,'Macbeth’s friend and fellow general, told his descendants will be kings.'],
 ['Fleance',2,'Banquo’s son, who escapes.'],
 ['The Three Witches',2,'The weird sisters, whose prophecies set everything in motion.']],[
 [0,1,'married to'],[0,2,'murders'],[2,3,'father of'],[4,0,'kills'],[4,5,'married to'],[0,5,'has murdered'],[0,6,'has murdered'],[6,7,'father of'],[8,0,'prophesy to'],[8,6,'prophesy to'],[1,0,'urges on'],[4,3,'supports']]],
['Great Expectations','Charles Dickens',['Pip’s home','Satis House','London'],[
 ['Pip',0,'An orphan blacksmith’s boy who dreams of becoming a gentleman.'],
 ['Joe Gargery',0,'Pip’s kind brother-in-law, a blacksmith.'],
 ['Mrs Joe',0,'Pip’s harsh older sister, who brings him up “by hand”.'],
 ['Biddy',0,'A wise village girl, Pip’s friend.'],
 ['Magwitch',0,'An escaped convict whom young Pip helps on the marshes, and who secretly pays for Pip’s fortune.'],
 ['Miss Havisham',1,'A rich woman jilted on her wedding day, who still wears her wedding dress and has stopped all the clocks.'],
 ['Estella',1,'Miss Havisham’s adopted daughter, raised to break men’s hearts.'],
 ['Mr Jaggers',2,'A powerful lawyer who handles Pip’s money.'],
 ['Herbert Pocket',2,'Pip’s cheerful friend and flatmate in London.']],[
 [0,1,'brother-in-law'],[2,0,'sister of'],[1,2,'married to'],[1,3,'later marries'],[0,4,'helps, then is funded by'],[5,6,'adopted mother of'],[0,6,'loves'],[7,0,'guardian of'],[7,5,'lawyer for'],[8,0,'best friend'],[4,6,'father of (a secret)']]]],

// Writers' desks: [writer, lived, place and era, wall, objects [kind, name, fact, x, y]].
desks:[
['Murasaki Shikibu','c. 973–c. 1014','Kyoto, Heian Japan','paper',[
 ['scroll','The Tale of Genji','Murasaki wrote the 54 chapters of The Tale of Genji in about 1000 to 1012, often called the world’s first novel.',.32,.62],
 ['brush','Writing brush','Court ladies wrote in kana, a new Japanese script that followed speech, while men were expected to write in Chinese.',.62,.6],
 ['inkstone','Inkstone and ink stick','Ink was made fresh by grinding a stick of soot and glue on a wet stone.',.76,.7],
 ['book','Chinese classics','As a child she learned Chinese faster than her brother. Her father said it was a pity she was not a boy.',.14,.7],
 ['lamp','Oil lamp','Court life went on late into the night by the light of oil lamps behind paper screens.',.86,.48],
 ['papers','Her diary','The Diary of Lady Murasaki describes life as a lady-in-waiting to Empress Shōshi, including a rival writer, Sei Shōnagon.',.48,.74]]],
['William Shakespeare','1564–1616','London, about 1600','plaster',[
 ['quill','Goose-feather quill','Writers cut their own pens from feathers and dipped them in ink made from oak galls and iron.',.6,.58],
 ['inkpot','Inkpot','Not a single manuscript of a play in Shakespeare’s own hand is known to survive, apart from a few pages of a play he worked on with others.',.72,.68],
 ['candle','Candle','Plays at the Globe were performed in daylight in the afternoon; writing happened by candlelight.',.86,.5],
 ['playbill','The Globe','The Globe Theatre opened in 1599. It was open to the sky and the cheapest standing places cost a penny.',.2,.5],
 ['skull','Yorick’s skull','A prop from Hamlet: “Alas, poor Yorick! I knew him, Horatio.”',.38,.7],
 ['book','The First Folio','Seven years after his death, two fellow actors published 36 of his plays together in 1623. Without it, 18 plays might have been lost.',.14,.72]]],
['Jane Austen','1775–1817','Chawton, Hampshire, 1810s','paper',[
 ['table','A tiny table','She wrote at a small twelve-sided walnut table by a window in the family’s sitting room.',.5,.78],
 ['door','The creaking door','A door to the room creaked when anyone came in, so she could hide her pages. She asked for it never to be fixed.',.14,.44],
 ['papers','Small sheets','She wrote on small sheets of paper that could be slipped out of sight quickly.',.44,.62],
 ['box','Writing box','Her portable mahogany writing desk is now in the British Library.',.7,.62],
 ['book','“By a Lady”','Her novels were published without her name; Sense and Sensibility (1811) said only that it was “By a Lady”.',.24,.68],
 ['letter','Letters','About 160 of her letters survive. Her sister Cassandra burned many of the rest.',.84,.7]]],
['Charles Dickens','1812–1870','London and Kent, 1850s','wallpaper',[
 ['quill','Blue ink','He liked to write with a goose quill in blue ink, and crossed out and rewrote heavily.',.56,.6],
 ['papers','Monthly parts','Most of his novels came out in monthly or weekly parts, so readers waited eagerly for each new instalment.',.38,.68],
 ['toads','Desk ornaments','He could not write without his ornaments, including two bronze toads fighting a duel.',.76,.62],
 ['lamp','Gas and oil light','He often walked the streets of London at night, sometimes for miles, and turned what he saw into stories.',.88,.46],
 ['newspaper','Journalism','He began as a reporter and later ran his own weekly magazines, Household Words and All the Year Round.',.18,.68],
 ['book','Public readings','He gave hugely popular readings of his own books in Britain and America, acting out every voice.',.12,.48]]],
['Emily Dickinson','1830–1886','Amherst, Massachusetts, 1860s','wallpaper',[
 ['booklet','Hand-sewn booklets','She copied about 800 poems into some 40 little booklets that she sewed together herself, called fascicles.',.36,.66],
 ['flowers','Herbarium','As a teenager she pressed and labelled more than 400 plants in an album.',.16,.66],
 ['letter','Envelope poems','Late in life she wrote drafts on scraps, including opened-out envelopes.',.6,.7],
 ['window','The bedroom window','In later years she rarely left her family home, but she watched the world from her window and wrote nearly 1,800 poems.',.82,.4],
 ['basket','A basket on a rope','She is said to have lowered gingerbread in a basket from her window to the neighbourhood children.',.84,.7],
 ['inkpot','Only a few in print','Fewer than a dozen of her poems were published in her lifetime, without her name and with her dashes removed.',.6,.56]]],
['Ernest Hemingway','1899–1961','Key West and Cuba, 1930s–50s','plaster',[
 ['typewriter','Typewriter','He typed his books on a portable typewriter, often standing up at a high desk.',.5,.64],
 ['pencil','Pencils','He wrote first drafts in pencil and said he wore down seven pencils on a good day.',.26,.7],
 ['chart','Word count','He kept a chart of how many words he wrote each day, usually about 500.',.16,.46],
 ['iceberg','The iceberg theory','Show only the tip: leave most of the meaning under the surface, so readers feel more than they are told.',.78,.62],
 ['medal','Nobel Prize, 1954','He won the Nobel Prize in Literature in 1954, two years after The Old Man and the Sea.',.86,.46],
 ['cat','Six-toed cats','His house in Key West is still home to dozens of cats, many with six toes, descended from his cat Snow White.',.88,.74]]]]
};
