// Data for the Film station. Written for LULL from Encyclopaedia Britannica, the British Film Institute,
// the American Society of Cinematographers and the Library of Congress National Film Registry.
globalThis.lullFilm={
  // Frame rates: [frames per second, name, explanation]
  rates:[
    [2,'2 frames a second','Two pictures a second is a slideshow: you see separate pictures, not movement.'],
    [6,'6 frames a second','Your brain starts to join the pictures into movement, but it jerks and flickers. Some early flip books and cheap animation run this slowly.'],
    [12,'12 frames a second','Many hand-drawn cartoons are animated “on twos”: each drawing is shown twice at 24 frames a second, so there are 12 new drawings a second. Movement looks smooth enough.'],
    [16,'16 frames a second','About the speed of many early silent films, cranked by hand. Shown on later, faster projectors, they look hurried and jerky, which is why old films seem sped up.'],
    [24,'24 frames a second','The standard for cinema since sound films arrived in the late 1920s, when the speed had to be fixed so the sound would play at the right pitch. It still gives films their “film look”.'],
    [48,'48 frames a second','“High frame rate”, used for The Hobbit (2012). Movement is extra smooth and sharp, but many viewers felt it looked like television rather than cinema.'],
    [60,'60 frames a second','Common for sport, video games and phone videos. Fast movement looks very clear. Most screens refresh 60 times a second, so this is the fastest this page can show.']],
  // Aspect ratios: [ratio, name, used for, explanation]
  ratios:[
    [0.5625,'9:16 (vertical)','Phone videos, TikTok, Instagram Stories','Taller than it is wide, because people hold phones upright. Film-makers almost never used it until phones arrived.'],
    [1.33,'4:3 (1.33:1)','Silent films; old television','The shape of most silent films, set by Thomas Edison’s lab and the 35 mm film it used. Television copied it, which is why old TVs were nearly square.'],
    [1.375,'Academy ratio (1.375:1)','Hollywood films 1932–1953','When a soundtrack was added beside the pictures on the film strip, the frame was adjusted to this shape. Casablanca and The Wizard of Oz are in it.'],
    [1.43,'IMAX film (1.43:1)','IMAX cinemas','Shot on enormous 70 mm film run sideways, for giant, tall screens. Christopher Nolan shot parts of The Dark Knight and Oppenheimer this way.'],
    [1.78,'16:9 (1.78:1)','Today’s televisions and computer screens','Chosen in the 1980s as a middle ground between the old TV shape and wide cinema films, so both could fit with little wasted screen.'],
    [1.85,'1.85:1 (flat widescreen)','Many modern films','Studios went wide in the 1950s to win audiences back from television. 1.85 is the common “flat” widescreen shape in American cinemas.'],
    [2.39,'2.39:1 (CinemaScope, or “Scope”)','Epics, westerns and blockbusters','Made with anamorphic lenses that squeeze a wide picture onto normal film, then unsqueeze it when projected. Great for landscapes and big action. Introduced as CinemaScope in 1953.'],
    [2.76,'2.76:1 (Ultra Panavision 70)','Ben-Hur (1959); The Hateful Eight (2015)','The widest shape in regular use: 70 mm film plus a slight anamorphic squeeze. Very rare today.']],
  // Shot types: [name, kind, explanation, why directors use it, famous example]
  shots:[
    ['Extreme wide shot','Size','Shows a huge space, with people tiny or invisible. Often the first shot of a scene.','Sets the scene and shows where we are; can make a person look small and alone.','The desert landscapes of Lawrence of Arabia (1962)'],
    ['Wide shot','Size','Shows the whole person from head to toe, with some of the place around them.','Shows body language and how a character moves through a space.','Charlie Chaplin’s silent comedies, where the whole body tells the joke'],
    ['Medium shot','Size','Shows a person from the waist up.','The everyday shot of conversations: close enough for faces, wide enough for gestures.','Most dialogue scenes in television and film'],
    ['Close-up','Size','The face fills the frame.','Shows feelings in detail and makes the audience share them.','The tearful close-ups of Maria Falconetti in The Passion of Joan of Arc (1928)'],
    ['Extreme close-up','Size','Just one detail, such as the eyes.','Builds tension or points to something important.','The eyes in the duels of Sergio Leone’s westerns'],
    ['Over-the-shoulder shot','Position','Looks at one person past the shoulder of another.','Puts us inside a conversation and keeps both people connected.','Classic shot–reverse-shot dialogue scenes'],
    ['Low angle','Angle','The camera looks up at the subject from below.','Makes the subject look powerful, heroic or threatening.','Citizen Kane (1941), which even showed the ceilings of rooms'],
    ['High angle','Angle','The camera looks down on the subject from above.','Makes the subject look small, weak or trapped.','Harry Potter in the cupboard under the stairs'],
    ['Bird’s-eye view','Angle','Looks straight down from high above.','Shows a pattern or the layout of a place, and can feel like the view of a god.','Busby Berkeley’s dance routines of the 1930s, filmed from overhead'],
    ['Dutch angle','Angle','The camera is tilted, so the horizon slopes.','Makes the audience feel that something is wrong or uneasy.','The Third Man (1949), set in post-war Vienna']],
  // Milestones: [era, [[title, made by and where, why it matters, year], ...]]
  milestones:[
['Moving pictures are born',[
 ['The Horse in Motion','Eadweard Muybridge, United States','A row of cameras photographed a galloping horse in 1878 and proved that all four hooves leave the ground at once. Played in sequence, the pictures moved.','1878'],
 ['Roundhay Garden Scene','Louis Le Prince, England','Two seconds of people walking in a garden in Leeds: the oldest surviving motion picture.','1888'],
 ['The Kinetoscope','Thomas Edison and William Dickson, United States','A peep-show cabinet in which one person at a time watched a short film loop.','1891'],
 ['The first cinema screening','Auguste and Louis Lumière, France','The brothers projected ten short films to a paying audience in a Paris café on 28 December 1895. One showed workers leaving their factory.','1895'],
 ['A Trip to the Moon','Georges Méliès, France','A magician turned film-maker used trick photography to fire a rocket into the Moon’s eye: the first great science-fiction film and special effects.','1902'],
 ['The Great Train Robbery','Edwin S. Porter, United States','A 12-minute western that cut between scenes happening in different places, an early step in film editing.','1903']]],
['The silent era',[
 ['The Birth of a Nation','D. W. Griffith, United States','Pioneered close-ups, cross-cutting and huge battle scenes, but its racist story glorified the Ku Klux Klan and caused protests at the time.','1915'],
 ['The Cabinet of Dr. Caligari','Robert Wiene, Germany','German Expressionism: painted sets with crooked shapes and shadows show a madman’s view of the world.','1920'],
 ['Battleship Potemkin','Sergei Eisenstein, Soviet Union','Its massacre on the Odessa Steps showed the power of montage: editing short shots together to create emotion.','1925'],
 ['The General','Buster Keaton, United States','A stone-faced Keaton performs breathtaking stunts on a real steam train in this comedy.','1926'],
 ['Metropolis','Fritz Lang, Germany','A vast science-fiction city and a robot that inspired film designers for the next hundred years.','1927']]],
['Sound and the studio age',[
 ['The Jazz Singer','Alan Crosland, United States','The first feature film with synchronised spoken words and songs. “You ain’t heard nothin’ yet!” Silent film was over within a few years.','1927'],
 ['Steamboat Willie','Walt Disney and Ub Iwerks, United States','Mickey Mouse’s breakthrough: the first cartoon with fully synchronised sound.','1928'],
 ['Snow White and the Seven Dwarfs','Walt Disney Productions, United States','The first full-length cel-animated feature film in English, and a huge hit.','1937'],
 ['The Wizard of Oz','Victor Fleming, United States','Switches from sepia to dazzling Technicolor when Dorothy opens the door to Oz.','1939'],
 ['Citizen Kane','Orson Welles, United States','Deep focus, low angles and a story told in flashbacks. Often voted the greatest film ever made.','1941']]],
['New ways of making films',[
 ['Bicycle Thieves','Vittorio De Sica, Italy','Italian Neorealism: real streets and non-professional actors tell the story of a poor man whose bicycle is stolen.','1948'],
 ['Rashomon','Akira Kurosawa, Japan','The same crime told four different ways by four witnesses. It brought Japanese cinema to the world.','1950'],
 ['Pather Panchali','Satyajit Ray, India','A gentle story of a poor family in a Bengali village, the first of the Apu Trilogy.','1955'],
 ['Breathless','Jean-Luc Godard, France','The French New Wave: hand-held cameras, jump cuts and breaking the rules of editing.','1960'],
 ['Psycho','Alfred Hitchcock, United States','The shower scene uses about 50 cuts in three minutes. Hitchcock was called the “Master of Suspense”.','1960'],
 ['2001: A Space Odyssey','Stanley Kubrick, United Kingdom and United States','Realistic space travel and special effects years before the Moon landing.','1968']]],
['Blockbusters',[
 ['Jaws','Steven Spielberg, United States','Opened in hundreds of cinemas at once with TV adverts: the first summer blockbuster.','1975'],
 ['Star Wars','George Lucas, United States','Its company Industrial Light & Magic changed special effects, and the film changed toys and merchandise.','1977'],
 ['Tron','Steven Lisberger, United States','One of the first films to use computer-generated imagery (CGI) for whole scenes.','1982'],
 ['Jurassic Park','Steven Spielberg, United States','Its CGI dinosaurs looked real, and film-makers moved from models to computers.','1993'],
 ['Toy Story','John Lasseter, Pixar, United States','The first feature film made entirely with computer animation.','1995']]],
['The digital age',[
 ['Spirited Away','Hayao Miyazaki, Studio Ghibli, Japan','A hand-drawn fantasy that won the Oscar for best animated feature.','2001'],
 ['The Lord of the Rings','Peter Jackson, New Zealand','Andy Serkis’s performance capture brought Gollum to life, and the trilogy was filmed at once.','2001'],
 ['Avatar','James Cameron, United States','Brought 3D back to cinemas and became the highest-earning film of all time.','2009'],
 ['Gravity','Alfonso Cuarón, United Kingdom and United States','Actors were filmed inside a box of LED screens showing the computer-made space around them.','2013'],
 ['Parasite','Bong Joon-ho, South Korea','The first film not in English to win the Oscar for best picture.','2019'],
 ['Streaming','Netflix and others','Streaming services began making their own films; by the late 2010s many films were seen first at home.','2010s']]]]
};
