// Artists, architects and building styles for the Art & Architecture station. Written for LULL from
// standard references (Encyclopaedia Britannica, Smarthistory, the Metropolitan Museum's Heilbrunn
// Timeline of Art History and museum collection pages). Influence lines show only well-known links.
// Artists: [name, lived, from, key work, idea, school, year placed on the timeline (about age 35)].
(()=>{
const schools=['Ancient and medieval','Early Renaissance','High Renaissance','Northern Renaissance','Baroque','Rococo and Neoclassicism','Romanticism','Realism','Impressionism','Post-Impressionism','Expressionism and Fauvism','Cubism and Futurism','Dada and Surrealism','Abstract art','Art of the Americas','Pop and contemporary art','East Asian art','Architects'];
const S=n=>schools.indexOf(n);
const thinkers=[
['Phidias','c. 480–430 BC','Athens','Sculptures of the Parthenon (447–432 BC)','The great sculptor of classical Athens. He oversaw the Parthenon’s marble figures and made the giant gold and ivory Statue of Zeus at Olympia, one of the Seven Wonders.',S('Ancient and medieval'),-445],
['Praxiteles','4th century BC','Athens','Aphrodite of Knidos (c. 350 BC)','Carved relaxed, graceful figures with an S-shaped curve to the body. His Aphrodite was the first life-size statue of a nude woman in Greek art.',S('Ancient and medieval'),-360],
['Gu Kaizhi','c. 344–406','Wuxi, China','Admonitions of the Instructress to the Court Ladies (later copy)','One of the first Chinese painters known by name. He said a portrait must catch a person’s spirit, not just their looks.',S('East Asian art'),380],
['Andrei Rublev','c. 1360–1430','Moscow','The Trinity icon (c. 1411)','The best-loved painter of Russian icons: calm figures, soft colours and circles of harmony.',S('Ancient and medieval'),1395],
['Giotto','c. 1267–1337','Florence','Frescoes of the Scrovegni Chapel, Padua (c. 1305)','Broke with flat medieval painting. His figures have weight, show feelings and stand in real-looking space, which is why he is often called the first modern painter.',S('Early Renaissance'),1302],
['Masaccio','1401–1428','Florence','The Holy Trinity (c. 1427)','One of the first painters to use mathematical perspective, making a flat wall look like a deep chapel. He died at 26.',S('Early Renaissance'),1425],
['Donatello','c. 1386–1466','Florence','David (bronze, c. 1440s)','Brought sculpture to life. His bronze David was the first free-standing nude statue since ancient times.',S('Early Renaissance'),1421],
['Sandro Botticelli','c. 1445–1510','Florence','The Birth of Venus (c. 1485)','Graceful flowing lines and stories from Greek and Roman myth, painted for the rich Medici family.',S('Early Renaissance'),1480],
['Leonardo da Vinci','1452–1519','Vinci, near Florence','Mona Lisa (c. 1503–1519); The Last Supper (c. 1495–98)','Painter, inventor and scientist. His soft, smoky shading (sfumato) makes faces seem to breathe, and his notebooks fill thousands of pages of anatomy and machines.',S('High Renaissance'),1487],
['Michelangelo','1475–1564','Caprese and Florence','David (1501–04); Sistine Chapel ceiling (1508–12)','Sculptor, painter and architect of the heroic human body. He painted the Sistine ceiling lying and standing on scaffolding for four years, and designed the dome of St Peter’s.',S('High Renaissance'),1510],
['Raphael','1483–1520','Urbino','The School of Athens (1509–11)','Calm, balanced pictures. The School of Athens gathers the great Greek thinkers in one imagined hall, drawn with perfect perspective.',S('High Renaissance'),1518],
['Titian','c. 1488–1576','Venice','Venus of Urbino (1538)','Leader of Venetian painting: rich, glowing colour and loose brushwork that later inspired Rubens and Velázquez.',S('High Renaissance'),1523],
['Jan van Eyck','c. 1390–1441','Bruges','The Arnolfini Portrait (1434)','Perfected oil paint, layering thin see-through glazes to get jewel-like colour and tiny detail. A round mirror in his portrait reflects the whole room.',S('Northern Renaissance'),1425],
['Albrecht Dürer','1471–1528','Nuremberg','Melencolia I (engraving, 1514)','Brought Italian ideas to Germany and made prints into great art. His woodcuts and engravings were sold all over Europe.',S('Northern Renaissance'),1506],
['Pieter Bruegel the Elder','c. 1525–1569','Brussels','Hunters in the Snow (1565)','Painted ordinary village life, festivals and wide landscapes full of tiny busy people.',S('Northern Renaissance'),1560],
['Caravaggio','1571–1610','Milan and Rome','The Calling of Saint Matthew (1600)','Strong beams of light against deep darkness (chiaroscuro), with saints who look like real people from the street. Painters all over Europe copied him.',S('Baroque'),1606],
['Peter Paul Rubens','1577–1640','Antwerp','The Descent from the Cross (1612–14)','Energetic, swirling Baroque pictures full of movement. He ran a large workshop and was also a diplomat.',S('Baroque'),1612],
['Artemisia Gentileschi','1593–c. 1656','Rome and Naples','Judith Slaying Holofernes (c. 1620)','A follower of Caravaggio and one of the first women admitted to Florence’s Academy of Design. Her heroines are strong and active.',S('Baroque'),1628],
['Diego Velázquez','1599–1660','Seville and Madrid','Las Meninas (1656)','Court painter to the King of Spain. Las Meninas puzzles viewers about who is looking at whom: the painter himself appears at his easel.',S('Baroque'),1634],
['Rembrandt van Rijn','1606–1669','Leiden and Amsterdam','The Night Watch (1642)','Master of light and shadow and of human feeling. He painted, drew and etched close to 100 self-portraits across his life.',S('Baroque'),1641],
['Johannes Vermeer','1632–1675','Delft','Girl with a Pearl Earring (c. 1665)','Quiet rooms lit by soft window light. Only about 35 of his paintings survive.',S('Baroque'),1667],
['Jean-Antoine Watteau','1684–1721','Valenciennes and Paris','Pilgrimage to Cythera (1717)','Began the light, playful Rococo style: elegant people at leisure in dreamy parks.',S('Rococo and Neoclassicism'),1719],
['Jacques-Louis David','1748–1825','Paris','Oath of the Horatii (1784)','Neoclassicism: stern, clear pictures based on ancient Rome, with a message of duty. He later painted Napoleon.',S('Rococo and Neoclassicism'),1783],
['Francisco Goya','1746–1828','Aragon and Madrid','The Third of May 1808 (1814)','Moved from cheerful court portraits to dark pictures of war and nightmares. The Third of May shows soldiers shooting unarmed people.',S('Romanticism'),1781],
['Caspar David Friedrich','1774–1840','Greifswald and Dresden','Wanderer above the Sea of Fog (c. 1818)','Lonely figures seen from behind, facing huge landscapes: the feeling Romantics called the sublime.',S('Romanticism'),1809],
['J. M. W. Turner','1775–1851','London','The Fighting Temeraire (1839)','Painted light, storms and steam so freely that his late works look almost abstract.',S('Romanticism'),1810],
['Eugène Delacroix','1798–1863','Paris','Liberty Leading the People (1830)','Passionate colour and movement. Liberty, a woman with a flag, leads Parisians over the barricades.',S('Romanticism'),1833],
['Gustave Courbet','1819–1877','Ornans','A Burial at Ornans (1849–50)','Realism: paint only what you can see. He showed a village funeral at the giant size kept for kings and gods.',S('Realism'),1854],
['Édouard Manet','1832–1883','Paris','Le Déjeuner sur l’herbe (1863); Olympia (1863)','Painted modern Paris with flat colour and bold contrasts, shocking the critics. The Impressionists saw him as their leader.',S('Realism'),1867],
['Claude Monet','1840–1926','Paris and Giverny','Impression, Sunrise (1872); Water Lilies (1897–1926)','His painting Impression, Sunrise gave Impressionism its name. He painted outdoors in quick strokes to catch changing light, and painted the same haystacks and cathedral at different times of day.',S('Impressionism'),1875],
['Pierre-Auguste Renoir','1841–1919','Limoges and Paris','Bal du moulin de la Galette (1876)','Joyful scenes of people dancing and chatting in dappled sunlight.',S('Impressionism'),1876],
['Edgar Degas','1834–1917','Paris','The Dance Class (1874)','Ballet dancers, racehorses and cafés seen from unusual angles, as if caught by a camera.',S('Impressionism'),1869],
['Berthe Morisot','1841–1895','Bourges and Paris','The Cradle (1872)','A founding member of the Impressionists, painting home life in light, feathery strokes.',S('Impressionism'),1876],
['Mary Cassatt','1844–1926','Pennsylvania and Paris','The Child’s Bath (1893)','An American who joined the Impressionists in Paris, known for tender pictures of mothers and children.',S('Impressionism'),1879],
['Paul Cézanne','1839–1906','Aix-en-Provence','Mont Sainte-Victoire (many versions, 1880s–1906)','Built nature from simple shapes and blocks of colour. Picasso and Matisse both called him the father of us all.',S('Post-Impressionism'),1874],
['Vincent van Gogh','1853–1890','Netherlands and Arles','The Starry Night (1889); Sunflowers (1888)','Swirling brushstrokes and strong colour to show feeling. He made about 860 oil paintings in ten years but sold very few in his lifetime.',S('Post-Impressionism'),1888],
['Paul Gauguin','1848–1903','Paris and Tahiti','Where Do We Come From? What Are We? Where Are We Going? (1897–98)','Flat areas of bold colour and symbols. He left Paris for Tahiti looking for a simpler life.',S('Post-Impressionism'),1883],
['Georges Seurat','1859–1891','Paris','A Sunday on La Grande Jatte (1884–86)','Pointillism: tiny dots of pure colour placed side by side that mix in the viewer’s eye.',S('Post-Impressionism'),1889],
['Edvard Munch','1863–1944','Norway','The Scream (1893)','Painted feelings rather than appearances. The Scream became a symbol of modern anxiety.',S('Expressionism and Fauvism'),1898],
['Henri Matisse','1869–1954','France','The Dance (1910); The Snail (paper cut-out, 1953)','Leader of the Fauves (wild beasts), who used colour freely. In old age he made huge pictures from painted paper cut-outs.',S('Expressionism and Fauvism'),1904],
['Pablo Picasso','1881–1973','Málaga and Paris','Les Demoiselles d’Avignon (1907); Guernica (1937)','Invented Cubism with Braque, showing many sides of a thing at once. Guernica protests the bombing of a Spanish town.',S('Cubism and Futurism'),1916],
['Georges Braque','1882–1963','France','Violin and Candlestick (1910)','Co-founder of Cubism with Picasso, and first to glue paper into a painting (papier collé).',S('Cubism and Futurism'),1917],
['Umberto Boccioni','1882–1916','Italy','Unique Forms of Continuity in Space (1913)','Futurism: speed, machines and motion. His striding bronze figure is on Italy’s 20-cent coin.',S('Cubism and Futurism'),1917],
['Wassily Kandinsky','1866–1944','Moscow and Munich','Composition VII (1913)','Among the first to paint fully abstract pictures. He linked colours to musical sounds.',S('Abstract art'),1901],
['Piet Mondrian','1872–1944','Netherlands','Composition with Red, Blue and Yellow (1930)','Reduced painting to straight black lines and the three primary colours plus white.',S('Abstract art'),1907],
['Marcel Duchamp','1887–1968','France and New York','Fountain (1917)','Dada: he signed an ordinary urinal R. Mutt and sent it to an exhibition, asking whether choosing an object can make it art.',S('Dada and Surrealism'),1922],
['René Magritte','1898–1967','Belgium','The Treachery of Images (1929)','A painted pipe with the words This is not a pipe: puzzles about pictures, words and reality.',S('Dada and Surrealism'),1933],
['Salvador Dalí','1904–1989','Figueres, Spain','The Persistence of Memory (1931)','Surrealism: melting clocks and dream images painted with sharp, realistic detail.',S('Dada and Surrealism'),1939],
['Diego Rivera','1886–1957','Mexico','Detroit Industry murals (1932–33)','Giant public wall paintings (murals) of workers, machines and Mexican history.',S('Art of the Americas'),1921],
['Frida Kahlo','1907–1954','Mexico City','The Two Fridas (1939)','Self-portraits about pain, identity and Mexican culture, painted after a bus accident left her injured for life.',S('Art of the Americas'),1942],
['Georgia O’Keeffe','1887–1986','Wisconsin and New Mexico','Jimson Weed (1936)','Huge close-up flowers and the bones and hills of the New Mexico desert.',S('Art of the Americas'),1922],
['Jackson Pollock','1912–1956','Wyoming and New York','Number 1 (Lavender Mist) (1950)','Abstract Expressionism: he laid canvases on the floor and dripped and poured paint, so the act of painting became the subject.',S('Abstract art'),1947],
['Mark Rothko','1903–1970','Latvia and New York','The Seagram Murals (1958–59)','Large soft-edged blocks of colour meant to fill viewers with emotion.',S('Abstract art'),1938],
['Andy Warhol','1928–1987','Pittsburgh and New York','Campbell’s Soup Cans (1962)','Pop Art: repeated, mass-produced images of shop goods and celebrities, made with screen printing.',S('Pop and contemporary art'),1963],
['Roy Lichtenstein','1923–1997','New York','Whaam! (1963)','Blew up comic-strip pictures, copying the printed dots by hand.',S('Pop and contemporary art'),1958],
['Louise Bourgeois','1911–2010','Paris and New York','Maman (1999)','Sculptures about memory and family, including a spider more than 9 m tall named after her mother.',S('Pop and contemporary art'),1946],
['Yayoi Kusama','born 1929','Matsumoto, Japan','Infinity Mirror Rooms (from 1965)','Polka dots and mirrored rooms that seem to go on for ever.',S('Pop and contemporary art'),1964],
['David Hockney','born 1937','Bradford, England','A Bigger Splash (1967)','Bright Californian swimming pools; later landscapes drawn on an iPad.',S('Pop and contemporary art'),1972],
['El Anatsui','born 1944','Ghana and Nigeria','Hangings of flattened bottle tops (from 1998)','Shimmering metal hangings made from thousands of bottle caps joined with copper wire.',S('Pop and contemporary art'),1979],
['Jean-Michel Basquiat','1960–1988','New York','Untitled (Skull) (1981)','Moved from street graffiti to galleries, mixing crowns, words and skulls.',S('Pop and contemporary art'),1982],
['Ai Weiwei','born 1957','Beijing','Sunflower Seeds (2010)','Art as protest. His Sunflower Seeds filled a gallery floor with 100 million hand-painted porcelain seeds.',S('Pop and contemporary art'),1992],
['Banksy','active from the 1990s','Bristol, England','Girl with Balloon (2002)','An anonymous street artist whose stencils comment on war, money and power.',S('Pop and contemporary art'),2000],
['Fan Kuan','c. 950–c. 1032','Shaanxi, China','Travellers among Mountains and Streams (c. 1000)','A towering ink landscape of the Song dynasty, with tiny travellers dwarfed by a great mountain.',S('East Asian art'),990],
['Sesshū Tōyō','1420–1506','Japan','Long Landscape Scroll (1486)','A Zen monk who became Japan’s great master of ink painting after studying in China.',S('East Asian art'),1455],
['Katsushika Hokusai','1760–1849','Edo (Tokyo)','The Great Wave off Kanagawa (c. 1831)','Master of the Japanese woodblock print. His Great Wave was made when he was about 71, and Japanese prints inspired the Impressionists.',S('East Asian art'),1795],
['Utagawa Hiroshige','1797–1858','Edo (Tokyo)','The Fifty-three Stations of the Tōkaidō (1833–34)','Landscape prints of rain, snow and travel. Van Gogh copied two of them in oil.',S('East Asian art'),1832],
['Filippo Brunelleschi','1377–1446','Florence','Dome of Florence Cathedral (1420–36)','Worked out the rules of linear perspective and built the largest brick dome ever, without a wooden frame to hold it up while it was built.',S('Architects'),1412],
['Mimar Sinan','c. 1490–1588','Ottoman Empire','Süleymaniye Mosque (1550–57); Selimiye Mosque (1568–75)','Chief architect of the Ottoman sultans for nearly 50 years, with over 300 buildings to his name.',S('Architects'),1525],
['Andrea Palladio','1508–1580','Padua and Vicenza','Villa Rotonda (1567)','Country villas with Roman temple fronts. His book The Four Books of Architecture spread his style to Britain and America.',S('Architects'),1543],
['Christopher Wren','1632–1723','London','St Paul’s Cathedral (1675–1710)','Rebuilt St Paul’s and over 50 London churches after the Great Fire of 1666. He was also an astronomer.',S('Architects'),1667],
['Antoni Gaudí','1852–1926','Barcelona','Sagrada Família (begun 1882)','Curving shapes taken from nature. His great church is still being built, more than 140 years after it was begun.',S('Architects'),1887],
['Frank Lloyd Wright','1867–1959','Wisconsin','Fallingwater (1935–39)','Organic architecture: buildings in harmony with their setting. Fallingwater sits right over a waterfall.',S('Architects'),1902],
['Ludwig Mies van der Rohe','1886–1969','Germany and Chicago','Seagram Building, New York (1958)','Glass and steel with nothing extra. His motto: less is more.',S('Architects'),1921],
['Le Corbusier','1887–1965','Switzerland and France','Villa Savoye (1931)','Said a house is a machine for living in. Concrete on thin pillars, flat roofs, long windows and open floor plans.',S('Architects'),1922],
['Frank Gehry','born 1929','Toronto and Los Angeles','Guggenheim Museum Bilbao (1997)','Titanium curves designed with software first made for aircraft.',S('Architects'),1964],
['Zaha Hadid','1950–2016','Baghdad and London','Heydar Aliyev Center, Baku (2012)','Flowing, curving buildings. In 2004 she became the first woman to win the Pritzker Prize, architecture’s top award.',S('Architects'),1985]];
const ix=n=>{const i=thinkers.findIndex(t=>t[0]===n);if(i<0)throw new Error('art-data: '+n);return i;};
const links=[['Phidias','Praxiteles'],['Giotto','Masaccio'],['Filippo Brunelleschi','Masaccio'],['Filippo Brunelleschi','Donatello'],['Donatello','Michelangelo'],['Leonardo da Vinci','Raphael'],['Michelangelo','Raphael'],['Titian','Peter Paul Rubens'],['Titian','Diego Velázquez'],['Caravaggio','Artemisia Gentileschi'],['Caravaggio','Peter Paul Rubens'],['Caravaggio','Diego Velázquez'],['Caravaggio','Rembrandt van Rijn'],['Peter Paul Rubens','Jean-Antoine Watteau'],['Peter Paul Rubens','Eugène Delacroix'],['Diego Velázquez','Édouard Manet'],['Diego Velázquez','Pablo Picasso'],['Francisco Goya','Édouard Manet'],['Gustave Courbet','Édouard Manet'],['Gustave Courbet','Claude Monet'],['Édouard Manet','Claude Monet'],['Édouard Manet','Berthe Morisot'],['Edgar Degas','Mary Cassatt'],['J. M. W. Turner','Claude Monet'],['Katsushika Hokusai','Claude Monet'],['Utagawa Hiroshige','Vincent van Gogh'],['Eugène Delacroix','Vincent van Gogh'],['Claude Monet','Pierre-Auguste Renoir'],['Claude Monet','Wassily Kandinsky'],['Paul Cézanne','Pablo Picasso'],['Paul Cézanne','Georges Braque'],['Paul Cézanne','Henri Matisse'],['Paul Gauguin','Henri Matisse'],['Paul Gauguin','Edvard Munch'],['Vincent van Gogh','Edvard Munch'],['Georges Seurat','Henri Matisse'],['Pablo Picasso','Georges Braque'],['Pablo Picasso','Umberto Boccioni'],['Pablo Picasso','Jackson Pollock'],['Pablo Picasso','Diego Rivera'],['Diego Rivera','Frida Kahlo'],['Wassily Kandinsky','Jackson Pollock'],['Piet Mondrian','Mark Rothko'],['Marcel Duchamp','Andy Warhol'],['Marcel Duchamp','Salvador Dalí'],['René Magritte','Andy Warhol'],['Andy Warhol','Jean-Michel Basquiat'],['Andy Warhol','Roy Lichtenstein'],['Gu Kaizhi','Fan Kuan'],['Fan Kuan','Sesshū Tōyō'],['Sesshū Tōyō','Katsushika Hokusai'],['Katsushika Hokusai','Utagawa Hiroshige'],['Michelangelo','Christopher Wren'],['Filippo Brunelleschi','Andrea Palladio'],['Andrea Palladio','Christopher Wren'],['Frank Lloyd Wright','Ludwig Mies van der Rohe'],['Le Corbusier','Zaha Hadid'],['Antoni Gaudí','Frank Gehry']];
globalThis.lullArtists={schoolLabel:'Movement',schools,thinkers,edges:links.map(([a,b])=>[ix(a),ix(b)])};

// Building styles: [style, examples, how to spot it].
globalThis.lullArtStyles=[
['Ancient',[
 ['Egyptian','Pyramids of Giza; Karnak temple; Abu Simbel','Massive stone, sloping walls and rows of thick columns carved like bundles of papyrus or lotus. Built to last for ever.'],
 ['Greek','Parthenon, Athens; Temple of Hephaestus','Temples with rows of columns, a triangular gable (pediment) and careful proportions. The three orders of column, Doric, Ionic and Corinthian, come from Greece.'],
 ['Roman','Pantheon, Rome; Colosseum; Pont du Gard','Took Greek columns and added the round arch, the vault, the dome and concrete. The Pantheon’s concrete dome, finished about AD 125, is still the largest unreinforced concrete dome in the world.']]],
['Medieval',[
 ['Byzantine','Hagia Sophia, Istanbul; San Vitale, Ravenna','Great domes resting on curved triangles (pendentives) over square rooms, and walls of gold mosaic.'],
 ['Islamic','Dome of the Rock, Jerusalem; Alhambra, Granada; Great Mosque of Córdoba','Domes, pointed and horseshoe arches, courtyards with fountains, and surfaces covered in geometric patterns and calligraphy rather than pictures of people.'],
 ['Romanesque','Durham Cathedral; Pisa Cathedral','About 1000 to 1150: thick walls, round arches, small windows and a heavy, fortress-like feel.'],
 ['Gothic','Notre-Dame de Paris; Chartres; Westminster Abbey','About 1140 to 1500: pointed arches, ribbed vaults and flying buttresses carry the weight outside the walls, so walls can be thin and filled with stained glass.']]],
['Asia',[
 ['Chinese','Forbidden City, Beijing; Temple of Heaven','Timber frames on stone platforms, wide curved roofs held up by stacks of wooden brackets, and buildings arranged around courtyards along a north–south line.'],
 ['Japanese','Himeji Castle; Ise Grand Shrine; Katsura Villa','Wood, paper screens and sweeping roofs, with close links to the garden. Ise Shrine is rebuilt exactly every 20 years.'],
 ['Hindu temple','Kandariya Mahadeva, Khajuraho; Meenakshi Temple, Madurai','A dark inner shrine under a tall tower (shikhara in the north, gopuram gateways in the south), covered in carved gods and figures.'],
 ['Mughal','Taj Mahal; Humayun’s Tomb; Red Fort','Persian, Indian and Islamic ideas together: onion domes, slender minarets, white marble or red sandstone, and gardens split into four by water.']]],
['Early modern',[
 ['Renaissance','Florence Cathedral dome; Villa Rotonda; St Peter’s Basilica','From about 1400: ancient Roman ideas reborn. Symmetry, round arches, domes and columns placed by mathematical rules of proportion.'],
 ['Baroque','St Peter’s Square, Rome; Palace of Versailles; St Paul’s Cathedral','From about 1600: drama, curves, movement and grand effects of light, meant to impress and to stir feeling.'],
 ['Neoclassical','United States Capitol; British Museum; Brandenburg Gate','From about 1750: plain copies of Greek and Roman temple fronts, used for banks, museums and parliaments.']]],
['Modern',[
 ['Gothic Revival','Houses of Parliament, London; St Pancras station','1800s: Victorian buildings dressed in pointed arches, spires and tracery to look medieval.'],
 ['Art Nouveau','Casa Batlló, Barcelona; Hôtel Tassel, Brussels; Paris Métro entrances','About 1890 to 1910: whiplash curves and shapes taken from plants, flowers and insects, in iron, glass and tiles.'],
 ['Art Deco','Chrysler Building, New York; Miami Beach hotels','1920s and 1930s: bold geometric patterns, zigzags and sunbursts, shiny metals and a sense of speed and glamour.'],
 ['Modernism','Bauhaus, Dessau; Villa Savoye; Seagram Building','From the 1920s: no decoration. Flat roofs, white walls or glass and steel, open plans and form follows function.'],
 ['Brutalism','Barbican Estate, London; Boston City Hall','1950s to 1970s: big blocks of raw, unpainted concrete (béton brut in French, which gave the style its name).'],
 ['High-tech and deconstructivism','Centre Pompidou, Paris; Lloyd’s building, London; Guggenheim Bilbao','From the 1970s: pipes and frames shown on the outside, or broken, tilting, curving shapes that only computers could design.'],
 ['Green architecture','Bosco Verticale, Milan; Gardens by the Bay, Singapore','Buildings that save energy and water: solar panels, natural air flow, living walls and trees on the balconies.']]]];

// Parts of buildings, drawn in the station: [name, what it is, where to see it].
globalThis.lullArtParts=[
 ['Doric column','The plainest and oldest Greek order: a thick fluted shaft with no base, a simple cushion-shaped capital and a frieze of triglyphs (three-grooved blocks).','The Parthenon, Athens'],
 ['Ionic column','Slimmer, standing on a base, with a capital of two scrolls called volutes.','The Erechtheion, Athens; the British Museum'],
 ['Corinthian column','The richest order: the tallest and slimmest, with a capital of carved acanthus leaves. The Romans liked it best.','The Pantheon, Rome'],
 ['Round arch','A half circle of wedge-shaped stones (voussoirs) locked by a keystone at the top. It pushes outwards, so it needs thick walls or piers beside it.','Roman aqueducts; Romanesque churches'],
 ['Pointed arch','Two curves meeting at a point. It pushes down more steeply than a round arch, so it can be taller and thinner: the key to Gothic cathedrals.','Notre-Dame de Paris; Islamic buildings before that'],
 ['Horseshoe arch','A round arch that curves back in at the bottom, like a horseshoe. Typical of Islamic Spain and North Africa.','Great Mosque of Córdoba'],
 ['Flying buttress','A half-arch outside the building that catches the sideways push of the roof vault and carries it down to the ground, so the walls can be filled with glass.','Notre-Dame de Paris; Chartres Cathedral']];
})();
