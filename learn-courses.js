// LULL Learn: short step-by-step lessons for each station, each followed by a few easy questions.
// Written for LULL in plain English from standard references (school curricula, encyclopaedias and the
// sources already credited in each station). No story or characters: just the material, one idea at a time.
//
// Format, kept compact so new lessons are quick to add:
//   subject: {id, name, bay, intro, lessons:[lesson], more:[question]}
//   lesson:  {id, title, steps:[[heading, text]], check:[question], see}
//   question: [prompt, right answer, [wrong answers], why]   (why is shown after answering)
// Every question also feeds the subject's full quiz; `more` holds quiz-only questions.
// Lesson and question ids must stay stable once published, because progress is saved against them.
globalThis.lullCourses = [
{id:'anatomy',name:'Anatomy',bay:'Life',intro:'How your body is built and how its main parts work together.',
lessons:[
{id:'anatomy-1',title:'Your body\'s building plan',see:'In Anatomy, choose Skeletal under Layers and tap any bone to read about it.',steps:[
['Built in levels','Your body is built in levels. The smallest living units are cells. Similar cells working together form a tissue, such as muscle tissue. Different tissues together make an organ, such as the heart.'],
['Organ systems','Organs that share one job form an organ system. The heart and blood vessels are the circulatory system. The lungs and airways are the respiratory system. Each system depends on the others.'],
['Bones are the frame','An adult skeleton has 206 bones. Bones hold you up, protect soft organs (the skull protects the brain, the ribs protect the heart and lungs) and make blood cells in their marrow.'],
['Muscles only pull','Muscles can pull but never push. Tendons tie them to bones, so when a muscle shortens it pulls a bone and moves a joint. That is why muscles work in pairs: the biceps bends the elbow and the triceps straightens it.'],
['Joints','A joint is where two bones meet. Hinge joints, like the elbow and knee, move one way like a door. Ball-and-socket joints, like the shoulder and hip, can swing in almost any direction.']],
check:[
['How many bones are in an adult skeleton?','206',['106','306','412'],'Babies are born with about 300 bony parts. Many fuse together as they grow, leaving 206.'],
['How do muscles move bones?','By pulling on them',['By pushing on them','By pushing and pulling','By making the bone longer'],'Muscles only pull. A second muscle pulls the other way to move the joint back.'],
['Which bones protect the heart and lungs?','The ribs',['The skull','The pelvis','The femur'],'The rib cage surrounds the chest like a protective basket.'],
['Which is the right order, from smallest to largest?','Cell, tissue, organ, organ system',['Organ, cell, tissue, organ system','Tissue, cell, organ, organ system','Cell, organ, tissue, organ system'],'Cells make tissues, tissues make organs, and organs work together as systems.']]},
{id:'anatomy-2',title:'Heart, blood and breath',see:'In Anatomy, choose Organs, then pick the heart. The realistic view can open a cutaway.',steps:[
['A pump the size of a fist','The heart is a muscular pump about the size of your fist. It sits in the middle of the chest, tilted a little to the left, and beats about 60 to 100 times a minute at rest.'],
['Four rooms','The heart has four chambers. The two upper ones, the atria, receive blood. The two lower ones, the ventricles, pump it out. Valves work like one-way doors so blood cannot flow backwards.'],
['Two loops','The right side of the heart pumps blood to the lungs to pick up oxygen. The left side pumps that fresh blood to the rest of the body.'],
['Arteries, veins and capillaries','Arteries carry blood away from the heart. Veins bring it back. In between are tiny capillaries, where oxygen and food pass out to the cells.'],
['Breathing','When you breathe in, the diaphragm, a dome-shaped muscle under the lungs, flattens and air rushes in. The air reaches millions of tiny sacs called alveoli. There oxygen passes into the blood and carbon dioxide passes out to be breathed away.']],
check:[
['Which vessels carry blood away from the heart?','Arteries',['Veins','Capillaries','Nerves'],'A for arteries, A for away.'],
['How many chambers does the human heart have?','Four',['Two','Three','Six'],'Two atria on top and two ventricles below.'],
['The right side of the heart pumps blood to…','The lungs',['The brain','The legs','The liver'],'Blood goes to the lungs for oxygen, then returns to the left side, which sends it round the body.'],
['Where does oxygen pass into the blood?','In the alveoli of the lungs',['In the stomach','In the heart valves','In the veins of the legs'],'The alveoli have very thin walls wrapped in capillaries, so gases can cross easily.'],
['Which muscle helps you breathe in?','The diaphragm',['The biceps','The heart','The stomach'],'As the diaphragm flattens, the chest gets bigger and air flows in.']]},
{id:'anatomy-3',title:'Food, filters and control',see:'In Anatomy, choose Organs and use the region list to find the digestive organs.',steps:[
['A long tube','Food travels along the digestive tract: mouth, oesophagus (food pipe), stomach, small intestine and large intestine. Chewing and saliva start breaking it down.'],
['Where food is used','The stomach churns food with acid. Most nutrients are absorbed in the small intestine, which is several metres long. The large intestine mainly takes back water.'],
['The liver','The liver is the largest organ inside the body. It processes nutrients, stores energy, breaks down many harmful substances and makes bile, which helps digest fat. Bile is stored in the gallbladder.'],
['The kidneys','You have two kidneys. They filter your blood, removing waste and extra water as urine, which collects in the bladder.'],
['Brain and nerves','The brain and spinal cord form the central nervous system. Nerves carry signals between them and every part of the body, so you can feel, think and move.']],
check:[
['Where are most nutrients absorbed?','The small intestine',['The stomach','The large intestine','The oesophagus'],'Its lining has millions of tiny folds that give it a huge surface for absorbing food.'],
['What do the kidneys do?','Filter waste from the blood',['Pump blood','Digest protein','Store bile'],'The waste and extra water leave the body as urine.'],
['Which is the largest organ inside the body?','The liver',['The heart','A kidney','The stomach'],'The skin is larger overall, but it is on the outside.'],
['The brain and spinal cord together are called…','The central nervous system',['The circulatory system','The skeleton','The digestive tract'],'Nerves branching out from them form the peripheral nervous system.']]},
{id:'anatomy-4',title:'Muscles',see:'In Anatomy, choose Muscular under Layers and tap the biceps brachii in the upper arm.',steps:[
['A muscle you can feel','Bend your elbow and feel your upper arm. The biceps brachii grows firm as it shortens. Skeletal muscle moves a bone by pulling, never by pushing.'],
['Three kinds of muscle','Skeletal muscle moves bones and is mostly under your control. Cardiac muscle is found only in the heart and beats without conscious control. Smooth muscle lines organs such as the stomach.'],
['Tendons carry the pull','A tendon is a strong cord that joins muscle to bone. When muscle fibres shorten, the tendon passes that pull to the bone. The joint then changes angle, so a limb can bend.'],
['Muscles work in pairs','The biceps bends the elbow. The triceps brachii, on the back of the upper arm, straightens it. Muscles with opposite actions are antagonists, and they also help hold a limb still.'],
['Movement, posture and warmth','Without skeletal muscles you could not walk, lift a cup or keep your balance. Contracting muscles also make heat, so hard work and shivering can warm you.']
],
check:[
['What kind of muscle is the biceps brachii?','Skeletal muscle',['Cardiac muscle','Smooth muscle','Both cardiac and smooth muscle'],'The biceps moves a bone at the elbow, so it is skeletal muscle.'],
['How does a skeletal muscle move a bone?','It pulls through a tendon',['It pushes the bone through a tendon','It pulls through a ligament','The muscle lengthens the bone'],'A tendon joins muscle to bone, and the shortening muscle pulls.'],
['Which muscle straightens the elbow after the biceps has bent it?','The triceps brachii',['The biceps brachii again','Smooth muscle in the stomach','Cardiac muscle in the heart'],'The triceps is the antagonist of the biceps at the elbow.'],
['Where is cardiac muscle found?','Only in the heart',['Only in the stomach','In the skeletal muscle of the arm','In both the heart and the stomach'],'Cardiac muscle keeps the heart beating without conscious control.']
]},
{id:'anatomy-5',title:'The brain and nerves',see:'In Anatomy, choose Organs and pick the Brain. The spinal cord is in the same organ list.',steps:[
['The wrinkled organ in the skull','A brain has a soft, folded surface under the skull. That outer sheet is the cerebrum. Its folds let a large amount of thinking tissue fit inside the head.'],
['Main parts of the brain','The cerebrum is used in memory, emotion and conscious thought. The cerebellum at the back helps coordinate movement. The brain stem joins the brain to the spinal cord and helps control breathing.'],
['The spinal cord','The brain and spinal cord are the central nervous system. The cord runs inside the backbone, carrying signals to and from the brain. It also helps coordinate reflexes, such as pulling a hand from heat.'],
['Neurons carry the signals','A neuron is a nerve cell. Dendrites receive signals, and one long fibre, the axon, carries the signal onward. Many axons have myelin, a fatty covering that helps the signal travel quickly.'],
['Feeling, thinking and moving','Nerves branch from the brain and spinal cord to the rest of the body. They let you feel, think and move. The skull and backbone protect this network, because damage can change movement or sensation.']
],
check:[
['Which part of the brain is the large wrinkled outer region?','The cerebrum',['The cerebellum','The brain stem','The spinal cord'],'The cerebrum is the folded outer part linked with memory, emotion and conscious thought.'],
['What do the brain and spinal cord together form?','The central nervous system',['The peripheral nervous system','The cerebrum alone','The spinal cord alone'],'Nerves that branch out from them form the peripheral nervous system.'],
['What is a neuron?','A nerve cell that carries signals',['A dendrite, which only receives signals','An axon, the fibre that carries a signal onward','Myelin, the fatty covering on many axons'],'Dendrites receive signals and the axon carries them onward.'],
['What does the cerebellum mainly help with?','Coordinating movement',['Memory and conscious thought','Breathing and heart rate','Carrying signals inside the backbone'],'The cerebellum compares movement with feedback from the body.']
]},
{id:'anatomy-6',title:'The senses',see:'In Anatomy, choose Organs, pick the Left eye, then open the eye cutaway in the realistic view.',steps:[
['Light entering the eye','Hold a hand near a lamp. Light passes through the clear cornea and the pupil, the dark opening in the coloured iris. The lens then focuses that light onto the retina.'],
['From light to a picture','The retina is a thin layer of nerve tissue at the back of the eye. Its light-sensing cells send signals along the optic nerve. The brain, not the eye alone, builds the picture you see.'],
['Hearing and balance','Sound waves make the eardrum vibrate, and tiny bones in the middle ear pass that on. The cochlea, a spiral in the inner ear, turns vibration into nerve signals. Nearby structures also help balance.'],
['Taste, smell and touch','Taste buds on the tongue sense chemicals in food. Smell receptors high in the nose sense chemicals in the air. Touch, warmth and pain receptors in the skin report what happens at the surface.'],
['Finding food and noticing danger','Sight, hearing, balance, taste, smell and touch are how the nervous system samples the world. They help you find food, notice danger and move safely, such as when crossing a road.']
],
check:[
['Where is light focused in the eye?','On the retina',['On the cornea','On the lens','On the iris'],'The lens focuses light onto the retina, which sends signals to the brain.'],
['Which spiral structure in the inner ear helps with hearing?','The cochlea',['The eardrum','The bones of the middle ear','The optic nerve'],'The cochlea turns vibrations into nerve signals the brain can use.'],
['What is the dark opening in the coloured iris called?','The pupil',['The iris itself','The cornea','The retina'],'Light enters the eye through the pupil after passing the cornea.'],
['Where are taste buds found?','On the tongue',['High in the nose','In the skin','On the retina'],'Taste buds sit on the tongue and sense chemicals in food.']
]},
{id:'anatomy-7',title:'Skin',see:'In Anatomy, choose Organs and pick Skin. In the realistic view, Parts shows the epidermis and dermis.',steps:[
['The covering you can see','The back of your hand shows skin, the body’s outer covering and a true organ. It keeps water in and many microbes out. It is the first barrier against air, sun and everyday knocks.'],
['Two main layers','The epidermis is the thin outer layer and has no blood vessels of its own. Under it, the dermis holds vessels, nerves, hair follicles and sweat glands. The hypodermis beneath is a fatty cushion.'],
['Colour and sunlight','Melanin is a pigment made in the epidermis. It colours skin and hair and helps protect deeper cells from ultraviolet light, the damaging part of sunlight. More melanin makes skin darker.'],
['Cooling, feeling and vitamin D','When you are hot, sweat wets the skin and evaporating water cools you. Nerve endings sense touch, warmth and pain. In sunlight, skin also helps make vitamin D, needed to absorb calcium.'],
['A barrier that is easy to miss','Skin is a barrier, a sense organ and a helper in temperature control. A deep cut or bad burn breaks that barrier, which is why wound care protects the organs beneath.']
],
check:[
['What is the thin outer layer of the skin called?','The epidermis',['The dermis','The hypodermis','A sweat gland in the dermis'],'The epidermis is the outer layer; the dermis lies underneath it.'],
['What does melanin do?','It colours skin and helps protect it from ultraviolet light',['It wets the skin so sweat can cool you','It senses touch, warmth and pain','It helps the skin make vitamin D'],'Melanin is the pigment that gives skin and hair their colour.'],
['How does sweat help on a hot day?','Evaporating sweat cools the skin',['Sweat thickens the epidermis','Sweat adds melanin to the skin','Sweat blocks the making of vitamin D'],'When sweat evaporates, it carries heat away from the body.'],
['Which vitamin does skin help make in sunlight?','Vitamin D',['Vitamin A','Vitamin C','Vitamin K'],'Skin uses ultraviolet light to start making vitamin D, needed to absorb calcium.']
]},
{id:'anatomy-8',title:'How the body fights infection',see:'In Anatomy, choose Organs and pick the Spleen. The thymus is in the same organ list.',steps:[
['Picture a small graze','Picture a small graze on a knee. Broken skin lets microbes enter. Intact skin, with sweat and other secretions, is the first defence, because it makes the surface harder for microbes to settle.'],
['A fast, general response','Innate immunity is the body’s quick, general defence. Phagocytes are white blood cells that can engulf microbes. Inflammation, with redness and swelling, brings more blood and immune cells to the spot.'],
['A slower, targeted response','Adaptive immunity is slower and more specific. Lymphocytes are its white blood cells. B cells can become plasma cells that release antibodies, proteins that bind one microbe. T cells attack infected cells.'],
['Where immune cells gather','Bone marrow makes lymphocytes. T cells mature in the thymus, an organ in the chest. Lymph nodes filter lymph, fluid drained from tissues. The spleen filters blood and hosts immune responses.'],
['A faster reply the next time','After a first infection, or a vaccine that trains the same system, a later meeting with that microbe is often faster and milder. Without these defences, ordinary infections could become life-threatening.']
],
check:[
['What is the body’s first barrier against microbes?','Intact skin',['The spleen, which filters the blood','The thymus, where T cells mature','A lymph node, which filters lymph'],'Unbroken skin keeps many microbes out; a cut opens a way in.'],
['What is innate immunity?','A quick, general defence against invaders',['A slow response that targets one microbe only','Inflammation with no white blood cells','Antibodies released by plasma cells'],'Innate responses start quickly, while adaptive immunity takes longer to build.'],
['Which cells release antibodies?','Plasma cells that come from B cells',['T cells, which attack infected cells','Phagocytes, which engulf microbes','Red blood cells, which carry oxygen'],'Antibodies are proteins that bind a particular microbe.'],
['What does a vaccine do?','It trains immune memory without causing the full disease',['It replaces the spleen as a blood filter','It removes the need for intact skin','It stops T cells maturing in the thymus'],'A later meeting with the same microbe can then be faster and milder.']
]}],
more:[
['What connects a muscle to a bone?','A tendon',['A ligament','A nerve','A vein'],'Ligaments connect bone to bone at a joint.'],
['What is the longest bone in the body?','The femur (thigh bone)',['The humerus','The spine','The tibia'],'The femur runs from the hip to the knee.'],
['Where are most blood cells made in adults?','In the bone marrow',['In the heart','In the lungs','In the stomach'],'Red marrow inside bones such as the hips and ribs makes blood cells.'],
['What kind of joint is the knee?','A hinge joint',['A ball-and-socket joint','A fixed joint','It has no joint'],'Like a door hinge, it mainly bends and straightens.'],
['Which blood cells carry oxygen?','Red blood cells',['White blood cells','Platelets','Nerve cells'],'They are packed with haemoglobin, which holds on to oxygen.'],
['Where is bile stored?','The gallbladder',['The kidney','The bladder','The heart'],'The liver makes bile and the gallbladder stores it until a meal arrives.']]},

{id:'biology',name:'Biology',bay:'Life',intro:'Cells, DNA and how living things depend on each other.',
lessons:[
{id:'biology-1',title:'Cells, the units of life',see:'In Biology, open Cells and turn the animal and plant cells. Tap a part to read about it.',steps:[
['Everything alive is made of cells','All living things are made of cells. Some, like bacteria, are just one cell. Your body has around 30 trillion of them.'],
['The membrane','Every cell is wrapped in a thin, flexible cell membrane. It controls what goes in and out, like a careful gatekeeper.'],
['The nucleus','In animal and plant cells, the nucleus is the control centre. It holds the DNA, the instructions for building and running the cell.'],
['Mitochondria','Mitochondria release energy from food in a process called respiration. Busy cells, like muscle cells, have lots of them.'],
['What plant cells add','Plant cells have three extras: a stiff cell wall made of cellulose, green chloroplasts that capture sunlight to make food, and a large vacuole filled with sap that keeps the cell firm.']],
check:[
['Where is most of a cell\'s DNA kept?','In the nucleus',['In the membrane','In the vacuole','In the cell wall'],'The nucleus is the cell\'s control centre.'],
['Which part releases energy from food?','Mitochondria',['Chloroplasts','The cell wall','The vacuole'],'They are often called the powerhouses of the cell.'],
['Which part is found in plant cells but not animal cells?','A cell wall',['A membrane','A nucleus','Mitochondria'],'Plant cells also have chloroplasts and a large vacuole.'],
['What do chloroplasts do?','Use sunlight to make food',['Store water','Control the cell','Fight germs'],'This is photosynthesis. Chlorophyll inside them makes plants green.']]},
{id:'biology-2',title:'DNA and genes',see:'In Biology, open DNA and genes and step along the helix codon by codon.',steps:[
['A twisted ladder','DNA is a very long molecule shaped like a twisted ladder. This shape is called the double helix.'],
['Four letters','The rungs of the ladder are pairs of four bases, written A, T, C and G. A always pairs with T, and C always pairs with G.'],
['Genes','A gene is a stretch of DNA that holds the recipe for a protein. Proteins do most of the work in your body: building, carrying, signalling and more.'],
['Read in threes','The code is read three letters at a time. Each three-letter word, a codon, stands for one amino acid, a building block of proteins. The gene is first copied into messenger RNA, which uses U in place of T.'],
['One letter can matter','In sickle-cell disease, one letter of the haemoglobin gene (HBB) is changed. That swaps one amino acid, and red blood cells can bend into a stiff sickle shape.']],
check:[
['In DNA, A always pairs with…','T',['C','G','U'],'And C always pairs with G.'],
['How many letters make one codon?','Three',['One','Two','Four'],'Each three-letter codon stands for one amino acid.'],
['What is a gene?','A stretch of DNA with the recipe for a protein',['A type of cell','A kind of sugar','A small organ'],'Humans have roughly 20,000 genes that code for proteins.'],
['Sickle-cell disease comes from…','A change of one letter in the haemoglobin gene',['An infection','Eating too much sugar','A broken bone'],'One changed letter swaps one amino acid in the protein.']]},
{id:'biology-3',title:'Food webs and energy',see:'In Biology, open the Food web and try removing the sea otters.',steps:[
['Producers','Plants and algae make their own food from sunlight by photosynthesis. They are producers, the base of nearly every food chain.'],
['Consumers and decomposers','Herbivores eat producers. Carnivores eat other animals. Omnivores eat both. Decomposers, such as fungi and bacteria, break down dead things and return their nutrients to soil and water.'],
['Energy shrinks at each step','Only about a tenth of the energy at one level passes on to the next. The rest is used for living or lost as heat. That is why there are far fewer lions than gazelles.'],
['Chains become webs','Most animals eat, and are eaten by, more than one species. Linked together, food chains form a food web.'],
['One species can change everything','In kelp forests, sea otters eat sea urchins and urchins eat kelp. Remove the otters and the urchins multiply and strip the forest bare. This chain reaction is called a trophic cascade.']],
check:[
['What is a producer?','A living thing that makes its own food, like a plant',['An animal that eats plants','An animal that hunts','A fungus that breaks down dead things'],'Producers capture energy from sunlight.'],
['Roughly how much energy passes up to the next level?','About 10%',['About 90%','All of it','About half'],'Most energy is used for living or lost as heat.'],
['What happens to the kelp if sea otters disappear?','Urchins multiply and eat the kelp',['The kelp grows faster','Nothing in the food web changes','The urchins leave the kelp forest'],'Otters keep urchin numbers down, which protects the kelp.'],
['What do decomposers do?','Break down dead things and recycle nutrients',['Make food from sunlight','Hunt herbivores','Carry pollen'],'Without them, nutrients would stay locked in dead material.']]},
{id:'biology-4',title:'Evolution',see:'In Biology, open DNA and genes and step along the helix. A change in that code is a mutation.',steps:[
['Bones in a museum drawer','Picture a tray of fossil bones. Fossils are remains or traces of past life, often locked in rock. They show that plants and animals of earlier times were not the same as those alive today.'],
['Change across generations','Evolution is change in the inherited traits of a population over generations. A population is one kind of living thing in one place. Darwin and Wallace explained a main route of that change: natural selection.'],
['Natural selection','Offspring vary, and some differences are inherited. More young are born than can survive, so there is competition. Individuals with helpful inherited traits are more likely to reproduce, so those traits become commoner.'],
['Where new variation comes from','A mutation is a change in DNA, the genetic material, and the source of new inherited variation. An adaptation is a heritable trait that aids survival, such as thick fur in a cold place.'],
['Shared bones, shared ancestry','Homologous structures share a basic layout inherited from a common ancestor, such as bones in a human arm and a whale flipper. Evolution explains life’s diversity and why living things fit their surroundings.']
],
check:[
['What is evolution?','Change in the inherited traits of a population over generations',['A single animal changing its bones in one lifetime','The growth of one plant from seed to flower','A population staying the same while only fossils change'],'Evolution is inherited change in populations, not a sudden change in one body.'],
['What is natural selection?','Helpful inherited traits becoming commoner because those individuals leave more offspring',['Every individual in a population becoming identical at birth','Helpful traits appearing only in fossils, not in living populations','Inherited traits fading because more young are born than can survive'],'Inherited differences that aid survival and reproduction become more common over generations.'],
['What is a mutation?','A change in DNA',['An adaptation such as thick fur','Natural selection acting on a population','A fossil locked in rock'],'Mutation is the ultimate source of new genetic variation.'],
['What do fossils show?','Living things of the past were not the same as those of today',['That living things never inherit traits','That a population cannot change over generations','That every fossil matches a species alive today'],'The fossil record shows change in form over long stretches of time.']
]},
{id:'biology-5',title:'Plants',see:'In Biology, open Cells, choose Plant cell, and tap Chloroplasts.',steps:[
['A leaf held to the light','Hold a green leaf to the light. Most of a plant’s food is made in leaves. The shoot system is stems, leaves, flowers and fruits. Roots anchor the plant and take in water and minerals.'],
['Photosynthesis','Photosynthesis uses sunlight, carbon dioxide and water to make sugars, and it releases oxygen. It happens in chloroplasts, the green organelles in plant cells. Chlorophyll is the pigment that first captures the light.'],
['Pores and pipes','Stomata are tiny pores, often under a leaf, that let gases move. Xylem carries water and minerals up from the roots. Phloem carries sugars from the leaves to the rest of the plant.'],
['Plant cells look different','Plant cells have a stiff cell wall, chloroplasts and a large central vacuole, which animal cells lack. The vacuole’s pressure helps keep the plant firm. When that pressure drops, leaves wilt.'],
['Food, oxygen and shelter','Photosynthesis stores energy that almost every food chain depends on, and it supplies oxygen many living things need. Plants also hold soil, give shelter, and provide food, fibre and building material.']
],
check:[
['What does photosynthesis need?','Sunlight, carbon dioxide and water',['Sunlight, oxygen and sugar','Carbon dioxide, water and oxygen released as food','Only water drawn up by the xylem'],'Those three inputs are used to make sugars, and oxygen is released.'],
['Where does photosynthesis mainly happen in a plant cell?','In the chloroplasts',['In the vacuole only','In the cell wall only','In the stomata only'],'Chloroplasts hold chlorophyll, the pigment that captures light.'],
['What does xylem carry?','Water and minerals from the roots',['Sugars only, from leaves to roots','Air into and out of the stomata','Sugars made in the chloroplasts'],'Phloem carries sugars; xylem carries water and minerals.'],
['Which parts belong to the shoot system?','Stems, leaves, flowers and fruits',['Only the underground roots','Roots together with the xylem','Only the stomata on a leaf'],'The root system anchors the plant and absorbs water and minerals.']
]},
{id:'biology-6',title:'Bacteria and viruses',see:'In Biology, open Cells, choose Animal cell, and tap Lysosomes, which can break down invading bacteria.',steps:[
['Too small to see','Pond water can look clear and still hold huge numbers of microbes. Bacteria are living cells so small that you need a microscope. They live in soil, water, air, and on plants and animals.'],
['A cell without a nucleus','Bacteria are prokaryotes: their DNA is not kept inside a true nucleus. Most have a cell wall containing peptidoglycan, a mesh-like material. Most bacteria are harmless or helpful. A pathogen causes disease.'],
['Viruses are not cells','A virus is not made of cells. It is DNA or RNA in a protein coat called a capsid. It must enter a host cell and use that cell’s machinery to make more virus particles.'],
['Medicines are not the same','Antibiotics kill bacteria or stop them growing. They do not treat viruses, because a virus is not a bacterial cell. Some viral illnesses have antiviral drugs, and vaccines can train immunity before infection.'],
['Choosing the right medicine','Many bacteria recycle nutrients or live harmlessly on the body, while a few cause disease. Using antibiotics against a virus will not clear the infection and can help resistant bacteria survive.']
],
check:[
['What is a prokaryote?','A cell whose DNA is not kept in a true nucleus',['A virus with DNA or RNA in a capsid','A cell whose DNA is kept in a true nucleus','A pathogen, whether it is a cell or not'],'Bacteria are prokaryotes; their genetic material is not housed in a nucleus.'],
['What is a virus made of?','Genetic material inside a protein coat',['A full cell with a nucleus','A bacterial cell with a peptidoglycan wall','DNA kept loose, with no protein coat'],'Viruses are acellular: they are not made of cells.'],
['Do antibiotics treat viruses?','No, antibiotics target bacteria, not viruses',['Yes, they kill bacteria and viruses alike','Yes, because a virus is a kind of bacterium','No, because antibiotics only treat pathogens that are viruses'],'A virus is not a bacterial cell, so antibacterial drugs do not clear a viral infection.'],
['What is a pathogen?','A microbe that causes disease',['Any bacterium, including helpful ones','Any virus, but never a bacterium','A prokaryote, because it lacks a nucleus'],'Most bacteria are harmless or helpful; pathogens are the ones that cause disease.']
]},
{id:'biology-7',title:'How living things are classified',steps:[
['A dog and a wolf','A pet dog and a wolf can share a naming pattern. Classification sorts living things into groups, so people everywhere can use the same names and see which organisms are related.'],
['A ladder of groups','Taxonomy is the science of classification. Groups run from broad to narrow: domain, kingdom, phylum, class, order, family, genus and species. Species is the most specific ordinary rank.'],
['Two-word names','Binomial nomenclature is the two-word naming system. The genus starts with a capital, and the species word does not. Humans are Homo sapiens. The dog’s scientific name is Canis lupus.'],
['Three domains of life','All life is placed in three domains. Bacteria and Archaea are prokaryotes, cells without a nucleus. Eukarya includes organisms whose cells have a nucleus, such as plants, animals and fungi. Viruses are left out.'],
['Shared names and relationships','Shared names stop confusion when one animal has many local names. Grouping also shows evolutionary relationships, which helps the study of disease, crops and conservation. New evidence can revise a classification.']
],
check:[
['What is taxonomy?','The science of classifying living things',['The two-word naming of genus and species','The sorting of life into three domains only','The study of viruses as a fourth domain'],'Taxonomy builds shared systems for naming and grouping organisms.'],
['What is binomial nomenclature?','A two-word scientific name, genus then species',['A local nickname used in one place','A rank above domain, such as kingdom','A species name written before the genus'],'The genus is capitalised and the species word is not.'],
['Which domain includes plants and animals?','Eukarya',['Bacteria','Archaea','A domain made only of viruses'],'Eukarya contains organisms whose cells have a nucleus.'],
['Why are viruses left out of the three domains?','They are not made of cells',['They belong in Eukarya with plants','They are prokaryotes in the domain Bacteria','They are too closely related to fungi'],'The domains classify cellular life.']
]},
{id:'biology-8',title:'Ecosystems under pressure',see:'In Biology, open the Food web and try removing the sea otters.',steps:[
['A kelp forest thinning out','An underwater kelp forest holds tall brown fronds and fish in the shade. An ecosystem is the living things in a place plus their non-living surroundings. Damage to one part can change the web.'],
['Losing a home','Habitat loss is the greatest threat to biodiversity, the variety of living things. Clearing forest, damming a river or draining a wetland can remove the only place a species can live.'],
['Taking too much','Overharvesting means taking plants or animals faster than they can replace themselves. Fishing, hunting or logging at that pace can crash a population. Other species in the food web then feel the loss.'],
['Newcomers and a changing climate','An exotic species is brought where it did not evolve. Some become invasive and harm native species by competing, hunting or spreading disease. Climate change is predicted to become a major cause of extinctions.'],
['Food, water and stable places','Biodiversity supports food, clean water, medicines and stable ecosystems. Habitat loss, overharvesting, invasive species and climate change are driven largely by human demand. Protecting habitats keeps those supports working.']
],
check:[
['What is the greatest threat to biodiversity?','Habitat loss',['Overharvesting that still leaves the habitat','An exotic species that never becomes invasive','Climate change, which is not yet the greatest threat'],'If a species loses its habitat, it can become extinct.'],
['What is overharvesting?','Taking organisms faster than they can replace themselves',['Clearing the only habitat a species can live in','Bringing an exotic species into a new place','A predicted rise in extinctions from climate change'],'Populations can crash when removal outpaces recovery.'],
['What is an invasive species?','An introduced species that spreads and harms the new ecosystem',['Any native plant in its own habitat','An exotic species that does not spread or cause harm','A species lost when its habitat is cleared'],'Exotic species can compete with, prey on, or bring disease to native species.'],
['What is biodiversity?','The variety of living things',['Only the non-living surroundings of an ecosystem','The number of individuals in one population','A food web with every species removed'],'Biodiversity includes the variety of species and the ecosystems they form.']
]}],
more:[
['Which gas do plants give off in photosynthesis?','Oxygen',['Carbon dioxide','Nitrogen','Methane'],'Plants take in carbon dioxide and give off oxygen.'],
['RNA uses which letter in place of T?','U',['A','G','C'],'U stands for uracil.'],
['What shape is a DNA molecule?','A double helix',['A single straight line','A ring','A cube'],'Like a ladder twisted along its length.'],
['Mushrooms belong to which group of living things?','Fungi',['Plants','Animals','Bacteria'],'Fungi cannot make food from sunlight; they absorb it.'],
['What does a herbivore eat?','Plants',['Other animals','Both plants and animals','Dead material only'],'Cows, rabbits and sea urchins are herbivores.'],
['About how many cells are in a human body?','About 30 trillion',['About 30 thousand','About 30 million','About 30 billion'],'Red blood cells make up most of them.']]},

{id:'chemistry',name:'Chemistry',bay:'Matter & Energy',intro:'Atoms, the elements and how they join and react.',
lessons:[
{id:'chemistry-1',title:'Atoms',see:'In Chemistry, pick any element and tap its nucleus to see its isotopes.',steps:[
['Everything is made of atoms','Everything around you is made of atoms, far too small to see even with an ordinary microscope.'],
['What is inside','An atom has a tiny nucleus made of protons, which carry a positive charge, and neutrons, which carry none. Electrons, with a negative charge, move around the nucleus.'],
['The atomic number','The number of protons is the atomic number, and it decides which element the atom is. Hydrogen has 1 proton, carbon has 6, oxygen has 8.'],
['Shells','Electrons sit in layers called shells. The outer shell decides how an atom reacts and joins with others.'],
['Isotopes','Atoms of the same element can have different numbers of neutrons. These are isotopes. Carbon-12 and carbon-14 are both carbon, but carbon-14 is slightly heavier and slowly decays.']],
check:[
['Which particle has a negative charge?','The electron',['The proton','The neutron','The nucleus'],'Protons are positive and neutrons have no charge.'],
['What decides which element an atom is?','Its number of protons',['Its number of neutrons','Its size','Its temperature'],'That number is the atomic number.'],
['Where are protons found?','In the nucleus',['In the outer shell','Floating between atoms','Only in metals'],'Protons and neutrons together make up the nucleus.'],
['Carbon-12 and carbon-14 are…','Isotopes of carbon',['Two different elements','Two molecules','Two kinds of salt'],'Same number of protons, different number of neutrons.']]},
{id:'chemistry-2',title:'The periodic table',see:'In Chemistry, open the element index and compare elements in the same column.',steps:[
['118 elements','There are 118 known elements. The periodic table lines them up in order of atomic number.'],
['Rows and columns','Rows are called periods. Columns are called groups. Elements in the same group behave alike because they have the same number of electrons in their outer shell.'],
['Metals and non-metals','Most elements are metals, found on the left and in the middle. They are shiny and conduct electricity. Non-metals such as oxygen and sulfur are on the right.'],
['Two famous groups','Group 1, the alkali metals (lithium, sodium, potassium), are soft and react strongly with water. Group 18, the noble gases (helium, neon, argon), hardly react at all because their outer shell is full.'],
['Symbols','Each element has a one- or two-letter symbol. Some come from Latin: Na for sodium (natrium), Fe for iron (ferrum) and Au for gold (aurum).']],
check:[
['How many elements are known?','118',['92','100','150'],'The last four were named in 2016.'],
['Columns of the periodic table are called…','Groups',['Periods','Shells','Families of isotopes'],'Rows are periods; columns are groups.'],
['Why do noble gases hardly react?','Their outer shell is full',['They are metals','They are very heavy','They have no electrons'],'With a full outer shell, they have no need to gain, lose or share electrons.'],
['What is the symbol for iron?','Fe',['Ir','In','I'],'From the Latin word ferrum.']]},
{id:'chemistry-3',title:'Bonds and reactions',see:'In Chemistry, open the Bonding panel and turn a compound.',steps:[
['Atoms join up','Atoms join to make molecules and compounds. Water, H₂O, is two hydrogen atoms joined to one oxygen atom.'],
['Sharing or giving','In a covalent bond, atoms share electrons, as in water and carbon dioxide. In an ionic bond, one atom gives electrons to another, and the charged atoms (ions) attract. Table salt, sodium chloride, is held together this way.'],
['Solid, liquid, gas','Heating gives particles more energy. They move faster and spread out, so a solid melts into a liquid and a liquid boils into a gas.'],
['Reactions rearrange atoms','In a chemical reaction, atoms swap partners to make new substances. No atoms are made or destroyed, so the total mass stays the same.'],
['Colours that identify elements','When an element is heated, it glows with its own pattern of colours, called a spectrum. Scientists read these lines to find out what things are made of, even distant stars.']],
check:[
['In a covalent bond, atoms…','Share electrons',['Give away protons','Give electrons from one atom to the other','Share neutrons from the nucleus'],'Sharing electrons holds the atoms together.'],
['What holds table salt together?','Ionic bonds',['Covalent bonds','Metallic bonds','Hydrogen bonds between water molecules'],'Sodium gives an electron to chlorine, and the two ions attract.'],
['In a chemical reaction, the total mass…','Stays the same',['Always goes up','Always goes down','Disappears'],'Atoms are rearranged, not created or destroyed.'],
['How do we know what stars are made of?','From the coloured lines in their light',['From the star’s brightness alone','From the star’s distance from Earth','From the star’s age alone'],'Each element leaves its own pattern of lines in starlight.']]},
{id:'chemistry-4',title:'Solids, liquids and gases',see:'In Chemistry, open the Periodic table, pick Iron, open Matter, and move Temperature.',steps:[
['Ice, water and steam','Ice, liquid water and steam are states of matter. A state is the form a substance takes, such as solid, liquid or gas. The substance can stay the same while the state changes.'],
['How the particles sit','In a solid, particles sit close and vibrate in place, so the solid keeps its shape. In a liquid, particles stay close but slide past one another. Gas particles are far apart and move freely.'],
['Melting, boiling and back','Heating gives particles energy to overcome attractions. At the melting point a solid becomes a liquid. At the boiling point a liquid becomes a gas. Cooling can reverse this: a gas condenses, a liquid freezes.'],
['Shape and volume','A solid keeps a definite shape and volume. A liquid keeps its volume but takes the container’s shape. A gas fills the shape and volume of its container, because its particles are held loosely.'],
['Weather, cooking and engines','Changes of state happen in weather, cooking and engines. Melting ice and boiling water are one substance changing form. The state shows how a material fills a space, and what heating can do.']
],
check:[
['What is a state of matter?','The form a substance takes, such as solid, liquid or gas',['The melting point of a solid only','The boiling point of a liquid only','A particle vibrating in one fixed place'],'A state describes whether matter is solid, liquid or gas under the conditions around it.'],
['How do particles behave in a solid?','They sit close and vibrate in place',['They stay close but slide past one another','They sit far apart and move freely','They leave the solid whenever it is heated a little'],'Solid particles are packed and mostly stay in place, so the solid keeps its shape.'],
['What happens at the boiling point?','A liquid becomes a gas',['A solid becomes a liquid','A gas condenses into a liquid','A liquid freezes into a solid'],'Boiling is the change from liquid to gas.'],
['How does a gas fill its container?','It spreads to fill both the shape and the volume',['It keeps a fixed shape and a fixed volume','It keeps its volume but takes the container’s shape','It keeps its shape but spreads to fill the volume'],'Gas particles are far apart and move freely, so the gas takes the container.']
]},
{id:'chemistry-5',title:'Acids and bases',see:'In Chemistry, open the Bonding panel and turn Hydrogen chloride.',steps:[
['A lemon and baking soda','Lemon juice is an acid, and baking soda is a base. An acid can donate a hydrogen ion, a hydrogen atom that has lost its electron. A base can accept that hydrogen ion.'],
['Sour taste and colour changes','Many acids taste sour, including lemon juice and vinegar. Acids and bases can change the colour of certain dyes. Such a dye is an indicator, used to show whether a solution is acidic or basic.'],
['The pH scale','The pH scale shows how acidic or basic a watery solution is. Pure water is neutral, with a pH of 7. Below that value a solution is acidic, and above it the solution is basic.'],
['When an acid meets a base','An acid and a base can cancel each other’s effects. That reaction is neutralisation, and it often makes a salt and water. Antacids are bases that neutralise excess acid in the stomach.'],
['Labels, food and the stomach','Acids and bases turn up in food, cleaning and the body. Knowing which is which helps you read a label and see why baking soda can cancel the effect of an acid.']
],
check:[
['What can an acid donate?','A hydrogen ion',['A hydrogen atom that still has its electron','A base, which then accepts the ion','A salt made during neutralisation'],'An acid can donate a hydrogen ion, which is a hydrogen atom that has lost its electron.'],
['What does a pH of 7 mean for pure water?','The water is neutral',['The water is acidic, below 7','The water is basic, above 7','The water is an indicator'],'Pure water is neutral, with a pH of 7.'],
['What is neutralisation?','A reaction in which an acid and a base cancel each other’s effects',['A dye changing colour in an acid','An acid donating a hydrogen ion with no base present','Pure water staying at pH 7'],'Neutralisation often makes a salt and water.'],
['What is an indicator?','A substance whose colour shows whether a solution is acidic or basic',['A base that neutralises stomach acid','A salt made when an acid meets a base','A sour taste shared by many acids'],'Indicators are dyes that change colour with acids and bases.']
]},
{id:'chemistry-6',title:'Metals',see:'In Chemistry, open the Periodic table and pick Iron or Copper.',steps:[
['A coin and a nail','Copper and iron are familiar metals. Metals are usually shiny and conduct heat and electricity well. Most metals are solid at room temperature, though mercury is a liquid.'],
['Bend, hammer and draw','Many metals are malleable: they can be hammered into a new shape without shattering. Many are ductile: they can be drawn into wires. Those traits suit pots, sheets and cables.'],
['Why metals conduct','In a metal, some outer electrons can move through the solid. This is a sea of electrons, a shared pool not tied to one atom. Moving electrons carry electric current and help carry heat.'],
['When iron rusts','Iron rusts when exposed to oxygen and water. Rust is a new substance, so rusting is a chemical change. Rust flakes away and exposes fresh iron. Paint can keep oxygen and water off the metal.'],
['Alloys in tools and wires','An alloy is a solid mixture of a metal with other elements. Brass is copper mixed with zinc. Steel is mostly iron, with a little carbon. Protecting metals from rust helps tools and wires last.']
],
check:[
['What does malleable mean?','Able to be hammered into a new shape without shattering',['Able to be drawn out into wires','Able to conduct heat and electricity','Always liquid at room temperature'],'Malleable metals can be pressed into shape, which is why they suit pots and sheets.'],
['Why can metals conduct electricity?','Some outer electrons can move through the solid',['Every electron stays tied to one metal atom','Only rust on the surface carries the current','The metal must melt before electrons can move'],'Moving electrons carry electric current through the metal.'],
['What does iron need in order to rust?','Oxygen and water',['Oxygen, but no water','Water, but no oxygen','Paint, which starts the chemical change'],'Rust forms when iron is exposed to oxygen and water.'],
['What is an alloy?','A solid mixture of a metal with other elements',['A pure metal such as copper or iron','Rust, formed when iron meets oxygen and water','A sea of electrons inside any metal'],'Brass and steel are alloys.']
]},
{id:'chemistry-7',title:'Carbon',see:'In Chemistry, open the Periodic table and pick Carbon. In Bonding, Methane shows carbon joined to hydrogen.',steps:[
['A pencil mark','The grey mark a pencil leaves comes from graphite, a soft form of carbon. Carbon is a non-metal. Pure carbon also occurs as diamond, which is hard. Different forms of one element are allotropes.'],
['Carbon can form many bonds','A carbon atom can form four strong bonds with other atoms, so it can build chains and rings. In methane, carbon is joined to hydrogen. That habit helps carbon make many compounds.'],
['Diamond and graphite','In diamond, each carbon is joined to neighbours in a tight network, so diamond is very hard. In graphite, carbon atoms form layers that can slide, so graphite is soft. Graphite also conducts electricity.'],
['Carbon in living things','Living things on Earth are built mostly from carbon compounds. Carbon’s many bonding patterns make the variety of molecules in cells possible. Hydrocarbons contain only carbon and hydrogen, and many are fuels.'],
['Soft graphite and hard diamond','Carbon appears as pencil graphite, hard diamond, fuels and the molecules of life. Its bonds explain why one element can mark paper or be a gem, and why living chemistry depends on it.']
],
check:[
['What is graphite?','A soft form of carbon',['A hard form of carbon','A hydrocarbon used as a fuel','A carbon compound found only in living cells'],'Graphite is the soft form of carbon used in pencils.'],
['How many strong bonds can a carbon atom form?','Four',['Two, as in a simple chain only','Three, because graphite forms layers','One, because carbon is a non-metal'],'Carbon can form four strong bonds, which lets it build chains and rings.'],
['Why is diamond very hard?','Its carbon atoms are joined in a tight network',['Its carbon layers can slide over one another','It is graphite that has been pressed flat','It conducts electricity, unlike graphite'],'The network of strong bonds holds diamond rigidly.'],
['What are hydrocarbons?','Compounds made only of carbon and hydrogen',['Allotropes such as diamond and graphite','Carbon joined to any atom, including oxygen','Pure carbon with no other element'],'Many hydrocarbons are used as fuels.']
]},
{id:'chemistry-8',title:'Chemistry in the kitchen',see:'In Chemistry, open the Bonding panel and turn Carbon dioxide, then Water.',steps:[
['Picture a pot and rising dough','Picture a pot coming to the boil, and bread dough rising. A kitchen is full of changes in matter. A physical change alters form but not the substance. A chemical change makes new substances.'],
['Dissolving and melting','Stirring sugar into warm coffee is a physical change. The sugar is still sugar, only spread through the drink. Melting ice is also physical: the water can freeze again, because nothing new has formed.'],
['Cooking makes new substances','Cooking food causes chemical changes. Browning meat makes new substances, so the cooked food is not the starting material. Burning a match is also chemical: the match and oxygen become new substances.'],
['Bubbles that lift the dough','Baking soda is a base. With an acid such as lemon juice in a batter, carbon dioxide forms and the batter rises. Yeast can lift dough too: it feeds on carbohydrates and releases carbon dioxide.'],
['Knowing which change you are seeing','Boiling, dissolving, rising dough and browning meat are kitchen changes you can watch. Telling a physical change from a chemical one helps you see why dough rises and why cooked food is different.']
],
check:[
['What is a physical change?','A change of form that does not make a new substance',['A change that makes one or more new substances','A change that browns meat as it cooks','A change that burns a match in oxygen'],'Melting ice and dissolving sugar change form, not the substance.'],
['Is stirring sugar into coffee a chemical change?','No, it is a physical change',['Yes, because the sugar is no longer solid','Yes, because coffee and sugar form a new substance','Yes, because warming the coffee cooks the sugar'],'The sugar is still sugar, only spread through the drink.'],
['What gas forms when baking soda meets an acid in a batter?','Carbon dioxide',['Oxygen, released as the batter warms','Steam from the water in the batter','Hydrogen from the acid alone'],'The carbon dioxide bubbles make the batter rise.'],
['What does yeast release that lifts bread dough?','Carbon dioxide',['Oxygen taken from the carbohydrates','Steam, because yeast heats the dough','Baking soda left in the flour'],'Yeast feeds on carbohydrates and releases carbon dioxide bubbles.']
]}],
more:[
['What is the symbol for gold?','Au',['Ag','Go','Gd'],'From the Latin aurum. Ag is silver.'],
['What is the atomic number of oxygen?','8',['6','16','1'],'Oxygen atoms have 8 protons.'],
['Which of these is a noble gas?','Neon',['Sodium','Chlorine','Iron'],'Neon glows red-orange in signs.'],
['What is H₂O?','Water',['Hydrogen peroxide','Salt','Oxygen gas'],'Two hydrogen atoms and one oxygen atom.'],
['Which gas makes up most of Earth\'s air?','Nitrogen',['Oxygen','Carbon dioxide','Argon'],'Air is about 78% nitrogen and 21% oxygen.'],
['Which is the lightest element?','Hydrogen',['Helium','Carbon','Lithium'],'It has just one proton and is the most common element in the universe.']]},

{id:'physics',name:'Physics',bay:'Matter & Energy',intro:'Forces, waves and energy: the rules that move everything.',
lessons:[
{id:'physics-1',title:'Forces and motion',see:'In Physics, open the Orbital lab and launch a moon at different speeds.',steps:[
['Pushes and pulls','A force is a push or a pull. Forces can start something moving, stop it, speed it up, slow it down or turn it.'],
['Newton\'s first law','An object keeps doing what it is doing, staying still or moving in a straight line at a steady speed, unless a force acts on it.'],
['Newton\'s second law','Force equals mass times acceleration (F = m × a). A heavier object needs a bigger force to speed up by the same amount.'],
['Newton\'s third law','Every action has an equal and opposite reaction. A rocket pushes hot gas backwards, and the gas pushes the rocket forwards.'],
['Gravity and orbits','Gravity pulls every mass towards every other mass. An orbit is a kind of endless fall: the Moon is always falling towards Earth, but it moves sideways so fast that it keeps missing.']],
check:[
['A force is…','A push or a pull',['A kind of energy','A speed','A weight in kilograms'],'Forces are measured in newtons.'],
['F = m × a is Newton\'s…','Second law',['First law','Third law','Law of gravity'],'Force equals mass times acceleration.'],
['Why does a rocket move forwards?','It pushes gas backwards and the gas pushes it forwards',['Air in front pulls the rocket','Gravity pushes the rocket upward','The rocket’s fuel is lighter than the surrounding air'],'This is Newton\'s third law, and it works in empty space too.'],
['What keeps the Moon in orbit?','Earth\'s gravity together with the Moon\'s sideways speed',['Magnetism between the Moon and Earth','Air pressure in the space around the Moon','The Moon\'s own sideways speed, with no pull from Earth'],'Without the sideways speed it would fall straight in; without gravity it would fly off.']]},
{id:'physics-2',title:'Waves, sound and light',see:'In Physics, open the Wave tank and drag the two sources apart.',steps:[
['Waves carry energy','A wave carries energy from place to place without carrying the material along with it. A ripple crosses a pond, but the water mostly bobs up and down.'],
['Wavelength and frequency','Wavelength is the distance from one crest to the next. Frequency is how many waves pass each second, measured in hertz (Hz).'],
['Sound','Sound is a vibration that travels through air, water or solids, at about 343 metres per second in air. It cannot cross empty space. A higher frequency sounds like a higher pitch.'],
['Light','Light is an electromagnetic wave. It can cross empty space at about 300,000 km per second. Visible light is a small part of a spectrum that also includes radio waves, microwaves, infrared, ultraviolet, X-rays and gamma rays.'],
['Interference','When two waves meet, crest on crest makes a bigger wave and crest on trough cancels out. Noise-cancelling headphones use this.']],
check:[
['Frequency is measured in…','Hertz',['Metres','Newtons','Joules'],'One hertz means one wave each second.'],
['Can sound travel through empty space?','No, it needs something to travel through',['Yes, faster than in air','Yes, but more slowly than in air','Only when a light source is shining'],'Space is silent because there is nothing to vibrate.'],
['A higher-frequency sound has…','A higher pitch',['A lower pitch','The same pitch but louder','No pitch'],'A whistle has a high frequency; a drum a low one.'],
['About how fast does light travel?','300,000 km per second',['343 metres per second','300 km per hour','3,000 km per second'],'343 metres per second is the speed of sound in air.']]},
{id:'physics-3',title:'Energy, heat and electricity',see:'In Physics, open the Gas piston and the Induction bench.',steps:[
['Energy changes form','Energy is measured in joules. It changes form, from movement to heat, light, chemical or electrical energy, but it is never created or destroyed.'],
['Heat flows','Heat always flows from something hotter to something colder, until both are the same temperature.'],
['Gas pressure','Heat a gas in a closed container and its particles move faster and hit the walls harder, so the pressure rises. Squeeze the gas into a smaller space and the pressure rises too.'],
['Electric current','An electric current is a flow of charge, usually electrons, around a circuit. Voltage is the push that drives it; resistance slows it down.'],
['Magnets make electricity','Electricity and magnetism are linked. Moving a magnet near a coil of wire makes a current flow. This is induction, and power stations use it to generate electricity.']],
check:[
['Energy is measured in…','Joules',['Watts','Volts','Newtons'],'A watt is one joule every second.'],
['Heat a sealed gas. What happens to its pressure?','It rises',['It falls','It stays the same','It rises only if the container also grows larger'],'Faster particles hit the walls harder and more often.'],
['What pushes a current around a circuit?','Voltage',['Resistance','Plastic insulation','Friction'],'Voltage is the push; resistance holds the current back.'],
['Moving a magnet near a coil of wire…','Makes an electric current',['Cools the wire','Turns the wire into a magnet forever','Does nothing'],'This is electromagnetic induction.']]},
{id:'physics-4',title:'Gravity',see:'In Physics, open the Orbital lab and launch a moon. Gravity keeps the moon on its path.',steps:[
['A ball that falls','A ball slips from your hand and drops. Gravity is the pull between masses. Earth pulls the ball down, and the ball pulls Earth, though Earth’s answering motion is too small to notice.'],
['Heavy and light fall together','If air resistance is negligible, heavy and light objects share the same acceleration. Near Earth it is about 9.8 metres per second squared. Air can slow a light object such as a feather.'],
['Mass and weight','Mass is the amount of matter in an object. Weight is the gravitational force on that mass. On Earth, weight equals mass times gravitational acceleration. The same object weighs less on the Moon.'],
['Stronger close up','Gravity grows weaker as two masses move farther apart. The pull grows stronger when either mass is larger. Earth holds us down, and the same kind of attraction keeps the Moon moving around Earth.'],
['Feet, air and the Moon’s path','Gravity keeps feet on the ground, holds air around Earth, and keeps the Moon and planets on their paths. Without it, dropped objects would not fall and worlds would not stay bound to their stars.']
],
check:[
['What is gravity?','The pull between masses',['The weight of an object on Earth only','The acceleration of a falling feather','A push that grows stronger with distance'],'Earth pulls a dropped ball down, and the ball pulls Earth as well.'],
['If air resistance is negligible, how do heavy and light objects fall?','With the same acceleration',['The heavy one falls with greater acceleration','The light one falls with greater acceleration','Both fall, but only the heavy one has weight'],'Near Earth that shared acceleration is about 9.8 metres per second squared.'],
['What is weight?','The gravitational force on a mass',['The amount of matter in an object','The mass of an object on the Moon','The distance between two masses'],'Mass stays the same, but weight is smaller where gravity is weaker, as on the Moon.'],
['What happens to gravity as two masses move farther apart?','It grows weaker',['It grows stronger','It stays the same unless a mass changes','It becomes weight instead of mass'],'The pull is stronger when the masses are closer or larger.']
]},
{id:'physics-5',title:'Magnets',see:'In Physics, open the Induction bench. The magnet is marked N and S.',steps:[
['A magnet on a fridge','A magnet can hold a note on a fridge. Every magnet has two poles, north and south. Poles are where magnetic force is strongest, and both poles can attract a piece of iron.'],
['Attract and repel','Like poles repel: north pushes north, and south pushes south. Unlike poles attract. Both poles of a magnet attract unmagnetised iron, which is why a magnet can pick up a nail.'],
['Poles come in pairs','You cannot break off a lone north pole. Cut a magnet, and each piece still has both poles. A compass needle is a small magnet that points toward Earth’s geographic north.'],
['The field around a magnet','A magnetic field is where a magnet can exert a force without touching. Field lines leave the north pole and enter the south pole. A compass needle lines up with those lines.'],
['Fridge notes and compass needles','Magnets hold notes, turn compass needles, and can make a current when moved near a coil. Poles and fields explain why two magnets snap together or push apart, and why a compass shows direction.']
],
check:[
['How many poles does every magnet have?','Two, north and south',['One north pole, with no south pole','Two north poles, with no south pole','A north pole only after the magnet is cut'],'The poles are where the magnetic force is strongest.'],
['What do two north poles do when brought together?','They repel',['They attract','They attract only if both magnets touch iron','They line up like a compass needle'],'Like poles repel, and unlike poles attract.'],
['What happens if you cut a magnet in two?','Each piece still has a north pole and a south pole',['One piece keeps the north pole only','One piece keeps the south pole only','Each piece keeps the pole that was nearest the cut'],'A single magnetic pole cannot be isolated.'],
['What is a magnetic field?','A region where a magnet can exert a force without touching',['The iron a magnet can pick up','The north pole alone','The path of a compass only when it touches the magnet'],'Field lines leave the north pole and enter the south pole.']
]},
{id:'physics-6',title:'Floating and sinking',see:'In Physics, open the Wave tank. The water there is a fluid, and floating depends on the upward push of a fluid.',steps:[
['Wood floats, brass sinks','Wood can float in water while brass sinks. Floating depends on density, and on the upward push of the fluid, not only on how heavy an object feels in your hand.'],
['What density means','Density is mass divided by volume. An object can match another’s mass yet be larger, giving a lower density. Wood can float while brass of the same mass sinks, because wood takes more space.'],
['The upward push','Any object in a fluid feels a buoyant force, an upward force from the fluid. Pressure is higher deeper down, so the upward push on the bottom exceeds the downward push on top.'],
['Archimedes’ principle','The buoyant force equals the weight of the fluid displaced. If that force is less than the object’s weight, the object sinks. If the forces balance, it can float. A clay boat can float.'],
['Ships, swimmers and a clay boat','Ships, submarines and swimmers depend on buoyancy, the upward support a fluid gives. Average density decides whether an object floats. Changing shape, as with a clay boat, changes how much fluid is displaced.']
],
check:[
['What is density?','Mass divided by volume',['Volume divided by mass','Mass times volume','The weight of the fluid displaced'],'A larger object with the same mass has a lower density.'],
['What is a buoyant force?','The upward force a fluid exerts on an object',['The weight of the object in air','The downward push of the fluid on the top only','The density of the object, not of the fluid'],'Pressure is higher deeper down, so the net push from the fluid is upward.'],
['What does Archimedes’ principle say?','The buoyant force equals the weight of the fluid displaced',['The buoyant force equals the object’s mass','The buoyant force equals the object’s density','A sinking object displaces no fluid'],'If that upward force is less than the object’s weight, the object sinks.'],
['Why can a clay boat float when a clay lump sinks?','The boat displaces more water, so the buoyant force is greater',['The boat has less mass than the lump','The lump displaces more water than the boat','Clay floats only when it is packed into a lump'],'The mass can stay the same while the shape changes how much fluid is displaced.']
]},
{id:'physics-7',title:'Pressure',see:'In Physics, open the Gas piston and drag the brass piston to squeeze the neon. Watch the pressure.',steps:[
['A drawing pin','A drawing pin’s push is sharper on the point than on a flat finger. Pressure is force divided by the area it acts on. A smaller area means higher pressure for the same force.'],
['Measuring pressure','The SI unit of pressure is the pascal: one newton spread over one square metre. The force acts perpendicular to the surface, while pressure is that force divided by area.'],
['Deeper water, higher pressure','In a still liquid, pressure increases with depth because of the weight of fluid above. Swimmers feel this in their ears. That pressure depends on the liquid’s density, the depth and the pull of gravity.'],
['Squeezing a gas','Gas particles hit the container walls and create pressure. Squeeze the same gas into a smaller volume and the pressure rises, because particles strike the walls more often. Heating the gas can raise pressure too.'],
['Points, ears and squeezed gas','Pressure explains why a sharp point pierces, why ears feel depth underwater, and why a squeezed gas pushes harder on its container. Tyres, dams and weather depend on how force is spread.']
],
check:[
['What is pressure?','Force divided by the area it acts on',['Force times the area it acts on','Area divided by the force','Force alone, with no regard to area'],'The same force on a smaller area gives a higher pressure.'],
['What is the SI unit of pressure?','The pascal',['The newton','The square metre','The newton per square centimetre only'],'A pascal is one newton spread over one square metre.'],
['What happens to pressure as you go deeper in a still liquid?','It increases',['It decreases, because there is less liquid below','It stays the same at every depth','It depends only on the area of the swimmer'],'The weight of the fluid above grows with depth.'],
['What happens to the pressure if the same gas is squeezed into a smaller volume?','It rises',['It falls, because the particles have less room to hit','It stays the same if the gas is not heated','It falls to the pressure of the liquid around it'],'The particles strike the walls more often.']
]},
{id:'physics-8',title:'A first look at relativity',see:'In Physics, open the Optics rail. Light on that bench is the same light whose speed stays the same for every inertial observer.',steps:[
['Picture a flash of light','Picture a flash of light crossing a dark room. Special relativity is Einstein’s theory of motion, published in 1905. It starts from two postulates, statements taken as the foundation of the theory.'],
['No special state of rest','The first postulate says the laws of physics are the same in every inertial frame, a viewpoint that is not accelerating. No such frame is absolutely at rest. Only relative motion can be measured.'],
['Light keeps one speed','Light in a vacuum travels at the same speed for every inertial observer, whatever the source does. That speed is about 300,000 kilometres each second. An object with mass cannot reach it.'],
['Time is not the same for everyone','Because light’s speed stays the same, clocks moving relative to each other need not agree. Time dilation is a lengthened time interval measured from a frame that moves relative to the events.'],
['Space, time and a speed limit','Special relativity changed ideas of space and time that had seemed obvious. Light’s speed is a limit for objects with mass, so very fast motion cannot be treated by simply adding everyday speeds.']
],
check:[
['What does the first postulate of special relativity say?','The laws of physics are the same in every inertial frame',['One inertial frame is absolutely at rest','The laws of physics change in every moving frame','Only relative motion of light can be measured'],'An inertial frame is a viewpoint that is not accelerating.'],
['What does the second postulate say about light in a vacuum?','It travels at the same speed for every inertial observer',['Its speed depends on the motion of the source','Its speed depends on the motion of the observer','It travels slower than any object with mass'],'That speed is about 300,000 kilometres each second.'],
['Can an object with mass reach the speed of light?','No',['Yes, if it moves in an inertial frame','Yes, if the light comes from a moving source','Yes, because clocks can disagree'],'Special relativity treats the speed of light as a limit for objects with mass.'],
['What is time dilation?','The lengthening of a time interval measured from a moving frame',['A clock that runs slow for the person beside it','A change in the speed of light between two frames','The first postulate applied only to clocks at rest'],'Clocks moving relative to each other need not agree on the time between events.']
]}],
more:[
['What is the unit of force?','The newton',['The joule','The watt','The hertz'],'Named after Isaac Newton.'],
['Which travels faster, light or sound?','Light',['Sound','They are the same','It depends on the weather'],'That is why you see lightning before you hear thunder.'],
['Which of these has the longest wavelength?','Radio waves',['X-rays','Gamma rays','Ultraviolet'],'Radio waves can be metres or even kilometres long.'],
['Who described the three laws of motion?','Isaac Newton',['Albert Einstein','Galileo Galilei','Marie Curie'],'He published them in 1687.'],
['About how fast does sound travel in air?','343 metres per second',['3 metres per second','300,000 km per second','34 km per second'],'Roughly 1 km every 3 seconds.'],
['What kind of wave is light?','Electromagnetic',['A sound wave','A water wave','An earthquake wave'],'Electromagnetic waves can cross empty space.']]},

{id:'geography',name:'Geography',bay:'Earth & Space',intro:'Finding your way around the globe: places, oceans and countries.',
lessons:[
{id:'geography-1',title:'Reading the globe',see:'In Geography, drag the globe and pinch to zoom in on a place.',steps:[
['Latitude','Lines of latitude run east to west. They measure how far north or south you are from the Equator, which is 0°, up to 90° at each pole.'],
['Longitude','Lines of longitude run from pole to pole. They measure how far east or west you are from the Prime Meridian, 0°, which passes through Greenwich in London.'],
['An address for anywhere','Two numbers, latitude and longitude, give the position of any place on Earth.'],
['A spinning planet','Earth spins once a day from west to east, which is why the Sun rises in the east. It turns 360° in 24 hours, so about 15° each hour. That is why time zones are roughly 15° wide.'],
['Why we have seasons','Earth\'s axis is tilted about 23.4°. When your half of the world leans towards the Sun, you have summer. The tilt, not the distance from the Sun, causes the seasons.']],
check:[
['What is the latitude of the Equator?','0°',['90°','180°','45°'],'Latitude counts up to 90° at the North and South Poles.'],
['The Prime Meridian passes through…','Greenwich, London',['Paris','New York','Cairo'],'It was agreed internationally in 1884.'],
['What causes the seasons?','The tilt of Earth\'s axis',['Earth\'s distance from the Sun','The Moon','Ocean currents'],'Earth is actually closest to the Sun in early January.'],
['How many degrees does Earth turn each hour?','15°',['1°','24°','90°'],'360° divided by 24 hours.']]},
{id:'geography-2',title:'Continents and oceans',see:'In Geography, turn the globe and find each continent.',steps:[
['A blue planet','About 71% of Earth\'s surface is ocean.'],
['Seven continents','The usual count is seven continents: Asia, Africa, North America, South America, Antarctica, Europe and Australia (often grouped as Oceania).'],
['Biggest and smallest','Asia is the largest continent by area and by population. Australia is the smallest.'],
['Five oceans','The Pacific is the largest and deepest ocean. Then come the Atlantic, the Indian, the Southern and the Arctic, which is the smallest.'],
['Highest and deepest','Mount Everest is the highest mountain above sea level, at 8,849 m. The deepest point in the ocean, Challenger Deep in the Mariana Trench, is nearly 11,000 m down.']],
check:[
['About how much of Earth\'s surface is ocean?','About 71%',['About 30%','About half','About 90%'],'Nearly three-quarters.'],
['Which is the largest ocean?','The Pacific',['The Atlantic','The Indian','The Arctic'],'It covers about a third of Earth\'s surface.'],
['Which is the largest continent?','Asia',['Africa','North America','Antarctica'],'Asia also has the most people.'],
['Which is the highest mountain above sea level?','Mount Everest',['K2','Kilimanjaro','Mont Blanc'],'It sits on the border of Nepal and China.']]},
{id:'geography-3',title:'Countries, capitals and flags',see:'In Geography, try the flag quiz.',steps:[
['About 195 countries','A common count is 195 countries: the 193 members of the United Nations plus two observer states, the Holy See (Vatican City) and Palestine.'],
['Largest and smallest','Russia is the largest country by area. Vatican City is the smallest.'],
['Most people','India and China each have more than 1.4 billion people. India passed China as the most populous country in 2023.'],
['Capitals can surprise you','The capital is not always the biggest city. Australia\'s capital is Canberra, not Sydney. Canada\'s is Ottawa, not Toronto. Brazil\'s is Brasília.'],
['Flags tell stories','Flags use colours and symbols: Canada\'s maple leaf, Japan\'s red disc for the Sun. Nepal has the only national flag that is not a rectangle.']],
check:[
['Which is the largest country by area?','Russia',['Canada','China','The United States'],'It spans eleven time zones.'],
['What is the capital of Australia?','Canberra',['Sydney','Melbourne','Perth'],'Canberra was built as a compromise between Sydney and Melbourne.'],
['Which country has had the most people since 2023?','India',['China','The United States','Indonesia'],'Both India and China have over 1.4 billion people.'],
['Which national flag is not a rectangle?','Nepal\'s',['Japan\'s','France\'s','Canada\'s'],'Nepal\'s flag is two stacked pennants.']]},
{id:'geography-4',title:'Rivers',steps:[
['A creek joining a stream','A small creek runs downhill until it meets a wider stream. A river is water flowing on the land, pulled by gravity from higher ground toward lower ground. Streams and creeks are flowing water too.'],
['Where a river begins and ends','Headwaters are a stream’s source and upper part. A tributary is a smaller stream that flows into a larger one. The mouth is where a stream reaches a larger stream, a lake or the sea.'],
['The land that feeds a river','A watershed, or drainage basin, is the land whose rain and melting snow can flow toward one river. Ridges of higher land separate watersheds, so water on each side runs toward a different river.'],
['Floods and new land','A flood plain is flat land beside a river, covered when the river is high. At the mouth, a river may drop sediment and build a delta. Some rivers dry up before the sea.'],
['Water, valleys and settlements','Rivers carry fresh water, shape valleys and support plants, animals and people. Cities often grew beside them because a river offered water and a place to settle.']
],
check:[
['What pulls river water downhill?','Gravity',['The push of the mouth','The pull of a nearby lake only','The ridge between two watersheds'],'Water flows from higher ground toward lower ground because of gravity.'],
['What is a tributary?','A smaller stream that flows into a larger river, stream or lake',['The place where a river meets the sea','The source and upper part of a stream','Flat land flooded when a river is high'],'Tributaries join and help a river grow larger.'],
['What is a watershed?','The land whose water can flow toward a particular river',['Only the river channel itself','The mouth of a river','A delta built from dropped sediment'],'A watershed is also called a drainage basin.'],
['What is a flood plain?','Flat land beside a river that water covers when the river is high',['The source of a river','A ridge that separates two watersheds','The mouth of every river'],'Flood plains border the channel and flood at times of high water.']
]},
{id:'geography-5',title:'Mountains',see:'In Geography, open Terrain index and choose Mount Everest.',steps:[
['A high ridge on the land','A steep ridge rises above nearby valleys. A mountain is land that stands well above the country around it. Mountains form in more than one way, and weather keeps wearing them down.'],
['Mountains from colliding plates','Some mountains form where tectonic plates collide and the crust is pushed upward. The Himalayas rose this way after India collided with Asia. They include the highest peaks on land.'],
['Mountains built by volcanoes','A volcanic mountain grows as lava, ash and other erupted material pile up around a vent. Chains of volcanic mountains can form where one plate sinks beneath another.'],
['Wearing down and lifting up','Mountains stay high while uplift is faster than erosion, the wearing away and carrying off of rock. Rain, rivers, ice and wind move broken rock downhill. Glaciers can enlarge valleys.'],
['Rivers, climate and the country around','Mountains steer rivers and separate watersheds, the lands that drain toward different streams. High ground also shapes local climate, including the rocks and rivers of the surrounding country.']
],
check:[
['How did the Himalayas form?','Continents collided and the crust was pushed upward',['Lava and ash piled up around volcanic vents','One plate sank and built a chain of volcanoes','Erosion carved the peaks from a flat plain'],'India collided with Asia, and the crust was thrust upward into the Himalayas.'],
['How does a volcanic mountain grow?','Lava, ash and other erupted material pile up',['Continents collide and fold the crust','Glaciers pile ice into a cone','Rivers drop sediment into a delta'],'A volcano is built by the material it erupts.'],
['What is erosion?','The wearing away of rock and the carrying away of the pieces',['The upward push of colliding plates','The piling up of lava around a vent','The sinking of one plate beneath another'],'Rain, rivers, ice and wind wear mountains down.'],
['When do mountains stay high?','While uplift proceeds faster than erosion',['While erosion proceeds faster than uplift','Only while plates have stopped moving','Only while rivers have stopped flowing'],'If erosion outpaces uplift, mountains are worn down.']
]},
{id:'geography-6',title:'Climate zones',steps:[
['Darwin and Hobart feel different','Darwin sits in the tropical north and Hobart in the cooler south. Climate is the usual pattern of temperature and rainfall, not the weather on one day. Climate zones share a similar pattern.'],
['Warmth near the Equator','Distance from the Equator strongly affects climate. Near the Equator, sunlight arrives more directly, so the tropical zone is warm. Cairns and Darwin are warm and humid for much of the year.'],
['Dry air farther out','The subtropical zone lies farther from the Equator. Air that rose in the tropics sinks there as drier air, so the zone is relatively dry. Most of the world’s deserts sit in this belt.'],
['Seasons in the temperate south','In the temperate zone, sunlight arrives at a lower angle, so the land is cooler than in the tropics. Earth’s tilt gives temperate places distinct seasons. Melbourne and Hobart have warm summers and cold winters.'],
['Mountains, coasts and local climate','Mountains and distance from the sea also shape climate, so zones are not perfect bands. The Great Dividing Range helps the temperate zone reach along the New South Wales coast.']
],
check:[
['What is climate?','The usual pattern of temperature and rainfall in a place',['The weather on a single afternoon','The temperature at noon on one day','The rainfall in one passing storm'],'Climate describes a long-running pattern, not one day’s weather.'],
['What largely decides where climate zones lie?','Distance from the Equator',['Distance from the nearest ocean','The height of the nearest mountain range','The direction of the prevailing wind'],'Sunlight arrives more directly near the Equator and at a lower angle farther away.'],
['Which Australian cities are in the temperate zone?','Melbourne and Hobart',['Darwin and Cairns','Darwin and Hobart','Cairns and Melbourne'],'Temperate places have distinct seasons, with warm summers and cold winters.'],
['Where do most of the world’s deserts sit?','In the subtropical zone',['In the tropical zone beside the Equator','In the temperate zone of the far south','Only on the temperate east coast'],'Sinking dry air helps keep the subtropical zone dry.']
]},
{id:'geography-7',title:'Why cities are where they are',see:'In Geography, open Find a place, choose a country, and read its Capital.',steps:[
['A city beside a river','A city spreads along a river, with farms on the nearby plain. Cities need water and food. Many grew beside rivers and lakes, and most grew near productive farmland.'],
['Water, food and travel','A river can supply fresh water, and fertile land nearby can grow food. London, New York and Buenos Aires grew on rivers in farming country and near routes for ocean shipping.'],
['Capitals are chosen places','A capital is the city where a country’s government sits. It is not always the largest city. Canberra became Australia’s capital because neither Sydney nor Melbourne was chosen.'],
['Sites can outlast their first use','Food can now travel long distances, and much fresh water comes from underground layers called aquifers. Many cities still sit beside the rivers where they began.'],
['Reading a city from its site','A river, a coast or a chosen capital site helps explain how a city grew. The first advantages of a place still shape the city, even after transport and water supplies change.']
],
check:[
['Why have many cities grown beside rivers?','Rivers supply water, and nearby land can grow food',['Rivers are always the seat of government','Rivers replace the need for nearby farmland','Rivers matter only after aquifers are used'],'Cities need water and food, so many sit beside rivers and near farmland.'],
['Is a capital always the largest city?','No. A capital is where the government sits',['Yes, the capital is always the largest city','Yes, unless the city sits beside a river','No, a capital is always the smallest city'],'A capital can be smaller than other cities in the same country.'],
['Why did Australia choose Canberra as its capital?','Neither Sydney nor Melbourne was chosen as the seat of government',['Canberra was already the largest Australian city','Canberra was chosen because it sat on the coast','Sydney was chosen, and Canberra was only a river port'],'The federal government was not placed in either rival city.'],
['What are aquifers?','Underground layers that hold water',['Rivers that cities first grew beside','Farmland on the plain beside a city','Capital cities chosen by a government'],'Much of the world’s fresh water now comes from aquifers.']
]},
{id:'geography-8',title:'Maps and how they mislead',see:'In Geography, drag the globe. A globe shows Earth without flattening it onto a flat map.',steps:[
['A round world on a flat sheet','An orange peel tears or stretches if flattened on a table. A map projection shows the round Earth on a flat surface. A globe keeps the round shape; a flat world map cannot.'],
['Something has to give','No flat map can keep true directions, distances, areas and shapes all at once. A map can keep some of those qualities, but never all. Every flat world map misrepresents the surface.'],
['The Mercator map','The Mercator projection keeps compass directions as straight lines, which helps navigation. Distances and areas near the poles are badly stretched. Greenland can look larger than South America.'],
['Other maps, other choices','An equal-area map keeps region sizes closer to true, but shapes are distorted. An equidistant map keeps distances true only along certain lines. Mapmakers choose a projection to suit the job.'],
['Reading size and distance with care','A misleading map can make a northern country look far bigger than it is, or make distances look wrong. Checking the projection helps you read size, shape and distance more carefully.']
],
check:[
['What is a map projection?','A method for showing the round Earth on a flat surface',['A globe that keeps Earth’s round shape','A map that keeps every quality true at once','A list of country capitals'],'Every flat world map uses some projection.'],
['What can no flat map of the whole Earth keep true all at once?','Directions, distances, areas and shapes',['Directions only, never distances','Areas only, never shapes','The names of oceans and countries'],'A flat map can keep some of those qualities, but never all of them.'],
['What does the Mercator projection do near the poles?','It badly stretches distances and areas',['It keeps areas true and distorts directions','It shrinks polar lands until they vanish','It keeps distances true along every line'],'Greenland can look larger than South America on a Mercator map.'],
['Why is a globe a better picture of the whole Earth?','It keeps the round shape without flattening the surface',['It uses the Mercator projection on a flat sheet','It keeps true distances only along certain lines','It stretches polar areas the way a flat map does'],'No flat map can rival a globe for showing the whole Earth truly.']
]}],
more:[
['What is the capital of Canada?','Ottawa',['Toronto','Montreal','Vancouver'],'Ottawa sits on the border of Ontario and Quebec.'],
['Which ocean lies between Africa and Australia?','The Indian Ocean',['The Pacific Ocean','The Atlantic Ocean','The Arctic Ocean'],'It is the third-largest ocean.'],
['What is the line at 0° longitude called?','The Prime Meridian',['The Equator','The Tropic of Cancer','The Date Line'],'The Equator is 0° latitude.'],
['Which continent is the coldest?','Antarctica',['Europe','Asia','North America'],'It is also the windiest and driest.'],
['What is the capital of Brazil?','Brasília',['Rio de Janeiro','São Paulo','Salvador'],'It became the capital in 1960.'],
['Which is the largest hot desert?','The Sahara',['The Gobi','The Kalahari','The Atacama'],'Antarctica is a larger desert, but a cold one.']]},

{id:'geology',name:'Geology',bay:'Earth & Space',intro:'The moving plates, volcanoes, rocks and Earth\'s deep past.',
lessons:[
{id:'geology-1',title:'Inside the Earth and its plates',see:'In Geology, turn the plates globe. Blue, yellow and red lines show the three kinds of boundary.',steps:[
['Layers','Earth has layers: a thin rocky crust, a thick hot mantle, a liquid outer core and a solid inner core of iron and nickel.'],
['Plates','The crust and the top of the mantle are broken into huge pieces called tectonic plates. They move a few centimetres a year, about as fast as your fingernails grow.'],
['Moving apart','At divergent boundaries, plates move apart. Melted rock rises and cools into new crust, as along the Mid-Atlantic Ridge.'],
['Pushing together','At convergent boundaries, plates push together. One may sink beneath the other (subduction), making deep trenches and volcanoes, or both crumple up into mountains like the Himalayas.'],
['Sliding past','At transform boundaries, plates slide past each other, as along the San Andreas Fault in California. Stress builds up and is released as earthquakes.']],
check:[
['Which layer of Earth is liquid?','The outer core',['The crust','The inner core','The whole mantle'],'Its moving liquid iron creates Earth\'s magnetic field.'],
['How fast do tectonic plates move?','A few centimetres a year',['A few metres a day','A few kilometres a year','They do not move'],'About as fast as fingernails grow.'],
['What forms at a divergent boundary?','New crust',['Deep ocean trenches','Tall fold mountains','A transform fault where plates slide past'],'Rising magma fills the gap and cools.'],
['The San Andreas Fault is which kind of boundary?','Transform',['Divergent','Convergent','It is not a boundary'],'The Pacific and North American plates slide past each other there.']]},
{id:'geology-2',title:'Volcanoes and earthquakes',see:'In Geology, switch on volcanoes and earthquakes on the plates globe.',steps:[
['Magma and lava','A volcano is an opening where melted rock reaches the surface. Underground it is called magma; once it erupts, it is called lava.'],
['The Ring of Fire','Most active volcanoes and the biggest earthquakes lie around the edge of the Pacific Ocean, in a horseshoe called the Ring of Fire.'],
['Hotspots','Some volcanoes sit over hotspots in the middle of a plate. Hawaii\'s islands formed as the Pacific plate slid over one.'],
['Where an earthquake starts','An earthquake is a sudden slip along a fault. The point underground where it starts is the focus. The point on the surface right above it is the epicentre.'],
['Measuring size','Earthquakes are measured by magnitude. Each step up of one whole number releases about 32 times more energy. The largest ever recorded was in Chile in 1960: magnitude 9.5.']],
check:[
['What is magma called once it reaches the surface?','Lava',['Ash','Basalt','Steam'],'Magma is underground; lava is above ground.'],
['The Ring of Fire surrounds which ocean?','The Pacific',['The Atlantic','The Indian','The Arctic'],'Many plates meet and sink around its edges.'],
['What is the point on the surface above an earthquake\'s start called?','The epicentre',['The focus','The fault','The crater'],'The focus is the starting point underground.'],
['Where was the largest earthquake ever recorded?','Chile, 1960',['Japan, 2011','San Francisco, 1906','Lisbon, 1755'],'Magnitude 9.5, near Valdivia.']]},
{id:'geology-3',title:'Rocks and deep time',see:'In Geology, open Rock layers and the Rock cycle.',steps:[
['Igneous rock','Igneous rock forms when magma or lava cools and hardens. Granite and basalt are igneous.'],
['Sedimentary rock','Sedimentary rock forms from layers of sand, mud or shells pressed together over time. Sandstone and limestone are examples, and most fossils are found in them.'],
['Metamorphic rock','Metamorphic rock is rock changed by heat and pressure without melting. Limestone becomes marble; shale becomes slate.'],
['The rock cycle','Over millions of years, rocks are worn down, buried, heated and pushed up again, changing from one type to another in the rock cycle.'],
['Deep time','Earth is about 4.5 billion years old. In undisturbed layers the oldest rock lies at the bottom. The Grand Canyon\'s walls show nearly 2 billion years of Earth\'s history.']],
check:[
['Which rock forms from cooled magma or lava?','Igneous',['Sedimentary','Metamorphic','Fossil rock'],'Igneous comes from the Latin for fire.'],
['Marble is made when what is changed by heat and pressure?','Limestone',['Granite','Sand','Coal'],'Marble is a metamorphic rock.'],
['Where are most fossils found?','In sedimentary rock',['In igneous rock','In the outer core','In lava'],'Living things get buried in the layers of sediment.'],
['About how old is Earth?','4.5 billion years',['6,000 years','45 million years','450 billion years'],'Dated from meteorites and the oldest minerals.']]},
{id:'geology-4',title:'Minerals and gems',see:'In Geology, open Rock cycle and tap Granite. The note names large crystals of quartz, feldspar and mica.',steps:[
['Crystals in a piece of granite','A speckled piece of granite holds glassy, pale and dark crystals. Each kind of crystal is a mineral. A mineral is a naturally occurring inorganic material with an orderly structure and a characteristic composition.'],
['Common minerals','Common minerals include quartz, feldspar, mica, olivine and calcite. Granite holds large crystals of quartz, feldspar and mica because it cooled slowly underground. Colour alone is a poor guide to identity.'],
['How hard a mineral is','Hardness is resistance to scratching. The Mohs scale ranks minerals from talc, the softest, to diamond, the hardest. Quartz sits near the hard end. Diamond is the hardest natural gemstone on that scale.'],
['When a mineral becomes a gem','A gemstone can be cut and polished for ornament. A gem is a gemstone that has been cut and polished. Ruby and sapphire are both corundum. Emerald is green beryl.'],
['Rocks, ores and look-alike stones','Minerals build the rocks under your feet and the ores people mine. Hardness and composition help identify them. Two red stones need not be the same mineral, even if both have been cut as gems.']
],
check:[
['What is a mineral?','A naturally occurring inorganic material with an orderly structure',['Any rock made of several minerals mixed together','A gemstone after it has been cut and polished','A crystal identified by colour alone'],'Rocks are made of one or more minerals.'],
['Which minerals are named in the granite note?','Quartz, feldspar and mica',['Olivine, calcite and quartz','Feldspar, calcite and diamond','Mica, talc and corundum'],'Granite cooled slowly, so those crystals grew large enough to see.'],
['What does the Mohs scale measure?','How well a mineral resists scratching',['How heavy a mineral is for its size','How old a mineral crystal is','How brightly a cut gem shines'],'Talc is the softest mineral on the scale, and diamond is the hardest.'],
['What is a gem?','A gemstone that has been cut and polished',['Any mineral crystal still locked in granite','A gemstone that has not yet been cut','A rock made of quartz, feldspar and mica'],'A gemstone can be cut and polished; a gem is the finished stone.']
]},
{id:'geology-5',title:'Fossils',see:'In Geology, open Rock layers and tap Redwall Limestone. The note says the layer holds fossil corals, brachiopods and crinoids.',steps:[
['A shell locked in stone','A seashell shape can sit inside a slab of rock. A fossil is a remain or trace of ancient life. Fossils include bones, shells, plant remains, or an imprint of a vanished creature.'],
['Hard parts last longer','Animals with hard parts, such as shells and bones, are more likely to become fossils. Soft creatures such as worms are rarely preserved. Most living things decay first, so the fossil record is incomplete.'],
['Buried where sediment gathers','A plant or animal that dies near water can be covered quickly by sediment, which raises its chance of becoming a fossil. Fossils are found almost only in sedimentary rock.'],
['Traces, not only bodies','A trace fossil records what a living thing did, not the body itself. Footprints, burrows and trails are trace fossils. They can survive where body fossils do not, and show where an animal lived.'],
['Reading a place from its fossils','Fossils show what lived in a place and what the environment was like. Sea fossils in limestone tell you the rock formed under water. Geologists also use fossils to match rock layers.']
],
check:[
['What is a fossil?','A remain or trace of ancient life',['Any crystal locked inside granite','A shell that has not been buried','Sediment that has not yet become rock'],'Fossils can be body parts, imprints or traces of activity.'],
['Why are soft-bodied animals rare as fossils?','They usually decay before they can be preserved',['They always lived far from water and sediment','They turn into igneous rock before burial','They leave footprints, which are body fossils'],'Hard parts such as shells and bones fossilise more readily.'],
['In which rock are fossils found almost only?','Sedimentary rock',['Igneous rock formed from lava','Metamorphic rock changed by heat','Fresh sediment that is still loose'],'Heat and pressure in other rocks usually destroy the evidence.'],
['What is a trace fossil?','Evidence of activity, such as a footprint or burrow',['A bone or shell from the animal’s body','An imprint that preserves the whole body','A sedimentary layer with no sign of life'],'Trace fossils record what a living thing did, not the body itself.']
]},
{id:'geology-6',title:'How caves form',steps:[
['A dark space under the ground','A dark opening in a limestone cliff can hide dripping water. Many caves form in limestone or the similar rock dolomite. These rocks dissolve in weakly acidic water, so spaces can open along cracks.'],
['Rainwater becomes weakly acidic','Rainwater picks up carbon dioxide from air and from rotting plants in soil. Water and carbon dioxide make carbonic acid, a weak acid. That water seeps into cracks and begins to dissolve the rock.'],
['Cracks widen into passages','The acidic water follows cracks called joints and the gaps between layers. It dissolves calcite and carries it away. Over a long time, openings widen into passages.'],
['Stalactites and stalagmites','When cave water meets air, it can release carbon dioxide and deposit calcite. A stalactite grows down from the ceiling. A stalagmite grows up from the floor. If they meet, they form a column.'],
['Springs, sinkholes and limestone country','Caves show that water can reshape solid rock underground. The same water can feed springs that people drink. Cave country also helps explain sinkholes and underground water in limestone.']
],
check:[
['In which rocks do many caves form?','Limestone and dolomite',['Granite that cooled slowly underground','Loose sediment that has not become rock','Sandstone that does not dissolve in weak acid'],'These rocks dissolve in weakly acidic water.'],
['What makes rainwater weakly acidic underground?','Carbon dioxide, which forms carbonic acid',['Calcite deposited on the cave ceiling','Carbon dioxide released as a stalactite grows','Dissolved limestone carried out of a joint'],'Carbonic acid can dissolve limestone and dolomite.'],
['Where does a stalactite grow?','Down from the cave ceiling',['Up from the cave floor','Along a joint before a passage opens','Only where a sinkhole reaches the surface'],'A stalagmite grows up from the floor. The two can meet as a column.'],
['What is a joint, in cave country?','A crack in the rock that water can follow',['A column formed when ceiling and floor deposits meet','A passage already widened into a cave','A layer of calcite left by dripping water'],'Water moving along joints helps open cave passages.']
]},
{id:'geology-7',title:'Ice ages',see:'In Geology, open Geologic time and tap Quaternary. The note says ice ages come and go in cycles.',steps:[
['Ice covering the land','A huge ice sheet can cover land that is green today. A glacier is a large mass of ice moving under its own weight. In an ice age, ice covers much more land than now.'],
['Water locked up as ice','During an ice age, ocean water is stored on land as ice. Because that water does not return to the sea, global sea level falls. Melting ice later returns the water, and sea level rises.'],
['The last glacial maximum','The last glacial maximum was the cold peak of the latest ice age, about 20,000 years ago. Sea level was then about 125 metres lower, because so much water was locked in ice.'],
['Ice then and ice now','At that cold peak, glaciers covered about 25 per cent of Earth’s land. Today glaciers cover about 11 per cent. Most remaining ice sits in the Antarctic and Greenland ice sheets.'],
['Shorelines that moved with the ice','Ice ages stored ocean water on land and lowered the sea, then released that water as ice melted. That link explains why shorelines moved, and why sea level rises when large ice sheets shrink.']
],
check:[
['What happens to sea level during an ice age?','It falls, because water is stored on land as ice',['It rises, because melting ice returns water to the sea','It stays the same, because glaciers do not hold ocean water','It falls only where a glacier has already melted'],'Evaporated ocean water is locked in ice sheets and glaciers.'],
['About how long ago was the last glacial maximum?','About 20,000 years ago',['About 125,000 years ago','About 11,000 years ago','About 25,000 years ago'],'That cold peak came during the most recent ice age.'],
['What was sea level like at the last glacial maximum?','About 125 metres lower than today',['About 125 metres higher than today','About 20 metres lower than today','About the same as today, with ice still growing'],'Coastlines stood far from their present positions.'],
['Where is most of today’s land ice?','In the Antarctic and Greenland ice sheets',['In glaciers that cover about 25 per cent of land','In ice that melted at the last glacial maximum','In mountain glaciers only, with no large ice sheets'],'Melting of those ice sheets would raise sea level the most.']
]},
{id:'geology-8',title:'Australia\'s ancient rocks',see:'In Geology, open Geologic time and tap Hadean. The note names the oldest known mineral grains, zircons from Western Australia.',steps:[
['A crystal in ancient rock','Tiny crystals sit in ancient rock in the dry hills of Western Australia. In the Jack Hills, zircon crystals are the oldest known material from Earth itself. They are about 4.4 billion years old.'],
['What the zircons suggest','Jack Hills zircons sit in sedimentary rock and are older than the rock that holds them. They are evidence that continental crust and liquid water existed early in Earth’s history. Research there continues.'],
['Ancient crust in the west','Western Australia also holds very old rocks, not only loose crystals. Yilgarn Craton gneiss is about 3.73 billion years old. A craton is continental crust that has long stayed stable.'],
['Some of the earliest fossils','In the Pilbara, layered structures called stromatolites are linked to some of the earliest life. Archean stromatolites first appeared about 3.4 billion years ago. Living ones still grow at Shark Bay.'],
['A rare record worth protecting','Australia keeps a rare record of Earth’s early crust, early water and early life. Dating zircons and reading ancient fossils shows how long these rocks have been forming, and why fragile sites need care.']
],
check:[
['Where are Earth’s oldest known zircon crystals?','In the Jack Hills of Western Australia',['In the Yilgarn Craton gneiss','In Pilbara stromatolite layers','In the living mats at Shark Bay'],'The Jack Hills grains are about 4.4 billion years old.'],
['What is a craton?','A stable, ancient core of a continent',['A loose zircon crystal in sedimentary rock','A layered structure linked to early life','A young volcanic island on the coast'],'Western Australia’s crust grew from ancient cratons.'],
['What is a stromatolite?','A layered rock structure linked to microbial life',['A zircon crystal older than its host rock','A stable core of continental crust','A fossil shell locked in limestone'],'Ancient stromatolites are among the oldest fossils, and living ones grow at Shark Bay.'],
['Why are the Jack Hills zircons important?','They are evidence of very early continental crust and water',['They are younger than the sedimentary rock around them','They are living stromatolites from Shark Bay','They formed in the Yilgarn gneiss about 3.73 billion years ago'],'The crystals survived after surrounding rock was worn away.']
]}],
more:[
['Hawaii\'s volcanoes sit over a…','Hotspot',['Transform fault','Deep trench','Glacier'],'The chain of islands records the plate moving over it.'],
['How did the Himalayas form?','India collided with Asia',['A giant volcano erupted','Ice pushed them up','The sea level dropped'],'The collision is still going on, so the mountains are still rising.'],
['Granite is which type of rock?','Igneous',['Sedimentary','Metamorphic','It is not a rock'],'It cools slowly underground, so its crystals are large.'],
['About when did the non-bird dinosaurs die out?','66 million years ago',['6,600 years ago','6.6 million years ago','660 million years ago'],'Probably after an asteroid hit what is now Mexico.'],
['Which layer of Earth do we live on?','The crust',['The mantle','The outer core','The inner core'],'It is thinnest under the oceans.'],
['In undisturbed layers of rock, where is the oldest layer?','At the bottom',['At the top','In the middle','It is random'],'Each new layer settles on top of the last.']]},

{id:'astronomy',name:'Astronomy',bay:'Earth & Space',intro:'The Sun, the planets, the Moon and the stars.',
lessons:[
{id:'astronomy-1',title:'The Solar System',see:'In Astronomy, open the Solar system and run time forward.',steps:[
['Our star','The Sun is a star: a huge ball of hot gas. It holds about 99.8% of all the mass in the Solar System.'],
['Eight planets','In order from the Sun: Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus and Neptune.'],
['Rocky and giant','The inner four are small and rocky. The outer four are giants: Jupiter and Saturn are gas giants; Uranus and Neptune are ice giants.'],
['Biggest and hottest','Jupiter is the largest planet. Venus is the hottest, even though Mercury is closer to the Sun, because its thick carbon dioxide air traps the heat.'],
['Longer years farther out','Planets travel around the Sun in slightly stretched circles called ellipses. The farther out a planet is, the longer its year: Earth takes 365 days, Neptune about 165 Earth years.']],
check:[
['Which planet is closest to the Sun?','Mercury',['Venus','Earth','Mars'],'Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune.'],
['Which is the largest planet?','Jupiter',['Saturn','Neptune','Earth'],'More than 1,300 Earths would fit inside it.'],
['Which is the hottest planet?','Venus',['Mercury','Mars','Jupiter'],'Its thick atmosphere traps heat like a greenhouse.'],
['Which of these is an ice giant?','Neptune',['Jupiter','Mars','Venus'],'Uranus is the other ice giant.']]},
{id:'astronomy-2',title:'The Moon',see:'In Astronomy, open Moon phases and step through the days.',steps:[
['A mirror, not a lamp','The Moon makes no light of its own. It shines by reflecting sunlight. One half of it is always lit by the Sun.'],
['Phases','As the Moon orbits Earth, we see different amounts of its lit half: new moon, waxing crescent, first quarter, waxing gibbous, full moon, then waning back again. The cycle takes about 29.5 days.'],
['Always the same face','The Moon spins exactly once for each trip around Earth, so the same side always faces us.'],
['Tides','The Moon\'s gravity pulls on Earth\'s oceans, raising the tides.'],
['Eclipses','In a solar eclipse, the Moon passes between the Sun and Earth and blocks the Sun. In a lunar eclipse, Earth\'s shadow falls on the Moon.']],
check:[
['Why does the Moon shine?','It reflects sunlight',['It burns gas','It glows from inside','It reflects Earth\'s city lights'],'Half the Moon is always lit by the Sun.'],
['How long is one full cycle of Moon phases?','About 29.5 days',['About 7 days','About 365 days','About 24 hours'],'This is where the idea of a month comes from.'],
['What happens in a solar eclipse?','The Moon passes between the Sun and Earth',['Earth passes between the Sun and the Moon','The Moon moves into Earth’s shadow','The Moon stops reflecting sunlight for a few hours'],'In a lunar eclipse, Earth\'s shadow covers the Moon.'],
['What mainly causes the ocean tides?','The Moon\'s gravity',['The wind','Earth\'s magnetism','Rain'],'The Sun helps too, which is why tides vary.']]},
{id:'astronomy-3',title:'Stars and the night sky',see:'In Astronomy, open the Night sky and find a constellation.',steps:[
['Distant suns','Stars are suns, very far away. The nearest after our Sun is Proxima Centauri, about 4.2 light-years away.'],
['A light-year is a distance','A light-year is how far light travels in one year: about 9.5 trillion kilometres. It measures distance, not time.'],
['Colour shows temperature','A star\'s colour shows how hot it is. Red stars are the coolest; blue-white stars are the hottest. The Sun is in between.'],
['Constellations','Astronomers divide the sky into 88 official constellations. The stars in a pattern usually are not close to each other in space; they just line up from where we stand.'],
['Brightness','Brightness is measured in magnitudes, where a smaller number means brighter. On a dark night you can see stars down to about magnitude 6.']],
check:[
['What is a light-year?','A distance',['A length of time','A kind of star','The speed of light'],'About 9.5 trillion kilometres.'],
['Which is the nearest star after the Sun?','Proxima Centauri',['Sirius','Polaris','Betelgeuse'],'About 4.2 light-years away.'],
['The hottest stars look…','Blue-white',['Red','Orange','Brown'],'Red stars are the coolest.'],
['How many official constellations are there?','88',['12','50','200'],'The twelve zodiac constellations are only a few of them.']]},
{id:'astronomy-4',title:'The Sun',see:'In Astronomy, open Solar system and tap the Sun.',steps:[
['The bright disc in the daytime sky','The Sun is too fierce to look at directly. It is a star of hydrogen and helium, held by gravity. It is our solar system’s only star, and its gravity holds the planets in orbit.'],
['A star with no solid surface','The Sun is about 150 million kilometres from Earth. The layer we see is the photosphere, which means light sphere. The Sun has no solid surface. The photosphere sends out most of the visible light.'],
['Energy from the core','The core is the Sun’s hottest part, about 15 million degrees Celsius. Fusion joins hydrogen into helium and releases energy. That energy leaves as the light and heat that reach Earth.'],
['Most of the solar system’s mass','The Sun formed about 4.6 billion years ago from a collapsing cloud of gas and dust. It holds 99.8 per cent of the solar system’s mass. Planets, moons and smaller bodies share the tiny remainder.'],
['Light, heat and safe looking','Life on Earth depends on the Sun’s light and energy. Studying the Sun also helps scientists understand distant stars. Never look straight at the Sun without proper eye protection.']
],
check:[
['What is the Sun?','A star made mostly of hydrogen and helium',['A rocky planet held in orbit by gravity','The photosphere of a nearby planet','A collapsing cloud that has not become a star'],'The Sun is the only star in our solar system.'],
['What is the photosphere?','The layer of the Sun that we see as its surface',['The solid crust under the Sun’s atmosphere','The core, where fusion joins hydrogen into helium','The cloud of gas and dust the Sun formed from'],'The word photosphere means light sphere. The Sun has no solid surface.'],
['What powers the Sun’s heat and light?','Nuclear fusion of hydrogen into helium in the core',['Burning of hydrogen in the photosphere','Heat left from the cloud the Sun formed from','Light reflected from the planets back to the Sun'],'Fusion in the core releases the energy that reaches us as sunlight.'],
['About how far is the Sun from Earth?','About 150 million kilometres',['About 15 million kilometres','About 4.6 million kilometres','About 150 thousand kilometres'],'That is the average distance from Earth to the Sun.']
]},
{id:'astronomy-5',title:'Mars',see:'In Astronomy, open Solar system and tap Mars.',steps:[
['A small red world','Mars is a cold, dusty desert under a thin sky. It is the fourth planet from the Sun, a rocky world about half Earth’s size, with seasons, polar ice and thin carbon-dioxide air.'],
['Why Mars looks red','Iron minerals in Martian dust and rock have oxidised, or rusted. Dust in the air makes the planet look red from far away. Close up, the surface also shows brown, gold and tan.'],
['Giant landforms','Mars has the largest volcano in the solar system, Olympus Mons. It also has Valles Marineris, a vast canyon system. Volcanoes, impacts and the thin air have reshaped the surface over a long time.'],
['Two small moons','Mars has two small moons, Phobos and Deimos. They are lumpy, not round, because they have too little mass for gravity to pull them into spheres. Scientists think they may be captured asteroids.'],
['A warmer, wetter past','Mars was once warmer and wetter, with thicker air. Ancient river valleys and lake beds are evidence of that past. Studying Mars shows how a planet can change.']
],
check:[
['Where is Mars from the Sun?','It is the fourth planet',['It is the third planet, just inside Earth','It is the fifth planet, just beyond Earth','It is the second planet, between Mercury and Earth'],'The order begins Mercury, Venus, Earth, then Mars.'],
['Why does Mars look red?','Iron in its dust and rock has rusted',['Its thin air is made of red carbon dioxide','Polar ice reflects red light onto the dust','Its two moons colour the sky red'],'Oxidised iron minerals give Mars its rusty colour.'],
['What is Olympus Mons?','The largest volcano in the solar system',['The vast canyon system on Mars','One of the two small moons of Mars','A polar ice cap on the fourth planet'],'Olympus Mons is a giant volcano on Mars.'],
['What are Phobos and Deimos?','The two small moons of Mars',['Two volcanoes on the Martian surface','Two parts of the Valles Marineris canyon','Two polar caps of frozen carbon dioxide'],'They are lumpy and may be captured asteroids.']
]},
{id:'astronomy-6',title:'Jupiter and Saturn',see:'In Astronomy, open Solar system and tap Jupiter, then tap Saturn.',steps:[
['Two giant planets','Two huge banded worlds lie far beyond Mars. Jupiter and Saturn are gas giants, made mostly of hydrogen and helium. Neither has a true solid surface where a spacecraft could land.'],
['Jupiter, the largest planet','Jupiter is the largest planet. Its clouds form light zones and darker belts. The Great Red Spot is a giant storm bigger than Earth, and it has lasted for hundreds of years.'],
['Saturn and its rings','Saturn is the sixth planet from the Sun and the second largest. Its bright rings are made of billions of pieces of ice and rock. Saturn’s average density is less than that of water.'],
['Titan, Saturn’s largest moon','Titan is Saturn’s largest moon and the only moon with a thick atmosphere. That air is mostly nitrogen. Titan also has lakes and seas of liquid methane and ethane, not water.'],
['Giant worlds and a moon with weather','Jupiter is the largest planet, and Saturn has the most striking rings. These giants show how worlds of hydrogen and helium behave. Titan shows that a moon can have a thick atmosphere and liquids.']
],
check:[
['What are Jupiter and Saturn mostly made of?','Hydrogen and helium',['Rock and iron, like the inner planets','Nitrogen, like the air on Titan','Water ice, like the material in Saturn’s rings'],'Both are gas giants, with no true solid surface.'],
['What is the Great Red Spot?','A giant storm on Jupiter, bigger than Earth',['A dark belt in Jupiter’s clouds','A gap in Saturn’s rings','A storm in Titan’s thick atmosphere'],'The storm has been observed for hundreds of years.'],
['What are Saturn’s rings made of?','Billions of pieces of ice and rock',['A solid sheet of frozen nitrogen','Clouds of hydrogen torn from Jupiter','Liquid methane and ethane from Titan'],'The pieces range from dust-sized grains to much larger chunks.'],
['What is unusual about Titan?','It is the only moon with a thick atmosphere',['It is the only moon with any ice at all','It is larger than Saturn itself','It is the only moon that orbits Jupiter'],'Titan’s atmosphere is mostly nitrogen.']
]},
{id:'astronomy-7',title:'Galaxies',steps:[
['A faint band across the night','A faint milky band can stretch across a dark sky. That band is our galaxy, the Milky Way, seen from inside. A galaxy is stars, planets, gas and dust held together by gravity.'],
['Many sizes and shapes','Galaxies come in a range of sizes. The largest hold trillions of stars, and the smallest hold only thousands. Their shapes are mostly spirals and ellipticals, with less orderly galaxies called irregular.'],
['Our home galaxy','The Milky Way is a spiral galaxy, its disk spanning more than 100,000 light-years. A light-year is the distance light travels in one year. Earth sits about halfway out.'],
['Galaxies gather in groups','Galaxies can gather into groups held together by gravity. The Milky Way belongs to a neighbourhood called the Local Group. Andromeda is our nearest large galactic neighbour, a separate galaxy, not a star.'],
['A home larger than the night sky','Night-sky stars belong to the Milky Way, so the solar system sits inside a much larger home. Other galaxies show that the universe holds vast numbers of stars beyond our sky.']
],
check:[
['What is a galaxy?','Stars, planets, gas and dust held together by gravity',['A single star with its own planets','A group of galaxies, such as the Local Group','A milky band that is only gas, with no stars'],'Galaxies range from thousands of stars to trillions.'],
['What is the name of our galaxy?','The Milky Way',['Andromeda','The Local Group','The Solar System'],'From Earth, the Milky Way looks like a faint milky band.'],
['What shape is the Milky Way?','A spiral',['An elliptical, with no disk of stars','An irregular galaxy, with no spiral arms','A Local Group of separate galaxies'],'Earth sits along one of the spiral arms.'],
['What is the Local Group?','The neighbourhood of galaxies that includes the Milky Way',['The spiral arm where Earth sits','The nearest large galaxy, Andromeda','The faint band of stars seen from Earth'],'Andromeda is a separate galaxy in that same neighbourhood.']
]},
{id:'astronomy-8',title:'Black holes',steps:[
['An object you cannot see directly','Nearby stars can swing around an unseen centre. A black hole packs huge matter into a tiny space. It is not empty. Its gravity is so strong that not even light can escape.'],
['The event horizon','The event horizon is the boundary around a black hole, not a solid surface. Inside it, the black hole’s matter is contained, and nothing that crosses can send light back out.'],
['How black holes are found','Black holes do not shine, so telescopes cannot see them directly. Scientists find them by their effects: glowing disks of gas, stars orbiting an unseen mass, bent light, or ripples called gravitational waves.'],
['Two kinds of black hole','One kind forms when a very massive star runs out of fuel and collapses. Most large galaxies also hold a supermassive black hole. The Milky Way’s is Sagittarius A star.'],
['Gravity at its most extreme','Black holes are not cosmic vacuum cleaners. From far away, their gravity matches any object of the same mass. Studying them tests gravity in the most extreme places we know.']
],
check:[
['What is a black hole?','A huge amount of matter packed into a very small space',['An empty hole with no matter inside','A dark star that still lets light escape','A glowing disk of gas around an ordinary star'],'Black holes are not really holes.'],
['What is the event horizon?','The boundary around a black hole from which light cannot escape',['The solid surface of the packed matter','The glowing disk of gas outside the black hole','The orbit of a star circling the unseen mass'],'The event horizon is a boundary, not a solid surface.'],
['Why can telescopes not see a black hole directly?','It does not emit or reflect light',['It is hidden behind the glowing disk of gas','It is too small for any telescope to resolve','Its stars orbit too quickly to be photographed'],'Scientists detect black holes by their effects on nearby matter and light.'],
['What is Sagittarius A star?','The supermassive black hole at the centre of the Milky Way',['A black hole left by one collapsed star nearby','The glowing disk of gas around a stellar black hole','A star whose light is bent by a black hole'],'Astronomers tracked stars orbiting it to show the black hole is there.']
]}],
more:[
['Which planet is famous for its bright rings?','Saturn',['Mars','Venus','Mercury'],'Jupiter, Uranus and Neptune have faint rings too.'],
['Which planet is called the Red Planet?','Mars',['Jupiter','Venus','Mercury'],'Iron oxide (rust) in its dust makes it red.'],
['What is the brightest star in the night sky?','Sirius',['Polaris','Proxima Centauri','Vega'],'It is in Canis Major, the Great Dog.'],
['What is the Sun?','A star',['A planet','A moon','A comet'],'An ordinary, middle-aged star.'],
['Which planet is third from the Sun?','Earth',['Venus','Mars','Mercury'],'Mercury, Venus, Earth.'],
['What is the name of our galaxy?','The Milky Way',['Andromeda','The Solar System','Orion'],'Andromeda is our nearest large neighbour.']]},

{id:'mathematics',name:'Mathematics',bay:'Reason',intro:'Graphs, shapes and an easy first look at calculus.',
lessons:[
{id:'mathematics-1',title:'Graphs and functions',see:'In Mathematics, open Surfaces and turn the saddle.',steps:[
['A rule for numbers','A function is a rule that turns an input into an output. For example, "double it and add one" is written f(x) = 2x + 1. Put in 3 and you get 7.'],
['Pictures of rules','A graph shows a function as a picture: the input x runs across and the output y runs up.'],
['Straight lines','y = mx + c is a straight line. The number m is the slope, how steep it is. The number c is where the line crosses the y-axis.'],
['Curves','y = x² makes a U-shaped curve called a parabola.'],
['Surfaces','A function of two inputs makes a surface. z = x² − y² is a saddle: it curves up in one direction and down in the other.']],
check:[
['If f(x) = 2x + 1, what is f(3)?','7',['6','5','9'],'Double 3 to get 6, then add 1.'],
['In y = mx + c, what does m tell you?','The slope',['Where it crosses the y-axis','The length of the line','The area under it'],'c is where it crosses the y-axis.'],
['What shape is the graph of y = x²?','A parabola',['A straight line','A circle','A saddle'],'A U shape, symmetrical about the y-axis.'],
['z = x² − y² is shaped like a…','Saddle',['Bowl','Flat sheet','Ball'],'Up in one direction, down in the other.']]},
{id:'mathematics-2',title:'Shapes and solids',see:'In Mathematics, open the Platonic solids and check Euler\'s formula.',steps:[
['Triangles','A polygon is a flat shape with straight sides. The angles inside any triangle add up to 180°.'],
['Pythagoras','In a right-angled triangle, a² + b² = c², where c is the longest side, the hypotenuse. A triangle with sides 3 and 4 has a hypotenuse of 5, because 9 + 16 = 25.'],
['Circles','A circle\'s circumference is 2πr and its area is πr², where r is the radius. π is about 3.14159.'],
['Five perfect solids','A Platonic solid has faces that are all the same regular shape, with the same number meeting at every corner. There are exactly five: tetrahedron, cube, octahedron, dodecahedron and icosahedron.'],
['Euler\'s formula','For these solids, corners (V) minus edges (E) plus faces (F) always equals 2. A cube has 8 corners, 12 edges and 6 faces: 8 − 12 + 6 = 2.']],
check:[
['The angles in a triangle add up to…','180°',['90°','360°','270°'],'A square\'s angles add up to 360°.'],
['A right-angled triangle has sides 3 and 4. How long is the hypotenuse?','5',['7','6','12'],'3² + 4² = 9 + 16 = 25, and √25 = 5.'],
['How many Platonic solids are there?','Five',['Three','Seven','Infinitely many'],'Euclid proved there can be no more.'],
['For a cube, what is V − E + F?','2',['0','6','14'],'8 − 12 + 6 = 2.']]},
{id:'mathematics-3',title:'Change: a first look at calculus',see:'In Mathematics, open Calculus and slide the tangent and the rectangles.',steps:[
['The maths of change','Calculus is the mathematics of change. Isaac Newton and Gottfried Leibniz developed it, separately, in the late 1600s.'],
['Slope at a point','On a curve, the steepness changes from place to place. The derivative gives the slope at one single point: the steepness of the tangent line that just touches the curve there.'],
['An example','If y = x², the derivative is 2x. So at x = 3 the curve is climbing with a slope of 6. Speed is the derivative of distance: how fast distance is changing.'],
['Area under a curve','The integral measures the area under a curve. You can estimate it with thin rectangles, a Riemann sum. The thinner the rectangles, the closer the estimate.'],
['Two sides of one coin','The fundamental theorem of calculus says derivatives and integrals undo each other.']],
check:[
['What does a derivative tell you?','The slope at a point',['The area under a curve','The length of a curve','The highest point'],'It is the steepness of the tangent line.'],
['What is the derivative of x²?','2x',['x','x³','2'],'So the slope of y = x² at x = 3 is 6.'],
['What does an integral measure?','The area under a curve',['The slope at a point','The number of turns','The average of two numbers'],'Thin rectangles give a good estimate.'],
['Who developed calculus?','Newton and Leibniz',['Euclid and Pythagoras','Einstein and Bohr','Euler and Gauss'],'Each worked it out independently in the late 1600s.']]},
{id:'mathematics-4',title:'Prime numbers',steps:[
['Sharing counters into rows','A handful of counters can sometimes make a neat rectangle with more than one row. A factor is a whole number that divides another whole number exactly, with nothing left over.'],
['Only itself and one','A prime is a counting number greater than 1 whose only factors are 1 and itself. The first primes are 2, 3, 5, 7 and 11. The number 1 is neither prime nor composite.'],
['More than two factors','A composite number has more than two factors. The number 8 is composite. To test a larger number, check whether any smaller prime divides it. If none does, the number is prime.'],
['Breaking 12 into primes','Every composite number can be written as a product of primes, called its prime factorisation. For example, 12 = 2 × 2 × 3. Primes are the building blocks of the counting numbers.'],
['Keeping a message secret','Large primes help keep online messages secret. Encryption can hide a message inside the product of two large primes. Finding those primes again is hard, which protects the message.']
],
check:[
['What is a prime number?','A counting number greater than 1 whose only factors are 1 and itself',['A counting number with more than two factors','The number 1, because it divides every counting number','Any even number, including 8 and 12'],'The first few primes are 2, 3, 5, 7 and 11.'],
['Which of these is composite?','8',['2','3','11'],'8 has more than two factors.'],
['Is 1 a prime number?','No. 1 is neither prime nor composite',['Yes, because its only factor is itself','Yes, because it is the first counting number','No, because 1 is a composite number'],'1 has only one factor, itself.'],
['What is the prime factorisation of 12?','2 × 2 × 3',['2 × 6','3 × 4','2 × 2 × 2'],'6 and 4 are not prime, so 12 = 2 × 2 × 3.']
]},
{id:'mathematics-5',title:'Fractions and percentages',steps:[
['Equal slices of a pizza','A round pizza cut into equal slices shows a fraction, equal parts of a whole. The denominator tells how many equal parts there are. The numerator tells how many parts you have.'],
['Parts of a whole','The denominator cannot be zero, because division by zero is undefined. If the numerator is smaller than the denominator, the fraction is proper and its value is less than a whole.'],
['Percent means out of 100','A percent is a ratio whose denominator is 100. So 25% means 25 out of 100. A percent can also be written as a fraction or a decimal. Half of a whole is 50%.'],
['25% off a $40 shirt','To find 25% of 40, take 25/100 of 40, which is 10. A $40 shirt with 25% off costs $30. The same method works for any percent: write it over 100, then take that share.'],
['Discounts, tax and a fair share','Percents appear in discounts, tips and sales tax. Knowing that 25% off $40 saves $10 helps you check a price. Fractions and percentages both describe a share of a whole.']
],
check:[
['In a fraction, what does the denominator tell you?','How many equal parts the whole is split into',['How many of those parts you have','The percent written over 100','The amount left after a discount'],'The numerator is how many of those parts are included.'],
['What is a proper fraction?','A fraction whose numerator is smaller than its denominator',['A fraction whose denominator is zero','A percent greater than 100','A whole number written as a discount'],'A proper fraction is less than one whole.'],
['What does 25% mean?','25 out of 100',['25 out of 40','40 out of 25','100 out of 25'],'A percent is a ratio with denominator 100.'],
['A $40 shirt is 25% off. What is the sale price?','$30',['$10','$25','$35'],'25% of 40 is 10, and 40 − 10 = 30.']
]},
{id:'mathematics-6',title:'Probability',steps:[
['Picking fruit without looking','A bowl holds bananas and apples. You pick one piece without looking. Probability tells how likely an event is. Probabilities are usually written as fractions, decimals or percents.'],
['Three bananas out of five','The probability of an event is favourable outcomes divided by all outcomes. With 3 bananas among 5 fruit, the chance of picking a banana is 3 out of 5, or 60%.'],
['A coin and a die','The rule assumes equally likely outcomes. A fair coin gives heads with chance 1 out of 2, or 50%. A fair die gives one chosen face with chance 1 out of 6.'],
['From impossible to certain','A probability of 0 means the event cannot happen. A probability of 1 means it is certain. A chance of 60% sits between those ends, closer to certain than to impossible.'],
['Judging an everyday chance','Probability helps judge a choice, from fruit in a bowl to a coin or a die. Count equally likely outcomes, then write the chance as a fraction or percent.']
],
check:[
['What does a probability tell you?','How likely an event is',['How many outcomes a trial can have','The fraction that is always written as 1','How often an event has already happened'],'Probabilities are usually written as fractions, decimals or percents.'],
['If 3 of 5 fruit are bananas, what is the chance of picking a banana?','3/5',['2/5','3/2','5/3'],'3 out of 5 is also 60%.'],
['What is the chance of heads on a fair coin?','1 out of 2, or 50%',['1 out of 6','3 out of 5, or 60%','2 out of 2, or 100%'],'A fair coin has two equally likely faces.'],
['What does the simple probability rule assume?','That every outcome is equally likely',['That one face of a die is more likely than the others','That the chance of an event must be written as 60%','That a fair coin is more likely to show heads than tails'],'A fair die has equally likely faces.']
]},
{id:'mathematics-7',title:'Pythagoras',steps:[
['A triangle with a square corner','A triangle with a square corner is a right triangle. The side opposite the right angle is the hypotenuse. The sides that meet at that angle are the legs.'],
['The rule for the three sides','In a right triangle, the hypotenuse squared equals the legs’ squares added together. If the legs are a and b and the hypotenuse is c, then a² + b² = c².'],
['Legs of 3 and 4','Legs of 3 and 4 square to 9 and 16. Adding gives 9 + 16 = 25. The hypotenuse is the square root of that sum, 25.'],
['The missing length is 5','The square root of 25 is 5, because 5 × 5 = 25. So legs 3 and 4 give a hypotenuse of 5. A square root multiplies by itself to make the square.'],
['Ladders, braces and missing lengths','A ladder against a wall, or a diagonal brace on a corner, makes a right triangle. The theorem finds a missing length when the right angle is there and the other sides are known.']
],
check:[
['What is a right triangle?','A triangle with a right angle',['A triangle with three equal sides','A triangle whose longest side is a leg','Any triangle with a hypotenuse'],'The side opposite the right angle is the hypotenuse.'],
['What does the Pythagorean theorem say?','The square of the hypotenuse equals the sum of the squares of the legs',['The hypotenuse equals the sum of the two legs','The squares of all three sides are equal','The longest side is always 5'],'It applies to any right triangle.'],
['A right triangle has legs 3 and 4. What is the hypotenuse?','5',['7','12','25'],'The squares add to 25, and the square root of 25 is 5.'],
['When can you use the Pythagorean theorem?','Only when the triangle has a right angle',['For every triangle, including those with no right angle','Only when all three sides are equal','Only when the hypotenuse is already known'],'The theorem is a property of right triangles.']
]},
{id:'mathematics-8',title:'Infinity',steps:[
['No biggest counting number','Counting numbers run 1, 2, 3 onward, with no last one. There is no biggest number, because adding 1 always makes a larger one. Infinity means without bound.'],
['As many evens as counting numbers','Pair each counting number with an even number: 1 with 2, 2 with 4, 3 with 6. Every even number is matched. So there are as many even numbers as counting numbers.'],
['Hilbert’s hotel','Hilbert’s hotel has infinitely many rooms, all full. A new guest can stay: move room 1 to room 2, room 2 to room 3, and so on. Room 1 is then free.'],
['One step about limits','A limit is a value a sequence moves toward. Halve a length again and again, and the pieces get closer to zero. A limit can be finite even if the steps never stop.'],
['A hotel that is full and still has room','Infinity behaves unlike any ordinary count. A full hotel can take another guest, and the even numbers are not fewer than all counting numbers. That is the wonder of an endless collection.']
],
check:[
['Is there a biggest counting number?','No. Adding 1 always makes a larger counting number',['Yes, the largest even number','Yes, the last room number in Hilbert’s hotel','No, because counting stops at the largest prime'],'There is no biggest number.'],
['How do the even numbers compare with the counting numbers?','There are as many even numbers as counting numbers',['There are half as many even numbers','There are twice as many even numbers','There are more counting numbers, because odds are missing'],'Each counting number can be paired with one even number.'],
['In Hilbert’s hotel, how can a full hotel take a new guest?','Move each guest to the next room, freeing room 1',['Ask the last guest to leave, because the hotel has a last room','Put the new guest in a room that was never built','Move every guest into an even room and leave the odds empty'],'The hotel has no last room, so every guest still has a room.'],
['What is a limit?','A value that a sequence moves toward',['The biggest counting number','The number of rooms in Hilbert’s hotel','An even number paired with itself'],'Halved pieces can get closer and closer to zero.']
]}],
more:[
['Slice straight across a cone, parallel to its base. What shape do you get?','A circle',['A parabola','A hyperbola','A triangle'],'Tilting the slice gives an ellipse, then a parabola, then a hyperbola.'],
['π is about…','3.14',['2.72','1.62','4.13'],'2.72 is e and 1.62 is the golden ratio.'],
['How many faces does a cube have?','6',['8','12','4'],'It has 8 corners and 12 edges.'],
['Which of these is a prime number?','7',['9','15','21'],'A prime can be divided only by 1 and itself.'],
['What is the square root of 81?','9',['8','7','18'],'9 × 9 = 81.'],
['What is the area of a circle with radius 1?','π',['2π','1','π²'],'Area = πr², and 1² = 1.']]},

{id:'philosophy',name:'Philosophy',bay:'Reason',intro:'Big questions about knowledge, reality and how to live, and the people who asked them.',
lessons:[
{id:'philosophy-1',title:'What is philosophy?',see:'In Philosophy, open Big questions and read the main answers to one of them.',steps:[
['Love of wisdom','Philosophy comes from Greek words meaning "love of wisdom". It asks deep questions that cannot be settled just by measuring: What is real? What can we know? How should we live?'],
['Main branches','Metaphysics asks what exists. Epistemology asks what knowledge is. Ethics asks what is right and wrong. Logic studies good reasoning. Political philosophy asks how we should govern ourselves.'],
['Arguments','Philosophers use arguments: reasons, called premises, that lead to a conclusion. A good argument has true premises and a conclusion that really follows from them.'],
['Many birthplaces','Philosophy grew up in several places at about the same time. Greece, India and China all had great thinkers between about 600 and 300 BC.'],
['Thought experiments','Philosophers often test ideas with imagined situations, called thought experiments, such as Plato\'s cave or the trolley problem.']],
check:[
['The word "philosophy" means…','Love of wisdom',['Study of the stars','Rule of the wise','Fear of the unknown'],'From the Greek philo (love) and sophia (wisdom).'],
['Which branch studies right and wrong?','Ethics',['Logic','Metaphysics','Epistemology'],'Ethics asks how we should live and act.'],
['Epistemology is the study of…','Knowledge',['Money','Government','Living things'],'What can we know, and how?'],
['What is a thought experiment?','An imagined situation used to test an idea',['An experiment in a laboratory','A dream','A kind of puzzle with numbers'],'Plato\'s cave and the trolley problem are famous examples.']]},
{id:'philosophy-2',title:'Great thinkers, East and West',see:'In Philosophy, open Philosophers through time and tap Socrates, Confucius or the Buddha.',steps:[
['Socrates','Socrates, in Athens, wrote nothing down. He questioned people to show them what they did not know, and said the unexamined life is not worth living. His student Plato wrote down his conversations.'],
['Plato and Aristotle','Plato taught that the world we see is like shadows on a cave wall, and that true reality lies in perfect Forms. His student Aristotle studied everything from logic to living things, and saw virtue as a habit: a middle path between two extremes.'],
['Confucius','In China, Confucius taught that a good society rests on good character, respect and duties within families, and that rulers should lead by example.'],
['The Buddha','In India, the Buddha taught that suffering comes from craving, and that the Noble Eightfold Path leads to freedom from it.'],
['Descartes','In the 1600s, René Descartes tried to doubt everything he could. One thing he could not doubt was that he was thinking: "I think, therefore I am."']],
check:[
['Which philosopher wrote nothing down?','Socrates',['Plato','Aristotle','Descartes'],'We know him mainly through Plato\'s dialogues.'],
['Who used the allegory of the cave?','Plato',['Confucius','Aristotle','Descartes'],'The prisoners mistake shadows for reality.'],
['Who said "I think, therefore I am"?','René Descartes',['Socrates','Immanuel Kant','The Buddha'],'In Latin: cogito, ergo sum.'],
['Who taught that suffering comes from craving?','The Buddha',['Confucius','Plato','Aristotle'],'The Four Noble Truths explain this.']]},
{id:'philosophy-3',title:'Big questions',see:'In Philosophy, open Thought experiments and try the trolley problem.',steps:[
['Free will','Are our choices free, or fixed by earlier causes? Determinists say every event has a cause. Compatibilists say you are free when you act on your own reasons and nobody forces you.'],
['Mind and body','Descartes thought the mind and body are two different kinds of thing (dualism). Many philosophers today think the mind comes from the workings of the brain (physicalism).'],
['Three ways to judge right and wrong','Utilitarians such as Bentham and Mill judge actions by their results: the most happiness for the most people. Kant judged by duty: act only on rules you could want everyone to follow. Virtue ethics, from Aristotle, asks what a good person would do.'],
['The trolley problem','A runaway trolley will kill five people. You can pull a lever to send it onto a track where it will kill one. Should you? Your answer shows whether you weigh results or duties more.'],
['What is knowledge?','For a long time, knowledge was described as a true belief that you have good reason for. In 1963 Edmund Gettier showed cases where someone has a justified true belief only by luck, so something more seems to be needed.']],
check:[
['Utilitarians judge actions by…','Their results for everyone\'s happiness',['Whether they follow a rule','What tradition says','The intentions of a ruler'],'The greatest happiness for the greatest number.'],
['Kant\'s ethics is based on…','Duty and rules everyone could follow',['Pleasure','Luck','Obedience to rulers'],'He called this the categorical imperative.'],
['Dualism says that…','Mind and body are different kinds of thing',['Everything is made of numbers','There are two gods','Only the mind exists'],'Descartes is the best-known dualist.'],
['What does the trolley problem test?','Whether results or duties matter more',['How fast a trolley goes','Whether trains are safe','How memory works'],'Most people pull the lever, but feel differently about pushing someone.']]},
{id:'philosophy-4',title:'When an argument cheats',steps:[
['A reply that never meets the claim','Someone offers a reason, and the reply attacks the speaker’s character instead. The claim itself is left standing. A fair reply meets the reason that was offered, not only the person who offered it.'],
['Attacking the person','An ad hominem reply rejects a claim because of who made it. Funding, accent or temper can matter in some cases, yet they do not by themselves show that a measurement or argument is wrong.'],
['Only two doors','A false dilemma says there are only two choices when more exist. “Either we ban the plan or we do nothing” hides middle paths, such as trying it in one place first.'],
['One step, then disaster','A slippery slope claims that one small step must lead to disaster, without showing why later steps would follow. The cheat is treating the slide as certain with no evidence.'],
['The claim left unanswered','These cheats turn up in adverts, comment threads and political speeches. Naming the move helps you ask whether the claim was actually answered, or only the speaker, the options, or a feared ending.']
],
check:[
['What is an ad hominem reply?','A reply that attacks the person instead of the claim',['A reply that offers a second reason for the claim','A reply that lists every possible choice','A reply that shows why one step leads to the next'],'The claim can still be true even if the speaker is disliked.'],
['What is a false dilemma?','Treating a choice as if only two options exist',['Attacking the speaker’s character','Claiming one step must lead to disaster','Offering a reason that really supports the claim'],'Middle paths are left out, so the choice looks forced.'],
['What makes a slippery-slope claim a cheat?','It treats later disaster as certain without showing the steps',['It names a real risk and gives evidence for each step','It answers the claim instead of the speaker','It lists more than two possible choices'],'A slope can be real, but the slide has to be shown, not only feared.'],
['Why does naming a fallacy help in daily argument?','You can ask whether the claim was actually answered',['You can ignore every claim made by a disliked speaker','You can treat every warning of a later risk as false','You can accept a choice that offers only two options'],'The point is to see whether the reason was met, not only whether the reply sounded sharp.']
]},
{id:'philosophy-5',title:'The butterfly dream',see:'In Philosophy, open Thought experiments and try The butterfly dream.',steps:[
['Waking, and not quite sure','Zhuangzi dreamt he was a butterfly, then woke and wondered whether he was a butterfly now dreaming he was Zhuangzi. The puzzle asks how you know this waking moment is not another dream.'],
['A dream that feels ordinary','Inside a dream, the room can look solid and the people can speak. Waking later shows the difference. Until then, the dreamer has no inner sign that settles the matter.'],
['Doubt as a tool','René Descartes used a stronger doubt: a powerful deceiver could fake every sight and sound. He still found one thing he could not doubt, that he was thinking. Scepticism asks how far doubt should go.'],
['Other answers to the same worry','Some sceptics, such as Pyrrho, said that when claims clash, suspending judgement can bring calm. Others say daily life still needs trust in the senses, even if certainty is rare.'],
['Checking a vivid impression','The butterfly dream turns up whenever a memory, a photo or a news clip feels certain. Asking what would show you were wrong is a practical habit, even if you still have to act today.']
],
check:[
['What did Zhuangzi wonder after dreaming he was a butterfly?','Whether he was a butterfly now dreaming he was Zhuangzi',['Whether butterflies can remember being people','Whether Descartes had already solved the puzzle','Whether waking life is always a dream'],'The story loosens the certainty that waking life is the only real state.'],
['Why is a dream hard to rule out from the inside?','A dream can feel solid until waking shows the difference',['Dreams never include rooms, people or speech','Waking always feels less real than dreaming','Descartes proved that dreams cannot happen'],'The dreamer has no inner sign that settles the matter before waking.'],
['What could Descartes not doubt?','That he was thinking',['That every sight was exactly as it seemed','That a deceiver was impossible','That Zhuangzi’s dream was real'],'Even if a deceiver faked the world, the thinking itself remained.'],
['What is a practical use of this puzzle?','Asking what would show that a vivid impression is wrong',['Treating every news clip as a dream and ignoring it','Suspending every judgement and never acting','Trusting any memory that feels completely certain'],'The habit is to look for a check, not to stop living in the world.']
]},
{id:'philosophy-6',title:'Is this still the same ship?',see:'In Philosophy, open Thought experiments and try The ship of Theseus, then The floating man.',steps:[
['Planks replaced one by one','A wooden ship has every plank replaced over years. The shape and the name stay. The puzzle asks whether it is still the same ship, or a new one wearing an old name.'],
['A second ship from the old planks','Thomas Hobbes added a twist. If the old planks are rebuilt into a second ship, which one is the original? Sameness might follow the form, the material, or the unbroken history.'],
['The self under the same question','The Buddha taught that there is no permanent self: a person is a changing stream of body, feeling and thought. The ship puzzle asks what, if anything, stays the same in you.'],
['Knowing yourself without the senses','Ibn Sina imagined a person created in mid-air, with no sight, touch or sound. He argued that the person would still know they exist, so the self is known without the senses.'],
['A name that outlasts the parts','People replace habits, jobs and even memories, yet keep a name. The ship puzzle is why a repaired bicycle, a rebuilt house, or a changed friend can still feel like the same thing, or not.']
],
check:[
['What is the ship of Theseus puzzle?','Whether a ship stays the same after every plank is replaced',['Whether a ship can sail without any planks','Whether Hobbes built the first Greek ship','Whether a name can exist without an object'],'The form and the name continue while the material changes.'],
['What twist did Hobbes add?','The old planks are rebuilt into a second ship',['Every plank is painted but never replaced','The ship is copied in metal, not wood','The ship is renamed and left unrepaired'],'Now two ships compete for the title of the original.'],
['What did the Buddha teach about the self?','There is no permanent self; a person is a changing stream',['The self is the ship’s unbroken wooden planks','The self is known only by floating without senses','The self stays exactly the same while the body changes'],'Body, feeling and thought keep changing, with no unchanging owner behind them.'],
['What did Ibn Sina’s floating man argue?','The self can know that it exists without the senses',['A ship stays the same only if no plank is replaced','A person cannot exist without sight and touch','The Buddha’s no-self is the same as a repaired ship'],'Even without sensation, he thought you would still know that you exist.']
]},
{id:'philosophy-7',title:'Can a machine understand?',see:'In Philosophy, open Thought experiments and try The Chinese room.',steps:[
['Answers that look fluent','A program can return a well-formed reply in a language it was never taught to speak. The puzzle is whether matching the right output is the same as understanding the words.'],
['A rule book in a locked room','John Searle imagined a person who follows a rule book to answer Chinese questions without understanding Chinese. The replies look perfect. Searle argued that running rules is not the same as grasping meaning.'],
['The imitation game','In 1950 Alan Turing asked whether a machine’s typed conversation could pass as a person’s. If judges cannot tell them apart, he suggested, we should say the machine thinks.'],
['What remains disputed','Some philosophers say understanding is the right pattern of inputs and outputs, whatever it is made of. Others say felt meaning is missing from rules alone. The argument is still open.'],
['Chat windows and confident replies','A fluent answer on a screen can hide a process that never grasped the question. Asking whether the system understands, or only matches patterns, is now an everyday check.']
],
check:[
['What does Searle’s Chinese room claim?','Following rules to answer in Chinese is not the same as understanding Chinese',['A person in a room cannot follow a written rule book','Any fluent reply proves that the speaker understands','Turing showed that machines already understand Chinese'],'The replies can look right while the person inside understands nothing of the language.'],
['What did Turing’s imitation game ask?','Whether a machine’s typed conversation could pass as a person’s',['Whether a person could translate Chinese without a rule book','Whether understanding requires a biological brain','Whether Searle’s room was built in 1950'],'If judges cannot tell the replies apart, Turing suggested we should say the machine thinks.'],
['What is still disputed about machine understanding?','Whether the right outputs are enough, or felt meaning is also needed',['Whether Searle wrote his argument before Turing’s paper','Whether Chinese is harder to type than English','Whether a rule book can contain any symbols at all'],'Functionalists stress the pattern of inputs and outputs; critics say meaning is more than that pattern.'],
['Why does the Chinese room matter now?','A fluent reply can come from a process that never grasped the question',['Every chat program has already been shown to understand','Turing proved that no machine can hold a typed conversation','Searle showed that rule books cannot produce correct answers'],'The everyday check is whether the system understands, or only matches patterns.']
]},
{id:'philosophy-8',title:'Choosing rules in the dark',see:'In Philosophy, open Thought experiments and try The veil of ignorance.',steps:[
['Designing a society from scratch','You must choose the rules of a society before you know whether you will be rich or poor, healthy or ill. John Rawls called that starting point the veil of ignorance.'],
['What Rawls thought you would choose','Behind the veil, he argued, people would protect basic liberties for everyone. They would also allow inequalities only if those inequalities helped the worst-off, not only the already comfortable.'],
['A different test of fairness','Some critics say justice is about what people are entitled to keep, not about a pattern chosen in the dark. Others say care for particular people matters more than abstract rules. The dispute is live.'],
['A child at the water’s edge','Peter Singer asked why you would ruin your shoes to save a nearby child, yet feel less pull toward a child dying far away. Distance, he argued, does not by itself change that duty.'],
['A rule you might have to live under','The veil is a habit you can try on a queue, a tax or a school rule. Ask whether you would still accept it without knowing which place in the line you would occupy.']
],
check:[
['What is Rawls’s veil of ignorance?','Choosing social rules without knowing your own place in society',['Choosing rules only after you know you will be rich','A ban on asking any question about justice','Singer’s test of helping a child who is far away'],'The veil hides wealth, health and talent so the choice is not tilted toward yourself.'],
['What did Rawls think people behind the veil would protect?','Basic liberties for everyone, and help for the worst-off',['The greatest wealth for those who already have most','Liberty only for people who pass a talent test','The right of rulers to ignore anyone’s basic liberty'],'Inequalities would be allowed only if they improved the position of the worst-off.'],
['What is one criticism of Rawls’s picture of justice?','Justice may be about entitlements, not a pattern chosen in the dark',['Rawls never wrote about liberty or the worst-off','The veil of ignorance was invented by Peter Singer','Behind the veil, people already know their wealth'],'Critics such as Robert Nozick stress what people may keep, not a chosen social pattern.'],
['What did Singer’s drowning-child case ask?','Whether distance alone changes the duty to help someone in danger',['Whether Rawls’s veil should hide a child’s shoes','Whether a nearby rescue is always less urgent','Whether justice is only about keeping entitlements'],'He argued that being far away does not by itself remove the reason to help.']
]}],
more:[
['Who was Aristotle\'s teacher?','Plato',['Socrates','Pythagoras','Confucius'],'Plato\'s own teacher was Socrates.'],
['Who wrote the Critique of Pure Reason?','Immanuel Kant',['David Hume','John Locke','Friedrich Nietzsche'],'Published in 1781.'],
['Which branch of philosophy studies what exists?','Metaphysics',['Ethics','Logic','Aesthetics'],'For example: Is the mind separate from the body?'],
['Who said "God is dead"?','Friedrich Nietzsche',['Karl Marx','Søren Kierkegaard','Jean-Paul Sartre'],'He meant that belief in God was fading from European culture.'],
['Virtue ethics goes back mainly to…','Aristotle',['Bentham','Kant','Descartes'],'It asks what kind of person we should become.'],
['John Stuart Mill is best known as a…','Utilitarian',['Rationalist','Stoic','Existentialist'],'He developed Bentham\'s ideas.']]},

{id:'history',name:'History',bay:'Society',intro:'How to read time, the great empires and the turning points of the past.',
lessons:[
{id:'history-1',title:'Reading time',see:'In History, open the timeline and compare when empires rose and fell.',steps:[
['BC and AD','Dates before year 1 are BC (or BCE). Dates after are AD (or CE). There is no year zero: 1 BC is followed directly by AD 1.'],
['Centuries','A century is 100 years. The 1800s are the 19th century: the century number is one more than the hundreds.'],
['Sources','Primary sources come from the time itself: letters, coins, photos, diaries. Secondary sources are written later by historians who study them.'],
['Big eras','Historians often talk of prehistory (before writing), the ancient world, the medieval period (about 500 to 1500), the early modern period and the modern age.'],
['The first writing','Writing first developed in Mesopotamia, in what is now Iraq, about 3200 BC. It is called cuneiform and was pressed into clay tablets.']],
check:[
['Most of the years 1900 to 1999 are in which century?','The 20th century',['The 19th century','The 21st century','The 1900th century'],'One more than the hundreds: 19 + 1 = 20.'],
['A diary written in 1850 is a…','Primary source',['Secondary source','Myth','Textbook'],'It comes from the time itself.'],
['Where did writing first develop?','Mesopotamia',['Ancient Greece','Britain','Japan'],'Cuneiform, about 3200 BC.'],
['Which year comes straight after 1 BC?','AD 1',['Year 0','AD 2','2 BC'],'There is no year zero.']]},
{id:'history-2',title:'Empires',see:'In History, jump to an empire such as Rome or the Mongols.',steps:[
['What is an empire?','An empire is one power ruling over many lands and peoples.'],
['Rome','The Roman Empire reached its greatest size in AD 117, around the whole Mediterranean. The western half fell in 476. The eastern half, the Byzantine Empire, lasted until 1453.'],
['The Mongols','In the 1200s, Genghis Khan and his successors built the Mongol Empire, the largest empire of connected land in history.'],
['The British Empire','By the 1920s the British Empire was the largest empire ever, covering about a quarter of the world\'s land.'],
['How empires end','Empires end through war, revolt and overstretch. After the Second World War, many colonies won independence, including India in 1947 and most of Africa by the 1960s.']],
check:[
['Which was the largest empire of connected land?','The Mongol Empire',['The Roman Empire','The Inca Empire','The Ottoman Empire'],'It stretched from Korea to Eastern Europe.'],
['Who founded the Mongol Empire?','Genghis Khan',['Kublai Khan','Julius Caesar','Alexander the Great'],'Kublai Khan was his grandson.'],
['When did India gain independence?','1947',['1857','1914','1969'],'India and Pakistan became independent on 14 and 15 August 1947.'],
['When did the Eastern Roman (Byzantine) Empire end?','1453',['476','1066','1789'],'Constantinople fell to the Ottomans.']]},
{id:'history-3',title:'Turning points',see:'In History, play the borders in sequence from 2000 BC to today.',steps:[
['Farming','Farming began around 10,000 BC in the Fertile Crescent of the Middle East. People settled down, and villages grew into the first cities.'],
['Printing','Johannes Gutenberg built a printing press with movable type in Mainz, Germany, around 1450. Books became cheap and ideas spread fast.'],
['Industry','The Industrial Revolution began in Britain in the late 1700s. Steam engines and factories changed how people lived and worked.'],
['World wars','The First World War lasted from 1914 to 1918. The Second World War, from 1939 to 1945, was the deadliest war in history.'],
['After 1945','The United Nations was founded in 1945. The Cold War between the United States and the Soviet Union followed. The Berlin Wall fell in 1989, and the Soviet Union broke up in 1991.']],
check:[
['Who built the printing press with movable type in Europe?','Johannes Gutenberg',['Leonardo da Vinci','Isaac Newton','Martin Luther'],'Around 1450, in Mainz.'],
['Where did the Industrial Revolution begin?','Britain',['China','The United States','France'],'In the late 1700s.'],
['When was the Second World War?','1939 to 1945',['1914 to 1918','1950 to 1953','1899 to 1902'],'1914 to 1918 was the First World War.'],
['When did the Berlin Wall fall?','1989',['1961','1945','2001'],'It had divided the city since 1961.']]},
{id:'history-4',title:'Roads of silk and monsoon seas',see:'In History, open Timeline of empires and tap the Han dynasty.',steps:[
['A bolt of silk far from its looms','Chinese silk turned up in markets far from the workshops that wove it. The Silk Road was a chain of caravan tracks linking China, Central Asia, Persia and the Mediterranean.'],
['Middlemen, not one long journey','Few travellers crossed the whole route. Goods changed hands at oases and cities, so silk might pass through many merchants. Wool, gold and silver often travelled the other way.'],
['Winds that reverse with the season','Indian Ocean sailors used monsoon winds that reverse with the season. A ship could leave East Africa or Arabia, trade in India, and return when the wind turned.'],
['Ideas travelled with the cargo','Buddhism spread from India into China along these links, and later merchants carried other faiths as well. Paper, spices and stories moved with the goods. Disease could travel the same paths.'],
['A spice on a modern shelf','Cinnamon, pepper and silk still arrive after long journeys, now by container ship. The old routes explain why a kitchen cupboard can hold flavours that once crossed deserts and monsoon seas.']
],
check:[
['What was the Silk Road?','A chain of caravan routes linking China with lands to the west',['A single paved highway built by the Roman Empire','A sea route that used only the Atlantic Ocean','One continuous road that merchants travelled from end to end'],'It was a network of tracks, not one continuous road.'],
['How did most Silk Road goods travel?','They changed hands among middlemen at towns and oases',['One merchant carried each load from China to Rome','They moved only by river boat inside China','Camel trains crossed the whole route without stopping to trade'],'Few people crossed the whole route themselves.'],
['What helped Indian Ocean sailors make return voyages?','Monsoon winds that reverse with the season',['Ice that closed the sea for half the year','A canal cut between Africa and India','Steady winds that blew the same way all year'],'Ships could sail out on one wind and home on the opposite wind.'],
['What besides goods moved along these routes?','Ideas, faiths and sometimes disease',['Only silk, with no other cargo at all','Only gold heading east from Rome','Only maps drawn by European printers'],'Buddhism, for example, spread from India into China along these links.']
]},
{id:'history-5',title:'Gold, salt and a city of books',see:'In History, open Timeline of empires and tap the Mali Empire.',steps:[
['A caravan crossing the Sahara','Camels carry salt south and gold north across a desert that looks empty from the air. For centuries that exchange tied West African kingdoms to markets in North Africa and beyond.'],
['Mali and its founder','The Mali Empire was founded by Sundiata Keita around 1235. It grew rich on gold and on control of Saharan trade. Its power rested on gold and on those trade routes.'],
['A pilgrimage that spread gold','In 1324 Mansa Musa, ruler of Mali, travelled to Mecca. Writers of the time described the gold he gave away. The journey made Mali famous far beyond West Africa.'],
['Timbuktu and written learning','Timbuktu became a centre of Islamic learning, with mosques, teachers and manuscript books. Trade wealth paid for scholarship as well as for palaces and armies.'],
['A city whose books still travel','Salt and gold built cities whose names still appear on maps and in family histories. Timbuktu’s manuscripts are a reminder that medieval wealth and learning were not only a European story.']
],
check:[
['What two goods were central to Saharan trade?','Salt and gold',['Silk and porcelain','Timber and furs','Coffee and tea'],'Salt often travelled south and gold north across the desert.'],
['Who founded the Mali Empire?','Sundiata Keita',['Mansa Musa','Askia Muhammad','Ibn Battuta'],'He founded it around 1235.'],
['Why is Mansa Musa’s journey of 1324 remembered?','His pilgrimage to Mecca spread Mali’s fame and gold',['He opened the first European university','He conquered the Inca Empire','He mapped the Indian Ocean monsoons'],'Writers described the gold he gave away on that journey.'],
['What was Timbuktu known for in Mali’s golden age?','Islamic learning, mosques and manuscript books',['A port for Indian Ocean spice ships','The capital of the Songhai salt mines only','A fortress built by Portuguese traders'],'Trade wealth paid for teachers and books as well as for palaces.']
]},
{id:'history-6',title:'The Black Death',steps:[
['A ship arriving with sickness aboard','In 1347 plague reached Mediterranean ports, and within a few years it tore through Europe. People later called this outbreak the Black Death. Towns closed gates, and ordinary work stopped.'],
['What historians agree the cause was','The Black Death is widely believed to have been plague caused by the bacterium Yersinia pestis. Fleas and rats helped spread it, though historians still discuss the exact paths of infection.'],
['How far it reached','Britannica estimates that about 25 million people died in Europe in those years. The same pandemic also struck parts of the Middle East and North Africa. Death tolls outside Europe are less securely counted.'],
['Wages, land and fear','With fewer workers, some labourers could demand higher pay, and some landowners struggled to find hands. Fear also fed attacks on minorities. Those social effects are clearer in some places than in others.'],
['A street emptied of ordinary noise','The Black Death shows how a disease can remake prices, faith and power, not only health. Later outbreaks returned for centuries, which is why plague still appears in local records and old graveyards.']
],
check:[
['When did the Black Death ravage Europe?','Between 1347 and 1351',['Between 1066 and 1087','Between 1492 and 1500','Between 1914 and 1918'],'It reached Mediterranean ports in 1347 and spread quickly.'],
['What is the Black Death widely believed to have been?','Plague caused by the bacterium Yersinia pestis',['A famine caused only by failed harvests','A war between Mediterranean city-states','Influenza brought only from the Americas'],'Modern genetic work supports plague as the cause.'],
['About how many people does Britannica estimate died in Europe?','About 25 million',['About 25 thousand','About 2.5 million','About 250 million'],'That figure is for Europe in 1347 to 1351; other regions are less securely counted.'],
['What was one social effect where workers became scarce?','Some labourers could demand higher pay',['Wages fell because workers were easier to replace','Landowners suddenly had more workers than before','Trade stopped and never recovered'],'Fewer workers could strengthen the bargaining power of those who survived.']
]},
{id:'history-7',title:'Plants, animals and a changed world',see:'In History, open Timeline of empires and tap the Spanish Empire.',steps:[
['A tomato that was once unknown in Italy','Tomatoes, potatoes and maize now sit in kitchens far from the Americas. After 1492, plants, animals and diseases crossed the Atlantic in both directions. Historians call that movement the Columbian Exchange.'],
['What left the Americas','Maize, potatoes, cassava, tomatoes and chilli peppers spread to Europe, Africa and Asia. In time those crops fed growing populations. Turkey also crossed from the Americas to other continents.'],
['What arrived in the Americas','Horses, cattle, pigs, wheat and sugar cane arrived with Europeans. Horses changed hunting, travel and war on the American plains. New farm animals remade landscapes that had never held them.'],
['Disease, conquest and disputed numbers','Smallpox and other Old World diseases caused catastrophic deaths among Native Americans, who had no earlier immunity. Historians agree the collapse was huge. They still dispute the exact population figures.'],
['A meal that is already a world map','A plate with potato, chilli or maize is evidence of that exchange. So is a paddock of cattle in the Americas. Food and landscapes still carry that crossing.']
],
check:[
['What was the Columbian Exchange?','The transfer of plants, animals and diseases between the Americas and other continents after 1492',['A trade in silk between China and Rome','A Saharan exchange of salt and gold','A monsoon trade only within the Indian Ocean'],'It began with Columbus’s voyages and continued for centuries.'],
['Which crops moved from the Americas to other continents?','Maize, potatoes and tomatoes',['Wheat, rice and barley only','Olives, grapes and dates only','Tea, coffee and sugar cane only'],'Those American crops later became staples in many other lands.'],
['Which animal from Europe changed life on the American plains?','The horse',['The camel','The elephant','The water buffalo'],'Horses changed hunting, travel and warfare.'],
['What do historians agree about Old World diseases in the Americas?','They caused catastrophic deaths among Native Americans',['They had no effect because immunity already existed','They arrived only after the year 1800','They killed only European settlers, not Native peoples'],'The scale of the collapse is agreed; the exact population figures are still disputed.']
]},
{id:'history-8',title:'Flags raised after empire',see:'In History, set the world map to 1945, then step forward to 1960.',steps:[
['A midnight handover of power','In August 1947 British rule ended in South Asia. India and Pakistan became independent, and the partition that split Punjab and Bengal drove millions from their homes. Freedom and mass flight arrived together.'],
['Ghana and a first in sub-Saharan Africa','On 6 March 1957 the Gold Coast became independent Ghana, led by Kwame Nkrumah. It was the first colony in sub-Saharan Africa to win independence from European rule, and other African colonies watched closely.'],
['A year of many new states','In 1960 a wave of African colonies became independent, including Nigeria, Senegal and many French territories. Historians often call 1960 the Year of Africa. The new flags did not all bring the same politics afterwards.'],
['What independence did and did not settle','Independence ended formal colonial rule. Borders drawn in Europe, unpaid debts and Cold War pressure still shaped the new states. People disagree about how far economic dependence outlasted the flag change.'],
['A map that keeps changing colour','On a classroom globe, many African and Asian countries show independence dates after 1945. Those dates explain national holidays, museum labels and family stories of a first passport issued under a new flag.']
],
check:[
['When did India and Pakistan become independent?','August 1947',['August 1914','March 1957','January 1960'],'British rule ended at the partition of British India.'],
['When did Ghana become independent?','6 March 1957',['15 August 1947','1 October 1960','26 January 1950'],'The Gold Coast became the independent state of Ghana.'],
['What is meant by the Year of Africa?','1960, when many African colonies became independent',['1945, when the United Nations was founded','1957, when only Ghana became independent','1994, when South Africa held its first universal election'],'A wave of colonies, especially French territories, won independence that year.'],
['What did formal independence not automatically settle?','Economic dependence, inherited borders and outside pressure',['The date of the independence ceremony itself','The raising of a new national flag','The end of formal colonial rule'],'People still disagree about how far those pressures outlasted the change of flag.']
]}],
more:[
['Who was the first Roman emperor?','Augustus',['Julius Caesar','Nero','Constantine'],'Julius Caesar was a dictator, never emperor.'],
['Which civilisation built Machu Picchu?','The Inca',['The Aztecs','The Maya','The Romans'],'High in the Andes of Peru, in the 1400s.'],
['The pyramids of Giza were built as…','Tombs for pharaohs',['Temples for the Sun','Grain stores','Lookout towers'],'They are about 4,500 years old.'],
['In what year did Columbus first reach the Americas?','1492',['1066','1588','1776'],'He landed in the Bahamas.'],
['When did the French Revolution begin?','1789',['1689','1848','1917'],'1917 was the Russian Revolution.'],
['Who was the first person to walk on the Moon?','Neil Armstrong',['Yuri Gagarin','Buzz Aldrin','John Glenn'],'In July 1969. Gagarin was the first person in space.']]},

{id:'economics',name:'Economics',bay:'Society',intro:'Choices, markets, money and the whole economy.',
lessons:[
{id:'economics-1',title:'Scarcity and choice',see:'In Economics, open the economists timeline and tap David Ricardo.',steps:[
['Limited means, endless wants','Economics studies how people use limited resources. Our wants are endless, but time, money, land and labour are scarce, so we have to choose.'],
['Opportunity cost','The real cost of a choice is the next best thing you give up. An hour spent studying costs the hour you could have spent working or resting.'],
['Incentives','Incentives are rewards and penalties that change what people do: a sale price, a fine, a bonus.'],
['Why trade helps','Trade can make both sides better off when each focuses on what it does relatively best. David Ricardo called this comparative advantage.'],
['Small and large','Microeconomics studies people, firms and single markets. Macroeconomics studies the whole economy: growth, jobs and prices.']],
check:[
['What is opportunity cost?','The next best thing you give up',['The price on the label','The cost of borrowing','A tax'],'Every choice has one.'],
['Who described comparative advantage?','David Ricardo',['Adam Smith','Karl Marx','John Maynard Keynes'],'In 1817.'],
['Macroeconomics studies…','The whole economy',['One shop','One family','Only money'],'Growth, unemployment and inflation.'],
['Scarcity means…','Resources are limited compared with wants',['Everything is free','Prices never change','There is too much money'],'So we have to make choices.']]},
{id:'economics-2',title:'Supply and demand',see:'In Economics, open Supply and demand and shift the curves for coffee.',steps:[
['Demand','Demand is how much buyers want at each price. When the price goes up, people usually buy less.'],
['Supply','Supply is how much sellers will offer at each price. When the price goes up, sellers usually offer more.'],
['Where they meet','The market price settles where supply meets demand. This is the equilibrium.'],
['Shifts','A frost destroys coffee crops, so supply falls and the price rises. A new craze for coffee raises demand, and the price rises too.'],
['The invisible hand','In The Wealth of Nations (1776), Adam Smith argued that people pursuing their own interest through trade can, like an "invisible hand", produce results that serve society.']],
check:[
['When the price rises, the amount people buy usually…','Falls',['Rises','Stays the same','Doubles'],'This is the law of demand.'],
['A frost destroys coffee crops. What happens to the price of coffee?','It rises',['It falls','It stays the same','It becomes zero'],'Less supply at the same demand pushes the price up.'],
['What is the equilibrium price?','The price where supply equals demand',['The highest possible price','The price set by law','The price last year'],'There is no shortage and no surplus.'],
['Who wrote The Wealth of Nations?','Adam Smith',['Karl Marx','David Ricardo','Milton Friedman'],'Published in 1776.']]},
{id:'economics-3',title:'Money and the whole economy',see:'In Economics, scrub the income globe from 1820 to today.',steps:[
['What money does','Money does three jobs: it is a medium of exchange (you can swap it for things), a unit of account (it measures value) and a store of value (you can save it).'],
['Inflation','Inflation is a general rise in prices, so money buys less over time. Many central banks aim for about 2% a year.'],
['GDP','Gross domestic product (GDP) is the total value of the goods and services a country produces in a year. GDP per person is a rough measure of average income.'],
['Interest rates','Central banks, such as the US Federal Reserve and the Bank of England, set interest rates. Higher rates cool spending and inflation; lower rates encourage borrowing and spending.'],
['Two famous views','John Maynard Keynes argued that in a slump governments can spend to boost demand. Milton Friedman argued that the amount of money in the economy matters most for inflation.']],
check:[
['What is inflation?','A general rise in prices',['A fall in prices','A rise in wages only','Printing coins'],'Money buys less as prices rise.'],
['What does GDP measure?','The total value of goods and services a country produces',['The amount of money in banks','The number of people with jobs','A country\'s debt'],'Usually measured over a year.'],
['To cool inflation, a central bank usually…','Raises interest rates',['Lowers interest rates','Prints more money','Cuts taxes'],'Borrowing becomes dearer, so spending slows.'],
['Who argued that governments should spend more in a slump?','John Maynard Keynes',['Adam Smith','Milton Friedman','Friedrich Hayek'],'In The General Theory (1936).']]},
{id:'economics-4',title:'Elasticity',see:'In Economics, open Supply and demand and choose Frost destroys coffee crops.',steps:[
['How much, not only which way','If you have been away: demand is how much buyers want at each price, supply is how much sellers offer, and price settles where they meet. Lesson 1 set out scarcity and choice. Lesson 2 said a higher price usually means people buy less. Lesson 3 followed money and the whole economy. They did not say how much quantity changes. Elasticity measures responsiveness: the percentage change in one quantity divided by the percentage change in another. Small and large responses can both obey the law of demand.'],
['Price elasticity of demand','The price elasticity of demand is the percentage change in quantity demanded divided by the percentage change in price. The raw figure is negative, because the two move opposite ways. Economists usually report the size without the minus sign. Above 1, demand is elastic. Below 1, it is inelastic. At 1, it is unit elastic. Price elasticity of supply is that ratio for quantity supplied. Alfred Marshall set out the demand measure in Principles of Economics in 1890. He wrote that elasticity is one if "a fall of one per cent. in price will increase the sales by one per cent."'],
['A worked example','These café figures are invented for the arithmetic. Price rises from $4 to $5, and sales fall from 100 cups a day to 80. From the starting values, price rose 25 per cent and quantity fell 20 per cent, so elasticity looks like 0.80. Going back the other way gives a different figure. The midpoint method divides each change by the average of the old and new values. Quantity changes by 20 on an average of 90, about 22.2 per cent. Price changes by $1 on an average of $4.50, also about 22.2 per cent. Elasticity is 1.0 either way.'],
['Slope is not elasticity','A common mistake is to treat slope as elasticity. Slope is the change in price over the change in quantity, in units such as dollars per cup. Elasticity uses percentages, so it has no units. On a straight line the slope can stay fixed while elasticity changes. Near the top, price is high and quantity is low, so the same change in cups is a large percentage. Demand then looks more elastic. OpenStax Principles of Economics 3e shows elasticity 0.45 between one pair of points and 1.47 between another on one straight curve, slope unchanged.'],
['Why demand is more or less elastic','Demand is more elastic with close substitutes, a large share of spending, or time to adjust. It is less elastic for a necessity with few substitutes. A substitute is a good a buyer can use instead. Tea can stand in for coffee for some drinkers, so demand for each is more elastic than demand for a medicine with no substitute. The short run is a period in which at least one choice is fixed. The long run is long enough for those choices to change. Demand is often less elastic in the short run than in the long run.'],
['Why coffee supply is slow','Supply is inelastic when sellers cannot quickly offer more. The Food and Agriculture Organization notes that a coffee tree first flowers in its third year, and that production is profitable only from the fifth year. A higher price this season cannot create a mature tree next month. After frost kills trees, the missing crop cannot be replaced within the same harvest. Over several years farmers can plant, and supply can respond.'],
['Brazil, 17 July 1975','On 17 July 1975 frost hit Brazil\'s coffee trees. The US General Accounting Office, in Coffee: Production and Marketing Systems, says Brazil\'s next crop fell from 23 million bags of 60 kilograms to 9.6 million bags, and that the US import price of green coffee rose from about 55 cents a pound to $3.40 by mid-April 1977, then fell to $1.96 by the end of July. A 1981 GATT note gives the International Coffee Organization indicator price as 142 cents a pound in 1976 and 256 cents in 1977. USDA figures put US coffee availability at 12.5 pounds per person in 1976 and 9.4 pounds in 1977. Quantity fell by about a quarter while that indicator price rose by about 80 per cent. The GAO, writing while prices were still high, judged that demand had barely moved. The 1977 fall was real, yet far smaller than the price rise. The episode illustrates inelastic demand. It does not by itself measure elasticity.'],
['Revenue, and who bears a tax','Total revenue is price times quantity sold. If demand is inelastic, a higher price cuts quantity by a smaller percentage, so revenue rises. If demand is elastic, revenue falls. If demand is unit elastic, revenue stays the same. Tax incidence is how a tax is split between buyers and sellers. The less elastic side bears more of it, because that side cannot easily walk away. With inelastic demand and more elastic supply, buyers pay most of the tax through a higher price.'],
['Where estimates disagree','Published coffee elasticities differ. OpenStax puts the elasticity at about 0.3. Takamasa Akiyama and Ronald C. Duncan, in 1982, estimated the current-year world price elasticity of import demand at about -0.19. Takamasa Akiyama and Panayotis Varangis, in 1990, estimated -0.33 for 1968 to 1986. Petrol estimates also spread. Havránek and co-authors report that Molly Espey\'s 1998 survey found averages near -0.26 and -0.58. Tomáš Havránek, Zuzana Iršová and Karel Janda argued in 2012 that published petrol elasticities are biased upward, and after correction put the averages near -0.09 and -0.31. Treat a published elasticity as an estimate for one place, period and method.']
],
check:[
['What does price elasticity of demand measure?','How much quantity demanded changes, in percentage terms, when price changes',['The slope of the demand curve in dollars per cup','Whether the market price is above or below equilibrium','How much income changes when the price of coffee changes'],'Price elasticity of demand is the percentage change in quantity demanded divided by the percentage change in price. It measures responsiveness, not the slope in ordinary units.'],
['In the midpoint example, price rises from $4 to $5 and sales fall from 100 cups to 80. What is the elasticity?','1.0',['0.80','0.20','1.25'],'Each change is about 22.2 per cent of the average of the old and new values, and 22.2 divided by 22.2 is 1.0. Using the starting values alone gives 0.80, which depends on the direction of the move.'],
['Why is it a mistake to read elasticity from the slope of a straight demand curve?','Slope stays the same along the line, while elasticity changes from point to point',['Slope and elasticity are the same calculation in different units','A straight demand curve always has elasticity equal to 1','Elasticity is measured in dollars, and slope is a percentage'],'Slope is a change in price over a change in quantity. Elasticity uses percentage changes, which depend on the price and quantity at that point on the curve.'],
['Why can coffee supply not rise quickly after frost destroys trees?','A new coffee tree takes years before it produces a crop',['Coffee demand becomes perfectly elastic after a frost','Farmers can plant and harvest a full crop within one month','The midpoint method does not apply to farm goods'],'Coffee trees first flower in the third year, and production is profitable only from the fifth year, so short-run supply is inelastic.'],
['US coffee availability fell by about a quarter from 1976 to 1977, while the ICO indicator price rose by about 80 per cent. What does that pattern illustrate?','Demand was inelastic: quantity moved, but by much less than price',['Demand was elastic: quantity moved by more than price','Supply was perfectly elastic, so price could not change','The frost raised demand and left supply unchanged'],'Inelastic demand means the percentage change in quantity is smaller than the percentage change in price. The frost cut supply; the episode illustrates that pattern without, by itself, measuring elasticity.'],
['If demand is inelastic, what happens to total revenue when the price rises?','Total revenue rises',['Total revenue falls','Total revenue stays the same','Total revenue becomes zero'],'Total revenue is price times quantity. With inelastic demand, quantity falls by a smaller percentage than price rises, so revenue rises.'],
['When demand is inelastic and supply is more elastic, who bears most of a tax on the good?','Buyers, through a higher price',['Sellers, through a lower price received','Buyers and sellers equally, whatever the elasticities','Neither side, because the tax changes only the quantity'],'Tax incidence falls more heavily on the less elastic side. Buyers with inelastic demand cannot easily cut back, so they pay most of the tax in a higher price.']
]},
{id:'economics-5',title:'The same basket, a higher bill',steps:[
['A trolley that costs more than last year','You buy the same milk, bread and fuel, and the bill is higher. Inflation is a rise in the general level of prices, not a jump in one special item.'],
['A basket, not a single receipt','Australia’s main measure is the Consumer Price Index, or CPI. The Bureau of Statistics prices a basket of goods and services that households buy, then tracks how the cost of that basket changes.'],
['Why one price can jump alone','A cyclone can wreck a banana crop and send banana prices soaring for a while. That spike is real, but it is not prices rising across the whole basket.'],
['A target, and a limit of the measure','The Reserve Bank aims for yearly CPI inflation between 2 and 3 per cent. The CPI prices goods in the capital cities, so costs outside those cities may not show up.'],
['Your pay rise may not be a real gain','If wages rise by less than prices, you can buy less even when the payslip number is bigger. Compare a pay rise with the latest CPI before you call it a gain.']
],
check:[
['What is inflation?','A rise in the general level of prices',['A rise in one shop’s prices only','A fall in wages','A rise in unemployment'],'It means money buys less than before.'],
['What does Australia’s CPI track?','The cost of a basket of goods and services households buy',['Only the price of fuel','Only rents in one suburb','The Reserve Bank cash rate'],'The Bureau of Statistics publishes the CPI.'],
['What is Australia’s inflation target?','Yearly CPI inflation between 2 and 3 per cent',['Zero inflation every month','Inflation of 10 per cent','A fixed price for bread'],'The Reserve Bank and the Government agreed that range.'],
['Why might the CPI miss one household’s costs?','It prices goods in the capital cities',['It ignores food and fuel','It is set by each supermarket','It measures wages, not prices'],'Costs outside those cities may not show up.']
]},
{id:'economics-6',title:'A rate set overnight between banks',steps:[
['The news says the cash rate has moved','On the afternoon of a Reserve Bank decision, the cash rate is the number in the headline. It is not the rate printed on your mortgage letter, but it pulls on that rate.'],
['Overnight loans between banks','The cash rate is the interest rate on overnight loans between banks. The Reserve Bank sets a target for it, and keeps the market rate close to that target.'],
['Who decides, and how often','The Monetary Policy Board decides the target. It meets eight times a year, after fresh figures on prices and the economy, and announces the decision that afternoon.'],
['Why a dearer loan cools spending','When the cash rate rises, banks usually lift lending rates. A variable mortgage then costs more each month, so the household has less left to spend. Lower rates work the other way.'],
['The effect arrives late','Some estimates say a cash-rate change takes one to two years to have its fullest effect. A decision this month may show up in prices and jobs long after the headline has faded.']
],
check:[
['What is the cash rate?','The interest rate on overnight loans between banks',['The interest rate on every home loan','The inflation rate','The tax rate on wages'],'It strongly influences other interest rates.'],
['Who sets the cash rate target?','The Reserve Bank’s Monetary Policy Board',['Each commercial bank alone','The Bureau of Statistics','The local council'],'The Board announces the decision after it meets.'],
['What usually happens to a variable mortgage when the cash rate rises?','The repayments usually rise',['The repayments usually fall','The loan is cancelled','The house price is fixed by law'],'Banks usually pass higher funding costs into lending rates.'],
['Why can a cash-rate change take time to show up?','Households and businesses adjust their spending slowly',['The cash rate is announced a year late','Banks ignore the cash rate completely','Inflation is measured only once a decade'],'Some estimates put the fullest effect at one to two years.']
]},
{id:'economics-7',title:'Looking for work, and counted as looking',steps:[
['A person refreshing a job ad','Someone who wants paid work, and cannot find it, is the picture most people have of unemployment. The official count is stricter, and narrower, than that feeling.'],
['Three tests for the official count','The Bureau of Statistics counts a person as unemployed if they did no paid work in the survey week, had actively looked for work in the past four weeks, and were available to start.'],
['One hour can count as a job','Anyone who worked at least one hour for pay in that week is counted as employed. The rule matches international practice, and it can hide how little work some people actually have.'],
['Wanting more hours is a different count','Underemployment covers employed people who want more hours and are available to work them. A person with a short shift can be employed and still short of the work they need.'],
['Giving up looking changes the label','If someone stops looking, they leave the unemployed count even if they still want a job. When you hear an unemployment rate, ask who was left out of that number.']
],
check:[
['Who does the ABS count as unemployed?','People without work who looked for work and could start',['Anyone who wants a higher wage','Anyone working fewer hours than they wish','Anyone who has retired'],'They must also have been available to start.'],
['How much paid work makes someone employed in the survey?','At least one hour in the survey week',['At least a full-time week','At least one month','Only a permanent job'],'The one-hour rule follows international practice.'],
['What is underemployment?','Having a job but wanting and being able to work more hours',['Being unemployed for more than a year','Working only for cash','Refusing every job offer'],'These people are employed, not unemployed.'],
['What happens if someone stops looking for work?','They are no longer counted as unemployed',['They are counted as employed','The unemployment rate must rise','Their wage is recorded as zero'],'Wanting a job is not enough for the official count.']
]},
{id:'economics-8',title:'Ore leaving the coast, cars coming in',steps:[
['A ship loaded with red rock','Iron ore leaves Australian ports as a bulk cargo. In recent official figures it has been the country’s largest export. The rock becomes steel somewhere else, often far from the mine.'],
['What else Australia sells','Coal, natural gas and gold are also large exports. So is education: overseas students paying to study here count as a service export, even though nothing is loaded onto a ship.'],
['What comes the other way','Australia buys refined fuel, cars and many manufactured goods. In recent years China has been the largest partner for both exports and imports. Japan and the United States also rank high.'],
['A dollar that changes the price','If the Australian dollar falls, imported fuel and cars usually cost more in local shops. A higher dollar does the opposite. The exchange rate is one reason a world price becomes a local price.'],
['Trade is not only a port story','A student in a classroom and a driver at a bowser are both part of trade. Next time you see “made in” on a label, you are looking at the import side.']
],
check:[
['Which good has recently been Australia’s largest export?','Iron ore',['Passenger cars','Refined petroleum','Coffee beans'],'It is shipped in bulk from Australian ports.'],
['Why does overseas study count as an export?','It is a service sold to people from other countries',['It counts as imported goods','It is a government grant','Only goods can be exported'],'Education-related travel is a major Australian export.'],
['Which country has recently been Australia’s largest trading partner?','China',['Brazil','Canada','Egypt'],'It has ranked first for both exports and imports.'],
['What often happens to import prices if the Australian dollar falls?','Imported goods usually cost more in Australia',['Imported goods usually cost less in Australia','The cash rate is cut automatically','Exports immediately stop'],'A weaker dollar buys less foreign currency.']
]}
],
more:[
['Which of these is NOT one of money\'s three jobs?','Making goods',['Medium of exchange','Unit of account','Store of value'],'Money helps trade but does not make goods.'],
['A market with only one seller is called a…','Monopoly',['Competition','Recession','Subsidy'],'Mono means one.'],
['Two quarters in a row of a shrinking economy is often called a…','Recession',['Boom','Bubble','Budget'],'A common rule of thumb.'],
['A tax on imported goods is called a…','Tariff',['Subsidy','Dividend','Wage'],'Tariffs make imports dearer.'],
['Who argued for free markets in The Road to Serfdom?','Friedrich Hayek',['John Maynard Keynes','Karl Marx','David Ricardo'],'Published in 1944.'],
['Which central bank serves the United States?','The Federal Reserve',['The Bank of England','The European Central Bank','The World Bank'],'Often called the Fed.']]},

{id:'politics',name:'Politics',bay:'Society',intro:'Power, government, the big political ideas and how we vote.',
lessons:[
{id:'politics-1',title:'Power and government',see:'In Politics, open Systems of government.',steps:[
['What politics is','Politics is how groups make decisions and decide who holds power.'],
['States and legitimacy','A state is a government with authority over a territory. Power is legitimate when people accept it as rightful.'],
['Kinds of government','In a democracy, the people rule, usually by voting. In a monarchy, a king or queen is head of state. In an authoritarian state, one person or party rules without free elections.'],
['Direct or representative','In ancient Athens, citizens voted on laws themselves: direct democracy. Most democracies today are representative: people elect others to decide for them.'],
['Separation of powers','The legislature makes laws, the executive carries them out and the judiciary (the courts) interprets them. Montesquieu argued that keeping these apart protects liberty, with checks and balances between them.']],
check:[
['Democracy means…','Rule by the people',['Rule by one person','Rule by the rich','Rule by priests'],'From the Greek demos (people) and kratos (rule).'],
['Which branch of government makes laws?','The legislature',['The executive','The judiciary','The army'],'A parliament or congress.'],
['Who argued for the separation of powers?','Montesquieu',['Thomas Hobbes','Karl Marx','Plato'],'In The Spirit of the Laws (1748).'],
['Ancient Athens was a…','Direct democracy',['Representative democracy','Monarchy','Theocracy'],'Citizens voted on laws themselves, though women and enslaved people could not.']]},
{id:'politics-2',title:'Big political ideas',see:'In Politics, open Ideologies and compare liberalism, conservatism and socialism.',steps:[
['The social contract','Thomas Hobbes, in Leviathan (1651), said that without government life would be "solitary, poor, nasty, brutish and short", so people agree to a strong ruler. John Locke said government exists to protect life, liberty and property, and can be replaced if it fails.'],
['Liberalism','Liberalism puts individual rights and freedom first, with limited government and the rule of law.'],
['Conservatism','Conservatism values tradition and prefers gradual change. Edmund Burke is often called its founder.'],
['Socialism','Socialism favours shared or public ownership and less inequality. Karl Marx and Friedrich Engels wrote The Communist Manifesto in 1848.'],
['Left and right','The terms left and right come from where people sat in France\'s National Assembly during the revolution of 1789.']],
check:[
['Who wrote Leviathan?','Thomas Hobbes',['John Locke','Jean-Jacques Rousseau','Edmund Burke'],'Published in 1651.'],
['Who said government exists to protect life, liberty and property?','John Locke',['Thomas Hobbes','Karl Marx','Niccolò Machiavelli'],'His ideas shaped the American Declaration of Independence.'],
['Who wrote The Communist Manifesto?','Karl Marx and Friedrich Engels',['Adam Smith','Vladimir Lenin','Edmund Burke'],'Published in 1848.'],
['Where do the terms left and right come from?','Seating in France\'s National Assembly in 1789',['The British Parliament\'s two doors','Which hand people voted with','Two Greek philosophers'],'Supporters of the king sat on the right.']]},
{id:'politics-3',title:'Rights and voting',see:'In Politics, open Landmarks in history and watch them appear on the globe.',steps:[
['Magna Carta','In 1215, Magna Carta set out that even the king of England was under the law.'],
['Written constitutions','The United States Constitution, written in 1787, is the oldest written national constitution still in use.'],
['Human rights','The United Nations adopted the Universal Declaration of Human Rights in 1948.'],
['Votes for women','In 1893, New Zealand became the first self-governing country to give women the vote in national elections.'],
['Ways of voting','In first-past-the-post, the candidate with the most votes wins. In proportional representation, parties win seats in line with their share of the vote. In ranked voting, used in Australia, voters number the candidates in order.']],
check:[
['When was Magna Carta sealed?','1215',['1066','1492','1688'],'At Runnymede, by King John.'],
['Which was the first self-governing country to give women the vote nationally?','New Zealand',['The United States','France','Britain'],'In 1893.'],
['When was the Universal Declaration of Human Rights adopted?','1948',['1918','1789','2000'],'Eleanor Roosevelt chaired the committee that drafted it.'],
['In proportional representation…','Seats match each party\'s share of the vote',['The single biggest party gets every seat','Only the leader is elected','Voters never choose parties'],'Many European countries use it.']]},
{id:'politics-4',title:'No one above the law',see:'In Politics, open Key ideas and read Rule of law.',steps:[
['A king who still had to obey','In 1215 Magna Carta set out that even the king of England was under the law. The rule of law is the wider idea that rulers, officials and citizens all answer to known, general laws.'],
['Laws people can actually know','Laws should be open, clear and knowable, so people can check a rule before they act. A secret order, or a punishment invented after the event, fails that test.'],
['Judges who are not the rulers','A common safeguard is that those who judge a use of power should not be the same people who used it. Courts that can act without political pressure help keep officials inside the law.'],
['Where people still disagree','Most states claim to honour the rule of law, yet they disagree about what it requires. Some stress fair procedures. Others stress the content of laws, including rights. No single blueprint fits every country.'],
['When a fine applies to everyone','The idea shows up when a parking fine applies to a minister as well as a visitor, or when a court can cancel an unlawful order. Without that check, power can become a personal favour.']
],
check:[
['What does the rule of law require of rulers?','That they, like citizens, must obey known laws',['That they may ignore any law they dislike','That only unelected judges may make laws','That laws may stay secret if officials agree'],'No one, including highly placed officials, is above the law.'],
['Why must laws be open and knowable?','So people can consult a rule before they act',['So officials can change the rule after the event','So only lawyers are allowed to read the law','So a ruler can invent a punishment in secret'],'Clear, public laws let people be guided by them.'],
['Why are independent courts often linked to the rule of law?','Those who judge power should not be those who used it',['Courts exist only to carry out a ruler’s wishes','Judges should share the executive’s political party','Courts should never review an official’s decision'],'Independence helps keep officials inside the law.'],
['What is still disputed about the rule of law?','What it requires beyond a shared core idea',['Whether Magna Carta was sealed in 1215','Whether any country has ever written a law','Whether citizens should know what a law says'],'Some stress fair procedures; others stress the content of laws, including rights.']
]},
{id:'politics-5',title:'Numbering every box',see:'In Politics, open Systems of government and read Preferential voting.',steps:[
['A green ballot with empty boxes','In an Australian House of Representatives election, the ballot is green. You number every candidate, starting with your first choice, until every box is filled.'],
['What happens if nobody has half','If no candidate has more than half the votes after first preferences, the last candidate is knocked out. Those votes pass to the next preference still in the race, until someone has a majority.'],
['A different job for the Senate','The Senate uses ranked voting too, but in seats with several members. That system, the single transferable vote, is designed to give a more proportional result than a single-member contest.'],
['Voting as a legal duty','Australia has had compulsory voting since 1924. Belgium and Brazil also treat voting as a legal duty. Supporters say it raises turnout. Critics say a free vote should include the freedom not to vote.'],
['A preference that still counts','If your first choice cannot win, a later preference can still help decide the seat. That is why a how-to-vote card, or a carefully ranked ballot, can matter even when your favourite comes third.']
],
check:[
['How do you cast a formal House of Representatives vote?','Number every candidate in order of preference',['Tick only your favourite candidate','Number only your first two choices','Write the party name and leave the boxes blank'],'A formal vote needs 1, 2, 3 and so on against every candidate.'],
['What happens if no House candidate has a majority of first preferences?','The last candidate is knocked out and those votes pass on',['The candidate with the most first preferences wins at once','The seat is left empty until a new election','Every preference after the first is ignored'],'Preferences keep moving until one candidate has a majority.'],
['How does Senate voting differ from the House?','Senate seats have several members and use the single transferable vote',['The Senate uses first-past-the-post with no ranking','Senate voters never rank candidates','The Senate elects only one member for the whole country'],'Multi-member Senate contests are designed to be more proportional.'],
['What is disputed about compulsory voting?','Whether voting should be a legal duty or a free choice',['Whether Australia has used compulsory voting since 1924','Whether House ballots are numbered','Whether Belgium also treats voting as a duty'],'Supporters stress turnout; critics say freedom includes not voting.']
]},
{id:'politics-6',title:'One nation, many governments',see:'In Politics, open Systems of government and read Federation.',steps:[
['Six colonies that kept their own trains','The Australian colonies had separate parliaments, stamps and even different railway gauges. On 1 January 1901 they united as the Commonwealth, a process called Federation.'],
['Powers split on purpose','In a federation, sovereignty is divided between a national government and state governments. Australia, the United States, Germany and India are federations. Each level has jobs the other cannot simply take over.'],
['A unitary state keeps the centre in charge','In a unitary state, such as Japan, France or New Zealand, the central government holds sovereign power. It may still run local councils, but those councils do not share sovereignty with the centre.'],
['Devolution is a loan, not a split','Devolution lends powers to regions, as with Scotland and Wales. The centre can take those powers back. That is different from a federation, where the split is built into the constitution.'],
['Who to ask when a rule feels wrong','In Australia a passport is a federal matter, while many school and hospital rules are state matters. Knowing which government holds a power explains who to write to when a rule feels wrong.']
],
check:[
['When did Australia become a federation?','1 January 1901',['26 January 1788','1 January 1945','9 May 1901'],'Six British colonies united to form the Commonwealth of Australia.'],
['What is a federation?','A state where sovereignty is divided between national and state governments',['A state where the centre holds all sovereign power','A group of states with no shared national government','A region that borrows powers the centre can always reclaim'],'Australia, the United States, Germany and India are federations.'],
['What is a unitary state?','A state where the central government holds sovereign power',['A state split into sovereign national and state governments','A council of fully independent countries','A monarchy with no written or unwritten rules'],'Japan, France and New Zealand are unitary states.'],
['How does devolution differ from federation?','The centre lends powers to regions and can take them back',['The regions hold sovereignty that the centre cannot touch','Devolution abolishes the central government','Federation is only a loan of powers for one election'],'Scotland and Wales are examples of devolved power.']
]},
{id:'politics-7',title:'A table with 193 chairs',see:'In Politics, open Landmarks in history and find the UN Charter.',steps:[
['A charter signed after a world war','The United Nations began on 24 October 1945, after the League of Nations failed to stop another world war. Its headquarters stand in New York.'],
['A hall where every member can speak','The General Assembly meets yearly. Each of the 193 member states has one vote. It can debate Charter issues, pass recommendations, and admit new members on the Security Council’s advice.'],
['Five permanent seats and a veto','The Security Council has 15 members. Five are permanent: China, France, Russia, the United Kingdom and the United States. A negative vote by any one of those five can block a non-procedural decision.'],
['What is agreed, and what is argued','The veto can stop Council action even when most members want it. Supporters say it keeps great powers in the UN. Critics say one state can freeze a decision others support.'],
['A blue helmet or a failed vote','UN peacekeepers, refugee agencies and health programmes still operate when the Council is stuck. Watching whether a crisis reaches a veto helps explain why some wars draw a UN vote and others do not.']
],
check:[
['When was the United Nations established?','24 October 1945',['28 June 1919','10 December 1948','1 January 1901'],'The Charter came into force on that date.'],
['How many member states does the UN have?','193',['51','15','100'],'Each member has a seat in the General Assembly.'],
['Who holds a veto in the Security Council?','The five permanent members',['Every member of the General Assembly','Only the Secretary-General','Any ten elected Council members acting together'],'China, France, Russia, the United Kingdom and the United States are the permanent members.'],
['What is disputed about the veto?','Whether one permanent member should be able to block Council action',['Whether the UN was founded in 1945','Whether the General Assembly meets in New York','Whether the Council has 15 members'],'Supporters say the veto keeps great powers in; critics say it can freeze action others support.']
]},
{id:'politics-8',title:'Breaking a law in public',steps:[
['Salt picked up from the shore','On 6 April 1930 Gandhi picked up salt at Dandi and broke the British salt laws. That public breach was civil disobedience: refusing a law the protesters called unjust.'],
['Why salt, and why a march','British rules stopped Indians from making or selling salt and forced them to buy taxed salt. Gandhi walked about 240 miles from Sabarmati to Dandi so the protest would be seen, not hidden.'],
['A method that travelled','Martin Luther King Jr. drew on Gandhi’s non-violent methods in the US civil rights movement. Civil disobedience stays public and accepts legal punishment, unlike a riot.'],
['Where people still disagree','It is agreed that these campaigns broke laws on purpose. People still disagree about when, if ever, breaking a law is justified, and about how far protest may disrupt others without becoming violence.'],
['Protest that stays public','Later protests, from lunch-counter sit-ins to climate blockades, reuse the same pattern. Watching whether a protest stays non-violent, public and willing to face the law helps tell civil disobedience from other unrest.']
],
check:[
['What did Gandhi do at Dandi on 6 April 1930?','He picked up salt and broke the British salt laws',['He signed a treaty ending British rule','He opened a new salt factory for the government','He refused to walk and stayed at Sabarmati'],'Collecting salt was a public act of civil disobedience.'],
['What is civil disobedience?','A public, usually non-violent breach of a law the protesters call unjust',['A secret riot that hides the protesters’ names','A court case that never challenges a law','A legal petition that never involves protest'],'The Salt March is a famous example.'],
['Why did Gandhi choose salt as the issue?','Salt laws hit almost everyone, including the poor',['Salt was already free for every Indian household','Only factory owners paid the salt tax','Salt could not be collected from the sea'],'Indians were barred from making salt and had to buy taxed salt.'],
['What remains disputed about civil disobedience?','When, if ever, breaking a law on purpose is justified',['Whether Gandhi marched to Dandi in 1930','Whether the salt laws existed','Whether King drew on Gandhi’s methods'],'People also disagree about disruption that stays non-violent.']
]}],
more:[
['Who wrote The Prince?','Niccolò Machiavelli',['Thomas More','Plato','Thomas Hobbes'],'Written in 1513.'],
['Who wrote The Social Contract (1762)?','Jean-Jacques Rousseau',['John Locke','Voltaire','Montesquieu'],'It opens: "Man is born free, and everywhere he is in chains."'],
['Rule by a small group of powerful people is called…','Oligarchy',['Democracy','Monarchy','Anarchy'],'From the Greek for rule by the few.'],
['A system with no government at all is called…','Anarchy',['Autocracy','Federalism','Theocracy'],'Anarchists argue people can organise without a state.'],
['Who wrote A Theory of Justice (1971)?','John Rawls',['Robert Nozick','Isaiah Berlin','Hannah Arendt'],'It asks what rules we would choose behind a "veil of ignorance".'],
['Which body interprets the law?','The judiciary',['The legislature','The executive','The police'],'The courts.']]},
{id:'wonders',name:'Wonders of the World',bay:'Arts & Culture',intro:'The Seven Wonders of the ancient world, the new seven chosen in 2007, and the natural wonders.',
lessons:[
{id:'wonders-1',title:'The Seven Ancient Wonders',see:'In Wonders, choose Ancient Seven and turn the globe: they all sit around the eastern Mediterranean.',steps:[
['A list for travellers','The Seven Wonders of the Ancient World were a kind of travel guide, written down by Greek writers around 200 to 100 BC. They only listed places in the world they knew, around the Mediterranean and the Middle East.'],
['The seven','The Great Pyramid of Giza, the Hanging Gardens of Babylon, the Temple of Artemis at Ephesus, the Statue of Zeus at Olympia, the Mausoleum at Halicarnassus, the Colossus of Rhodes and the Lighthouse of Alexandria.'],
['Only one survives','The Great Pyramid, built around 2560 BC for the pharaoh Khufu, is the oldest of the seven and the only one still standing. It was the tallest thing people had built for nearly 4,000 years.'],
['Lost to fire and earthquakes','The Colossus of Rhodes, a 33 m bronze statue of the sun god, stood for only 54 years before an earthquake knocked it down in 226 BC. Earthquakes also ruined the Lighthouse of Alexandria and the Mausoleum.'],
['Words they left behind','The Mausoleum, the tomb of King Mausolus, gave us the word mausoleum. The lighthouse stood on the island of Pharos, which gave French its word for lighthouse, phare.']],
check:[
['Which ancient wonder is still standing?','The Great Pyramid of Giza',['The Colossus of Rhodes','The Lighthouse of Alexandria','The Hanging Gardens of Babylon'],'It is also the oldest of the seven.'],
['What was the Colossus of Rhodes?','A giant bronze statue of the sun god',['A lighthouse','A tomb for a king','A garden on terraces'],'It stood about 33 m tall.'],
['Which wonder gave its name to every grand tomb?','The Mausoleum at Halicarnassus',['The Great Pyramid','The Temple of Artemis','The Statue of Zeus'],'It was built for King Mausolus.'],
['Which ancient wonder may never have existed where the story puts it?','The Hanging Gardens of Babylon',['The Lighthouse of Alexandria','The Colossus of Rhodes','The Temple of Artemis'],'No Babylonian record mentions it and no trace has been found.']]},
{id:'wonders-2',title:'The New Seven Wonders',see:'In Wonders, open How tall they are and choose New Seven to compare them with a person.',steps:[
['A worldwide vote','In 2007 more than 100 million people voted to choose seven new wonders. The Great Pyramid was made an honorary extra.'],
['Walls and cities','The Great Wall of China is many walls built over 2,000 years, most of what stands by the Ming. Petra, in Jordan, is a city carved into rose-red cliffs. Machu Picchu is an Inca city 2,430 m up in the Andes.'],
['Rome and the Maya','The Colosseum in Rome, finished in AD 80, held about 50,000 people for gladiator fights. Chichén Itzá in Mexico has a Maya pyramid whose 365 steps match the days of the year.'],
['A tomb and a statue','The Taj Mahal in India was built by Shah Jahan as a tomb for his wife Mumtaz Mahal. Christ the Redeemer, finished in 1931, stands 38 m tall above Rio de Janeiro.'],
['On every continent but two','The new list spans Asia, Europe, the Americas and Africa (with the honorary pyramid), unlike the ancient list that stayed near the Mediterranean.']],
check:[
['How were the New Seven Wonders chosen?','By a worldwide public vote in 2007',['By UNESCO in 1972','By Greek writers','By the United Nations'],'More than 100 million votes were cast.'],
['Who built Machu Picchu?','The Inca',['The Maya','The Aztecs','The Romans'],'Probably for the emperor Pachacuti, around 1450.'],
['Why was the Taj Mahal built?','As a tomb for Shah Jahan\'s wife',['As a royal palace','As a fortress','As a temple to the sun'],'Mumtaz Mahal died in 1631.'],
['How many steps does the pyramid at Chichén Itzá have in all?','365',['100','1,000','52'],'One for each day of the year.']]},
{id:'wonders-3',title:'Natural and modern wonders',see:'In Wonders, open When they stood and compare how long each wonder has lasted.',steps:[
['Made by nature','Natural wonders are shaped by rivers, ice, volcanoes and living things. A common list: the Grand Canyon, the Great Barrier Reef, the harbour of Rio de Janeiro, Mount Everest, the northern lights, Parícutin volcano and Victoria Falls.'],
['Built by living things','The Great Barrier Reef, about 2,300 km long, is the largest structure made by living things: billions of tiny coral animals.'],
['Highest and widest','Mount Everest is 8,849 m high. Victoria Falls is 1,708 m wide; its local name means the smoke that thunders.'],
['Older than farming','Göbekli Tepe in Turkey, built around 9500 BC by hunter-gatherers, is the oldest known monument, about 7,000 years older than the Great Pyramid.'],
['Modern giants','The Eiffel Tower (1889) was the tallest structure in the world for 41 years. The Burj Khalifa in Dubai, 828 m tall, is the tallest building today, more than five times the height of the Great Pyramid.']],
check:[
['What is the largest structure made by living things?','The Great Barrier Reef',['The Amazon rainforest','The Great Wall of China','Mount Everest'],'It is built by coral animals.'],
['What does Mosi-oa-Tunya, the local name for Victoria Falls, mean?','The smoke that thunders',['The great water','The white river','The edge of the world'],'Its spray can be seen 50 km away.'],
['Which is the oldest known monumental site?','Göbekli Tepe',['Stonehenge','The Great Pyramid','Angkor Wat'],'Built around 11,500 years ago.'],
['What is the tallest building in the world today?','The Burj Khalifa',['The Eiffel Tower','The Empire State Building','The Great Pyramid'],'828 m, in Dubai.']]},
{id:'wonders-4',title:'A city cut from red rock',see:'In Wonders, open Wonders on the globe, choose New Seven and tap Petra.',steps:[
['A slit of sky between cliffs','Visitors reach Petra through the Siq, a narrow gorge. The walls open and a carved stone front, the Khaznah, appears in rose-red sandstone.'],
['A tomb, not a treasury','The Khaznah means the Treasury, from a later story that treasure was hidden there. It is a large tomb. Nearby, Al-Dayr, the Monastery, is another unfinished tomb cut into the cliff.'],
['Traders who stored the rain','Nabataean traders made Petra their capital and grew rich on routes linking Arabia, Egypt and the Mediterranean. Dams, cisterns and channels caught scarce rain for a city of thousands.'],
['Lost to the West, not to everyone','Changing trade routes and a damaging earthquake in 551 emptied much of the city. Local people still knew the place. The Swiss traveller Johann Ludwig Burckhardt reached it in 1812.'],
['Water that can still arrive too fast','Flash floods can still race through the Siq after heavy rain. The gorge that hides the Treasury is also a channel, so the same narrow path that protects the city can suddenly fill with water.']
],
check:[
['How do most visitors first enter Petra?','Through the Siq, a narrow gorge',['By boat across a harbour','Through a tunnel under the sea','Across an open desert with no cliffs'],'The gorge opens onto the carved front called the Khaznah.'],
['What is the Khaznah?','A large tomb, later nicknamed the Treasury',['A Nabataean royal palace still in use','A Roman theatre built of imported marble','A Christian church finished in 1812'],'The treasury story came later.'],
['Who made Petra their capital?','The Nabataeans',['The Romans, from the start','The Crusaders','The Swiss traveller Burckhardt'],'They grew rich on long-distance trade and stored rain in cisterns.'],
['Who reached Petra in 1812 and brought it to wider European notice?','Johann Ludwig Burckhardt',['Lady Hester Stanhope','Richard Francis Burton','T. E. Lawrence'],'Local people had not forgotten the city.']
]},
{id:'wonders-5',title:'An army under a farmer’s field',see:'In Wonders, open Wonders on the globe, choose More wonders and tap Terracotta Army.',steps:[
['A well that struck clay soldiers','In 1974 farmers digging a well near Xi’an hit fragments of life-size clay figures. Archaeologists then found pits of soldiers, horses and chariots.'],
['Guards for a dead emperor','The figures belong to the tomb of Qin Shi Huang, the first emperor of a unified China. About 8,000 life-size soldiers and horses were made to accompany him after his death.'],
['Faces that are not copies','The figures were assembled from fired parts, then given individual faces, hair and armour. They stand in ranks and face east, toward lands of the emperor’s old enemies.'],
['A tomb that is still closed','The emperor’s burial mound itself has not been opened. UNESCO notes that thousands of statues may still lie underground around the complex.'],
['What the unopened mound still hides','The historian Sima Qian wrote that mercury inside the tomb copied the empire’s rivers. Modern measurements found raised mercury around the mound. The chamber itself is still unopened.']
],
check:[
['How was the Terracotta Army found?','Farmers digging a well hit clay figures in 1974',['Divers found them in a flooded tomb','A satellite spotted them from space','They had always stood in an open museum'],'The find was near Xi’an, beside the First Emperor’s tomb.'],
['Whose tomb do the figures guard?','Qin Shi Huang, the first emperor of a unified China',['The Ming emperor Yongle','Kublai Khan','Sun Yat-sen'],'He unified China in 221 BC.'],
['About how many life-size soldiers and horses were made?','About 8,000',['About 80','About 800','About 80,000'],'Many more may still be buried.'],
['What is still true of the emperor’s burial mound?','It has not been opened',['It was emptied in 1974','It was moved to Beijing','It never existed'],'Excavation has focused on the pits around it.']
]},
{id:'wonders-6',title:'Houses of stone without mortar',see:'In Wonders, open Wonders on the globe, choose More wonders and tap Great Zimbabwe.',steps:[
['A curving wall of fitted granite','At Great Zimbabwe, granite blocks sit one on another with no mortar. The outer wall of the Great Enclosure rises to about 11 metres.'],
['A trading city of the Shona','From the 11th to the 15th centuries the city was the heart of a Shona trading world. Cattle, crops and gold sent toward the Indian Ocean coast supported thousands of people.'],
['Three parts of one city','The Hill Complex is thought to have been the religious centre. The Great Enclosure is the largest single ancient structure in sub-Saharan Africa. The valley holds mounds of older earthen houses.'],
['A wrong story that lasted too long','Some late-19th-century visitors claimed outsiders must have built the walls. Later digs, including work by Gertrude Caton-Thompson in 1929, showed the builders were African.'],
['A bird that left the ruins','Soapstone birds found in the ruins became the Zimbabwe Bird, now a national emblem. The country’s name itself comes from a Shona phrase for stone houses.']
],
check:[
['How were the main stone walls at Great Zimbabwe built?','With fitted granite blocks and no mortar',['With poured concrete','With mud bricks only','With timber frames and glass'],'The Great Enclosure wall reaches about 11 metres.'],
['Who built Great Zimbabwe?','Ancestors of the Shona people',['Phoenician traders','Roman engineers','Portuguese settlers'],'Later archaeology confirmed an African origin.'],
['What does the name zimbabwe mean in Shona?','Stone houses',['Gold river','Hill of kings','Market of cattle'],'The modern country takes its name from the site.'],
['When was the city largely abandoned?','In the 15th century',['In the 5th century','In 1812','In 1974'],'It had flourished from the 11th century.']
]},
{id:'wonders-7',title:'Walking a stone mountain',see:'In Wonders, open Wonders on the globe, choose More wonders and tap Borobudur.',steps:[
['Stairs that turn you clockwise','At Borobudur in central Java, pilgrims start on the eastern stair and walk clockwise, level after level, before they reach the top.'],
['Nine levels around a hill','The Sailendra dynasty built it between about 778 and 850. Square terraces rise to round ones, nine sections in all, with a large stupa at the centre.'],
['Carvings that climb with you','Lower reliefs show everyday desire. Middle galleries tell scenes from the Buddha’s life. Higher up, decoration thins, and 72 bell-shaped stupas hold Buddha figures behind pierced stone.'],
['Buried, then cleared','From about the year 1000 the monument lay under ash and plants. Thomas Stamford Raffles brought it to wider notice in 1814. Later teams restored the stone terraces.'],
['A walk that is still a ceremony','Once a year, at the full moon of Vesak, monks still walk in procession to Borobudur. The building is a path as much as a monument: you understand it by circling and climbing.']
],
check:[
['How do pilgrims traditionally move around Borobudur?','Clockwise, climbing level by level',['Anticlockwise, starting at the top','Straight up a single central shaft','Only by boat around a moat'],'They begin at the eastern stairway.'],
['Who built Borobudur?','The Sailendra dynasty',['The Mughal emperors','The Khmer kings','Dutch archaeologists'],'Construction ran from about 778 to 850.'],
['What happened to Borobudur around the year 1000?','It was buried under ash and later overgrown',['It was moved to Yogyakarta','It was rebuilt as a mosque','It was pulled down for its stone'],'Raffles helped bring it to wider notice in 1814.'],
['What stands on the upper round terraces?','72 bell-shaped stupas, many holding a Buddha figure',['72 wooden houses for monks','A single gold dome','Four Greek-style columns'],'The upper level is plainer than the carved galleries below.']
]},
{id:'wonders-8',title:'Sails on Bennelong Point',see:'In Wonders, open Wonders on the globe, choose More wonders and tap Sydney Opera House.',steps:[
['White shells above the harbour','On Bennelong Point, east of the Harbour Bridge, a row of pale shells rises from a wide podium. From the water they look like sails, though they are tiled concrete.'],
['A competition won in 1957','Danish architect Jørn Utzon won an international contest in 1957. Building began in 1959. The shells were far harder to engineer than the drawings suggested.'],
['An architect who left early','Costs and disputes grew. Utzon resigned in 1966. Other architects and the engineers Ove Arup and Partners finished the building, which opened in 1973.'],
['More than one hall','The largest room is the Concert Hall. Opera and dance use the theatre later named for Joan Sutherland. Smaller theatres and an outdoor forecourt host other performances.'],
['A point named before the sails','Bennelong Point is named for Bennelong, an Aboriginal man who acted as a go-between in the early years of British settlement. The shells sit on a place that still remembers him.']
],
check:[
['Where does the Sydney Opera House stand?','On Bennelong Point, on Sydney Harbour',['On the western shore of Sydney Harbour','On the northern headland opposite the city','Beside Circular Quay, west of the Harbour Bridge'],'It is just east of the Sydney Harbour Bridge.'],
['Who designed the Opera House?','Jørn Utzon',['Gustave Eiffel','Frank Lloyd Wright','Joan Sutherland'],'He won the competition in 1957.'],
['When was the Opera House completed?','1973',['1957','1966','2007'],'Utzon had resigned in 1966, and others finished the work.'],
['What are the famous roof shells made of?','Tiled precast concrete',['Stretched white canvas','Solid marble blocks','Sheets of plain glass only'],'From the harbour they look like sails.']
]}],
more:[
['Where was the Statue of Zeus?','Olympia, Greece',['Athens','Rome','Alexandria'],'Home of the ancient Olympic Games.'],
['Who made the Statue of Zeus at Olympia?','Phidias',['Michelangelo','Chares of Lindos','Praxiteles'],'Phidias also oversaw the Parthenon sculptures.'],
['In which modern country are the ruins of Babylon?','Iraq',['Egypt','Iran','Syria'],'Near the town of Hillah.'],
['Which city did the Colosseum stand in?','Rome',['Athens','Constantinople','Pompeii'],'It was finished in AD 80.'],
['Who built Angkor Wat?','The Khmer Empire',['The Maya','The Mughals','The Ming dynasty'],'It is the largest religious monument in the world.'],
['Which country gave the Statue of Liberty to the United States?','France',['Britain','Spain','The Netherlands'],'Gustave Eiffel designed its inner frame.'],
['Petra was carved by which people?','The Nabataeans',['The Romans','The Persians','The Egyptians'],'They grew rich on the incense trade.'],
['Which wonder was moved to higher ground in the 1960s to escape a new lake?','Abu Simbel',['The Great Sphinx','Petra','The Parthenon'],'It was cut into more than 1,000 blocks and rebuilt.'],
['Who first climbed Mount Everest?','Tenzing Norgay and Edmund Hillary',['George Mallory','Reinhold Messner','Roald Amundsen'],'On 29 May 1953.'],
['What makes the northern lights?','Particles from the Sun hitting the air',['Moonlight on ice','Volcanic gas','City lights reflected by clouds'],'Oxygen glows green and red.']]}
,
{id:'art',name:'Art & Architecture',bay:'Arts & Culture',intro:'Great artists and movements, how buildings stand up, and how painters use colour.',
lessons:[
{id:'art-1',title:'From the Renaissance to the Impressionists',see:'In Art & Architecture, open Artists through time and tap Giotto, Leonardo and Monet.',steps:[
['A rebirth','The Renaissance (rebirth) began in Florence around 1400, when artists rediscovered ancient Greek and Roman art. Giotto had already given painted figures weight and feeling a century earlier.'],
['Perspective','Brunelleschi worked out linear perspective: lines that meet at a vanishing point make a flat picture look deep. Masaccio was one of the first to use it in a painting, around 1427.'],
['The High Renaissance','Leonardo da Vinci painted the Mona Lisa. Michelangelo carved David and painted the Sistine Chapel ceiling. Raphael painted The School of Athens.'],
['Light and drama','In the 1600s, the Baroque, Caravaggio used strong light against deep shadow (chiaroscuro). Rembrandt and Vermeer painted in the Dutch Republic.'],
['Impressionism','In 1870s Paris, Monet and his friends painted outdoors in quick strokes to catch changing light. A critic mocked Monet’s Impression, Sunrise, and the name stuck.']],
check:[
['Where did the Renaissance begin?','Florence',['Paris','London','Amsterdam'],'Around 1400.'],
['Who painted the Sistine Chapel ceiling?','Michelangelo',['Leonardo da Vinci','Raphael','Caravaggio'],'Between 1508 and 1512.'],
['What is chiaroscuro?','Strong contrast of light and dark',['Painting with dots','Painting outdoors','A kind of fresco'],'Caravaggio made it famous.'],
['Which painting gave Impressionism its name?','Monet’s Impression, Sunrise',['Van Gogh’s Sunflowers','Manet’s Olympia','Renoir’s Luncheon of the Boating Party'],'Painted in 1872.']]},
{id:'art-2',title:'Modern art',see:'In Art & Architecture, open Artists through time and follow the lines from Cézanne to Picasso.',steps:[
['After Impressionism','Van Gogh used swirling strokes and bold colour to show feeling. Cézanne built nature from simple shapes. Seurat painted in tiny dots (pointillism).'],
['Cubism','Around 1907 Picasso and Braque began Cubism: showing an object from several sides at once, broken into flat pieces.'],
['Abstract art','Kandinsky painted some of the first pictures of nothing recognisable at all, just colour and shape. Mondrian used only straight lines and the primary colours.'],
['Dreams and questions','Surrealists such as Dalí and Magritte painted dream images. Duchamp’s Fountain (1917), an ordinary urinal, asked what makes something art.'],
['Pop and after','In the 1960s Andy Warhol made Pop Art from soup cans and film stars. Today artists such as Yayoi Kusama and Ai Weiwei work with rooms, installations and protest.']],
check:[
['Who painted The Starry Night?','Vincent van Gogh',['Claude Monet','Paul Cézanne','Edvard Munch'],'In 1889.'],
['Which two artists started Cubism?','Picasso and Braque',['Monet and Renoir','Dalí and Magritte','Warhol and Lichtenstein'],'Around 1907 to 1908.'],
['Melting clocks belong to which movement?','Surrealism',['Impressionism','Cubism','Pop Art'],'Dalí’s The Persistence of Memory, 1931.'],
['Campbell’s Soup Cans is a famous work of…','Pop Art',['Realism','Baroque','Abstract Expressionism'],'By Andy Warhol, 1962.']]},
{id:'art-3',title:'Buildings and colour',see:'In Art & Architecture, open Columns and arches, then the Colour wheel.',steps:[
['Three Greek columns','Doric columns are plain and sturdy, Ionic columns have scroll-shaped capitals, and Corinthian columns have capitals of carved leaves.'],
['The arch','An arch is made of wedge-shaped stones (voussoirs) locked by a keystone. The Romans used round arches; Gothic builders used pointed arches, which can be taller and thinner.'],
['Flying buttresses','Gothic cathedrals use flying buttresses, half-arches outside the walls, to carry the push of the roof down to the ground. That frees the walls for huge stained-glass windows.'],
['The colour wheel','Red, yellow and blue are the painter’s primary colours. Mix two and you get a secondary: orange, green or violet.'],
['Colours that work together','Complementary colours sit opposite each other on the wheel, such as blue and orange, and make each other look brighter. Analogous colours sit side by side and feel calm.']],
check:[
['Which column has a capital carved with leaves?','Corinthian',['Doric','Ionic','Tuscan'],'Acanthus leaves.'],
['What is the top central stone of an arch called?','The keystone',['The capital','The cornice','The pier'],'It locks the other stones in place.'],
['What does a flying buttress do?','Carries the roof’s push outside the walls',['Holds up a bell','Brings water to the roof','Decorates the doorway'],'So the walls can be filled with glass.'],
['What is the complementary colour of blue on the painter’s wheel?','Orange',['Green','Violet','Red'],'They sit opposite each other.']]},
{id:'art-4',title:'A wave that dwarfs a mountain',see:'In Art & Architecture, open Artists through time and tap Katsushika Hokusai.',steps:[
['Three boats under a claw of water','In Hokusai’s print, three narrow boats ride a trough. A huge blue wave curls over them, its foam breaking into fingers that look like claws.'],
['A mountain made small','Mount Fuji sits low in the hollow of the wave, snow on its peak. The highest mountain in Japan looks tiny beside the water, which is the joke and the shock of the picture.'],
['One sheet from a long series','The print belongs to Thirty-six Views of Mount Fuji, made around 1830 to 1832. Hokusai was a master of ukiyo-e, woodblock pictures of the floating world of everyday life.'],
['Carved wood, printed colour','A woodblock print is cut into blocks, one for each colour, then printed onto paper. Many impressions can be pulled from the same blocks, so the image could travel widely.'],
['A small sheet you may already know','The original print is only about the size of a large book page. You may still meet the wave on a bag, a mug or a poster, far from the harbour at Kanagawa.']
],
check:[
['What threatens the boats in Hokusai’s famous print?','A huge curling wave',['A volcanic eruption','A fleet of warships','A falling mountain'],'The foam breaks into claw-like fingers.'],
['What sits small in the hollow of the wave?','Mount Fuji',['Edo Castle','A lighthouse','The moon'],'Japan’s highest mountain is dwarfed by the water.'],
['What kind of picture is The Great Wave?','A Japanese woodblock print',['An oil painting on canvas','A marble sculpture','A stained-glass window'],'It comes from the series Thirty-six Views of Mount Fuji.'],
['Why could a woodblock image spread widely?','Many impressions can be printed from the same blocks',['Each sheet had to be painted by hand from scratch','Only one copy was ever allowed','The blocks could not be reused'],'Carved blocks made repeated printing possible.']
]},
{id:'art-5',title:'Walls that speak in pattern',see:'In Art & Architecture, open Building styles and read the Islamic card.',steps:[
['A courtyard where water holds the sky','At the Alhambra in Granada, courtyards hold still pools. Arches, carved plaster and tile repeat across the walls until the surfaces seem to have no empty patch.'],
['Pattern, writing and plants','Islamic art often prefers geometry, plant-like arabesques and calligraphy to pictures of living beings. UNESCO describes the Alhambra’s decoration as geometry, writing and vegetable ornament.'],
['A rule with exceptions','The dislike of figural images comes mainly from later religious tradition, not from a single line of the Qur’an. Persian and Mughal painters did make pictures of people, especially in books.'],
['A palace city on a hill','The Alhambra was the palace city of the Nasrid rulers in the 13th and 14th centuries. Water channels and gardens were part of the design, not an extra added later.'],
['Looking for the repeat','Once you notice a star or an interlocking tile, the same geometry turns up on mosque lamps, carpets and book covers. The pattern is meant to be followed, not finished.']
],
check:[
['What often covers walls in Islamic buildings such as the Alhambra?','Geometry, plant ornament and calligraphy',['Only portraits of the rulers','Blank plaster with no decoration','Greek statues in every niche'],'UNESCO describes geometry, writing and vegetable ornament at the Alhambra.'],
['Where does the caution about picturing living beings mainly come from?','Later religious tradition, not one Qur’an verse',['A law passed by the Nasrid court in Granada only','A rule invented by European museums','A ban on all writing'],'Figural painting still appeared, especially in Persian and Mughal books.'],
['Who ruled from the Alhambra in its great palace years?','The Nasrid dynasty',['The Mughal emperors','The Ottoman sultans in Istanbul','Roman governors'],'The palace city stands above Granada.'],
['What role does water play at the Alhambra?','Pools and channels are part of the design',['Water was kept out of every courtyard','The palace had no gardens','Fountains were added only in the 1900s'],'UNESCO notes the aesthetic use of water and vegetation.']
]},
{id:'art-6',title:'Two selves on one bench',see:'In Art & Architecture, open Artists through time and tap Frida Kahlo.',steps:[
['Two women, one face','In The Two Fridas, painted in 1939, two versions of Kahlo sit side by side on a bench. A stormy sky hangs behind them, and their hands are joined.'],
['Different clothes, open hearts','One wears a white European-style dress. The other wears a Tehuana dress. Both hearts are painted open, and a thin vein runs between the two figures.'],
['A painter of her own face','Kahlo made many self-portraits about identity, the body and pain. A bus crash in 1925 left her with lifelong injuries. She began painting while she recovered in bed.'],
['Not only a private diary','She lived and worked in Mexico, married the muralist Diego Rivera, and later taught painting. She rejected the label Surrealist, even though others often used it.'],
['A double portrait you can test','Next time you see a self-portrait, ask what the painter chose to show twice, and what the clothes or setting add. Kahlo made that question impossible to miss.']
],
check:[
['What does The Two Fridas show?','Two versions of Kahlo seated together',['Kahlo painting Diego Rivera','A crowded market in Mexico City','A single figure with no background'],'The painting dates from 1939.'],
['How do the two figures differ most clearly?','They wear different dresses',['One is a child and one is old','One is painted in black and white','Only one has a face'],'One wears European-style dress; the other wears Tehuana dress.'],
['What happened to Kahlo in 1925?','A bus crash left her seriously injured',['She moved permanently to Paris','She stopped painting','She married Diego Rivera for the first time'],'She began to paint while recovering.'],
['How did Kahlo regard the label Surrealist?','She rejected it',['She founded the Surrealist group','She said it was her only subject','She never heard the word'],'Others still often placed her work under that name.']
]},
{id:'art-7',title:'Travellers under a cliff',see:'In Art & Architecture, open Artists through time and tap Fan Kuan.',steps:[
['A mule train at the foot of a wall of rock','In Travellers among Mountains and Streams, a line of pack animals comes along a path. Above them a sheer mountain fills most of the tall silk scroll.'],
['People kept deliberately small','The travellers, trees and a temple roof are clear, yet they sit low. The mountain dominates, so the journey feels tiny beside the land.'],
['Ink, silk and raindrop strokes','Fan Kuan worked in the Northern Song period. He outlined the slopes with jagged strokes and filled them with short dabs that the National Palace Museum compares to raindrops.'],
['Nature as the teacher','Museum notes say he left earlier models and went into the mountains to watch weather and seasons. The painting treats the landscape as the main subject, not a backdrop.'],
['A name hidden in the leaves','To the right of the mule train, among the leaves, the painter’s signature is tucked away. Finding it is a reminder that the human mark in this picture is meant to stay small.']
],
check:[
['What comes along the path in Fan Kuan’s painting?','A mule train',['A line of warships','A royal procession of elephants','A row of city gates'],'The animals sit at the foot of a towering cliff.'],
['What dominates Travellers among Mountains and Streams?','A huge central mountain',['A crowded market','A portrait of the emperor','An empty sky with no land'],'The travellers are kept small on purpose.'],
['On what did Fan Kuan paint this scroll?','Silk',['A wooden panel','A cave wall','Canvas stretched like a European oil'],'The work is ink and light colour on silk.'],
['Where is Fan Kuan’s signature placed?','Among the leaves, near the mule train',['Across the top of the mountain','On the back of a later frame only','In the middle of the waterfall'],'The National Palace Museum notes it there.']
]},
{id:'art-8',title:'Cloth made from bottle caps',see:'In Art & Architecture, open Artists through time and tap El Anatsui.',steps:[
['A metal sheet that hangs like cloth','El Anatsui’s large hangings glitter like fabric, yet they are built from flattened bottle caps joined with copper wire. The surface can slouch, fold and ripple.'],
['Scrap with a long history','In 1998 he found a bag of discarded drink caps near Nsukka in Nigeria. He linked the caps to alcohol as a trade good in colonial Africa and the slave trade.'],
['Many hands, one flexible work','Assistants cut, pound and stitch sections that are later joined. The method has been compared with West African strip weaving, where narrow bands are sewn into a wider cloth.'],
['Hung differently each time','Museums often decide the final drape. The British Museum holds Man’s Cloth and Woman’s Cloth, early metal works of this kind. The same hanging can look new in another room.'],
['Rubbish that still carries a story','Next time you drop a bottle top, notice the colour and the brand stamp. Anatsui’s hangings ask what discarded trade goods still say about who made, sold and drank what was inside.']
],
check:[
['What are El Anatsui’s best-known hangings made from?','Flattened bottle caps joined with copper wire',['Carved marble blocks','Woven silk only','Sheets of clear glass'],'The metal can fold and ripple like cloth.'],
['Where did Anatsui find the bag of caps that started this work?','Near Nsukka, Nigeria, in 1998',['On a beach in Ghana in 1944','In a Venice palace in 1990','Inside the British Museum'],'He has worked for many years in Nsukka.'],
['Why can one hanging look different in each museum?','The final drape is often left to the installers',['The caps melt and are recast on site','Each museum repaints the metal','The work is a flat painting that cannot fold'],'Anatsui has left installation open to the host.'],
['What craft is his joining method often compared with?','West African strip weaving',['Greek marble carving','Japanese woodblock printing','European oil painting'],'Narrow bands are joined into a wider cloth.']
]}],
more:[
['Who painted Girl with a Pearl Earring?','Johannes Vermeer',['Rembrandt','Jan van Eyck','Frans Hals'],'Around 1665.'],
['Who painted The Scream?','Edvard Munch',['Vincent van Gogh','Wassily Kandinsky','Francisco Goya'],'In 1893.'],
['Who painted Guernica?','Pablo Picasso',['Salvador Dalí','Joan Miró','Diego Rivera'],'In 1937, after the bombing of the town.'],
['Who made The Great Wave off Kanagawa?','Katsushika Hokusai',['Utagawa Hiroshige','Sesshū','Kitagawa Utamaro'],'A woodblock print from about 1831.'],
['Which Mexican painter is known for self-portraits such as The Two Fridas?','Frida Kahlo',['Georgia O’Keeffe','Diego Rivera','Remedios Varo'],'Painted in 1939.'],
['Who designed the Sagrada Família in Barcelona?','Antoni Gaudí',['Le Corbusier','Frank Gehry','Zaha Hadid'],'Begun in 1882 and still being built.'],
['Which style has pointed arches and stained glass?','Gothic',['Romanesque','Baroque','Modernism'],'About 1140 to 1500.'],
['What do you call a colour mixed with white?','A tint',['A shade','A tone','A hue'],'Mixed with black it is a shade.'],
['Who said less is more?','Ludwig Mies van der Rohe',['Frank Lloyd Wright','Le Corbusier','Christopher Wren'],'A motto of modernist architecture.'],
['Who rebuilt St Paul’s Cathedral after the Great Fire of London?','Christopher Wren',['Inigo Jones','Andrea Palladio','Nicholas Hawksmoor'],'Finished in 1710.']]}
,
{id:'music',name:'Music',bay:'Arts & Culture',intro:'How music is built from notes, scales and chords, and the people who made it.',
lessons:[
{id:'music-1',title:'Notes, scales and the keyboard',see:'In Music, open the Keyboard, tap the keys and play a C major scale.',steps:[
['Pitch','A note’s pitch is how high or low it sounds. It depends on how fast something vibrates: the A above middle C vibrates 440 times a second.'],
['Twelve notes','Western music uses twelve different notes, which then repeat higher and lower. On a piano these are seven white keys (A to G) and five black keys.'],
['Semitones and tones','From one key to the very next, black or white, is a semitone. Two semitones make a whole tone. Sharps (♯) raise a note a semitone; flats (♭) lower it.'],
['The octave','After twelve semitones you reach the same letter again, an octave higher. It vibrates exactly twice as fast, which is why the two notes sound so alike.'],
['Scales','A scale is a ladder of notes. The major scale follows whole, whole, half, whole, whole, whole, half: on the white keys from C to C. The minor scale sounds darker.']],
check:[
['How many different notes does Western music use before they repeat?','Twelve',['Seven','Eight','Ten'],'Seven white keys and five black keys.'],
['What is the distance from one piano key to the very next?','A semitone',['A whole tone','An octave','A fifth'],'Two semitones make a whole tone.'],
['A note an octave higher vibrates…','Twice as fast',['Half as fast','Ten times as fast','At the same speed'],'That is why they sound so alike.'],
['Which white keys play a C major scale?','All the white keys from C to C',['Only the black keys','Every other white key','C, E and G only'],'No sharps or flats at all.']]},
{id:'music-2',title:'Chords and keys',see:'In Music, switch the Keyboard to Chords, then open the Circle of fifths.',steps:[
['Chords','A chord is three or more notes played together. A major chord stacks the root, the note four semitones up (a major third) and the note seven up (a fifth).'],
['Major and minor','Lower the middle note of a major chord by one semitone and it becomes a minor chord, which usually sounds sadder.'],
['Keys','A piece in the key of G major uses the notes of the G major scale, and G feels like home. The key signature at the start of the music shows its sharps or flats.'],
['The circle of fifths','Arrange the twelve keys so each is a fifth above the last and they form a circle. Each step clockwise adds one sharp; anticlockwise adds one flat.'],
['Three chords','The chords on the 1st, 4th and 5th notes of a key (I, IV and V) are enough for thousands of songs, including most of the blues.']],
check:[
['Which notes make a C major chord?','C, E and G',['C, D and E','C, F and A','C, E♭ and G'],'Root, major third and fifth.'],
['How do you turn a major chord into a minor chord?','Lower its middle note by a semitone',['Raise its top note','Add a fourth note','Play it an octave higher'],'C major C–E–G becomes C minor C–E♭–G.'],
['How many sharps does G major have?','One',['None','Two','Three'],'F♯.'],
['Moving clockwise round the circle of fifths adds…','One sharp each step',['One flat each step','Two sharps each step','Nothing'],'C has none, G one, D two, and so on.']]},
{id:'music-3',title:'Musicians through time',see:'In Music, open Musicians through time and follow the lines from Haydn to Beethoven.',steps:[
['Early music','In the 11th century Guido of Arezzo invented a way to write pitch on lines, the start of the staff. Hildegard of Bingen is one of the first composers we know by name.'],
['Baroque and Classical','Bach and Handel led the Baroque, both born in 1685. In the Classical era, Haydn shaped the symphony and Mozart wrote over 600 works.'],
['Romantic','Beethoven wrote his Ninth Symphony when completely deaf. Romantic composers such as Chopin, Wagner and Tchaikovsky made music more personal and dramatic.'],
['Blues and jazz','Blues and jazz grew from African American communities in the southern United States. Louis Armstrong made the jazz solo an art; Miles Davis’s Kind of Blue is the best-selling jazz album.'],
['Popular music','Rock and roll, soul, reggae and hip hop followed. Hip hop began in the Bronx in 1973, when DJ Kool Herc looped the drum breaks of funk records.']],
check:[
['Who wrote the Ninth Symphony while completely deaf?','Ludwig van Beethoven',['Mozart','Bach','Haydn'],'It ends with the Ode to Joy.'],
['Which Baroque composer wrote The Four Seasons?','Antonio Vivaldi',['Bach','Handel','Monteverdi'],'Four violin concertos from 1725.'],
['Where did hip hop begin?','The Bronx, New York',['Kingston, Jamaica','Los Angeles','London'],'At a block party in 1973.'],
['Who is called the father of the symphony?','Joseph Haydn',['Mozart','Beethoven','Brahms'],'He wrote 104 symphonies.']]},
{id:'music-4',title:'Five notes, no clash',see:'In Music, open Keyboard: scales and chords, choose Major pentatonic, and play it.',steps:[
['Only the black keys','Play every black key from one end of a short stretch of piano and skip the white keys. You get a five-note ladder. Nothing in that set sits a harsh semitone from its neighbour.'],
['A scale with five steps','A pentatonic scale has five different notes before the pattern repeats. The common form has no semitones. Britannica notes that five-note scales appear, in different shapes, in most of the world’s music.'],
['Not one single folk tune','Versions turn up in East and Southeast Asian music, including the Javanese slendro scale, in many African and Native American traditions, and in European folk songs. The notes are not always the same five.'],
['Why guitarists like it','Because neighbouring notes are a step or more apart, a player can wander through the scale and rarely hit a sour clash. Rock and blues often lean on a minor pentatonic for that reason.'],
['A tune hiding in the black keys','Next time you pass a piano, try only the black keys. Many people can invent a short phrase at once, because the gaps leave fewer ways to go badly wrong.']
],
check:[
['How many different notes does a pentatonic scale use before it repeats?','Five',['Seven','Twelve','Three'],'Penta means five.'],
['What is special about the common pentatonic form?','It has no semitone steps',['It uses only white keys','It has no repeating octave','It can be played only on drums'],'The gaps are whole steps or wider.'],
['Where do pentatonic scales appear?','In many musical traditions around the world',['Only in European classical music','Only on the piano','Only in one Javanese village'],'They take different shapes in different places.'],
['Why can a beginner often invent a phrase on the black keys?','The notes sit far enough apart that clashes are rarer',['Black keys play only one pitch','The piano ignores black keys','Every black key is the same note'],'A major pentatonic uses those five notes.']
]},
{id:'music-5',title:'A raga is not just a scale',see:'In Music, open Instruments and tap Sitar, then Musicians through time and tap Ravi Shankar.',steps:[
['A long neck and a round gourd','A sitar has a long wooden neck, a round body often made from a gourd, and metal strings. Some strings are plucked for the melody. Others, under the frets, ring in sympathy.'],
['More than a list of notes','A raga is a melodic framework. It uses a set of notes, preferred paths between them, and typical motifs. The player aims to build a mood, not just to run up and down a scale.'],
['Time, season and a long performance','In North India, ragas have traditional links with times of day or seasons. Many concert players now treat those links lightly. A raga performance often lasts half an hour or more.'],
['A player who carried it abroad','Ravi Shankar studied sitar with Allauddin Khan and became the best-known player of North Indian classical music outside India. George Harrison later took lessons from him.'],
['Listening for the return','In a raga, notice a short motif that keeps coming back in new shapes. The pleasure is less a finished tune than hearing one idea turn, pause and return.']
],
check:[
['What is a raga?','A melodic framework for improvisation and composition',['A type of Indian drum','A written symphony in four movements','A dance step'],'It uses a set of notes, paths and motifs to create a mood.'],
['What rings under the frets of a sitar?','Sympathetic strings',['Piano hammers','A second set of drumheads','Only the player’s voice'],'They vibrate along with the plucked melody strings.'],
['How long does a raga performance typically last?','Half an hour or more',['About five minutes','About ten minutes','Less than a short folk song'],'It may be improvised, or mix improvisation with a memorised piece.'],
['Who taught George Harrison the sitar?','Ravi Shankar',['Allauddin Khan','Yehudi Menuhin','Anoushka Shankar'],'Shankar helped bring Hindustani classical music to wider Western audiences.']
]},
{id:'music-6',title:'Twenty-one strings and a family of stories',see:'In Music, open Instruments and tap Kora.',steps:[
['A gourd standing on the ground','The kora is a West African harp-lute. A long wooden neck runs through a calabash covered with skin. The player sits, rests the instrument upright, and plucks with thumbs and forefingers.'],
['Strings on two sides of a bridge','Twenty-one strings pass over a notched bridge, usually 10 on one side and 11 on the other. Leather rings on the neck are slid to tune them.'],
['Players who keep the record','Griots, also called jeli or jali, are hereditary musician-historians in parts of West Africa. Many play the kora while they recite genealogies, histories and praise.'],
['Where the playing is strong','The Gambia River valley is one centre of kora playing. The instrument is tied to Mande musical life, and its exact origin is still discussed.'],
['A name that is not the local one','Outsiders say griot. Many players use jeli or jali. Listening for the local name is a small way to hear the tradition from inside, not only from a tourist label.']
],
check:[
['What kind of instrument is the kora?','A West African harp-lute',['A pair of hand drums','A bamboo flute','A steel oil drum'],'Its body is a gourd with a long neck.'],
['How many strings does a kora usually have?','21',['6','12','88'],'They pass over a notched bridge.'],
['What is a griot’s traditional role?','To keep genealogies, histories and praise songs',['To tune pianos in concert halls','To conduct European orchestras','To carve wooden masks only'],'Many griots play the kora.'],
['What do many kora players call themselves?','Jeli or jali',['Griot, and never another name','Ngoni player only','Ashanti court drummer'],'Griot is the name more often used by outsiders.']
]},
{id:'music-7',title:'A drone that does not stop',see:'In Music, open Instruments and tap Didgeridoo.',steps:[
['A wooden tube resting on the ground','The instrument widely called a didgeridoo is a straight tube, often eucalyptus. The far end sits on the ground. The player buzzes the lips, much as a brass player does.'],
['Made hollow by insects or fire','In northern Australia, makers use logs hollowed by termites or fire, then add a wax or resin mouthpiece. Earlier instruments in some regions were bamboo.'],
['Breathing in while the sound goes on','Circular breathing lets the player store air in the cheeks, blow that air out, and snatch a breath through the nose. The drone can continue without a gap.'],
['Many names, and rules about playing','Didgeridoo is not an Aboriginal word. Yolngu speakers in north-east Arnhem Land call their instrument a yidaki. AIATSIS notes that, in tradition, the instrument is played by men.'],
['Listen for the rhythm inside one note','The pitch may stay almost the same, yet the tone pulses as the player breathes, hums and changes the mouth. The music lives in that moving colour, not in a run of different notes.']
],
check:[
['How is the sound of a didgeridoo first made?','By buzzing the lips into the tube',['By plucking 21 strings','By hitting a stretched skin with sticks','By blowing across a flute hole only'],'The method is close to a brass instrument.'],
['What lets a player keep the drone going?','Circular breathing',['Changing to a new tube every second','Using a piano pedal','Stopping to retune'],'Air stored in the cheeks covers the moment of breathing in.'],
['What do Yolngu speakers call their instrument?','A yidaki',['A didgeridoo, which is the Yolngu word','A coolamon','A clapstick'],'Didgeridoo is not an Aboriginal word.'],
['Who traditionally plays the didgeridoo, according to AIATSIS?','Men',['Only women','Only children','Anyone, with no cultural rules'],'Women may help harvest and make instruments.']
]},
{id:'music-8',title:'An oil drum that can play a tune',see:'In Music, open Instruments and tap Steelpan.',steps:[
['A dented metal face','A steelpan is made from the end of a metal drum. The face is sunk and hammered into separate dents. Each dent sounds a different pitch when struck with a rubber-tipped stick.'],
['From banned drums to bamboo','In Trinidad, officials restricted drums and other instruments at Carnival. Players turned to tamboo bamboo, lengths of bamboo stamped on the ground, before metal took over.'],
['A shared invention','Pans grew in Trinidad and Tobago from leftover oil drums. Several players shaped the instrument. Trinidad’s national library says it was first made around 1939.'],
['A band, not one pot','A steelband uses pans of different sizes, from high tenor pans that carry the tune to deep bass pans. An engine room of irons and shakers keeps the time.'],
['Carnival still sets the test','Each year before Carnival, bands compete at Panorama. The instrument that began as street experiment is now the national instrument of Trinidad and Tobago.']
],
check:[
['What is a steelpan made from?','The hammered end of a metal drum',['A hollow gourd with 21 strings','A eucalyptus tube','A wooden box with piano keys'],'Each dent is tuned to a pitch.'],
['What did Carnival players use after drums were restricted?','Tamboo bamboo',['Church bells only','Imported brass bands','Wooden violins'],'Bamboo lengths were stamped on the ground.'],
['Where was the steelpan invented?','Trinidad and Tobago',['Trinidad alone, with no link to Tobago','Japan','Scotland'],'It developed from oil drums in the 20th century.'],
['What is Panorama?','A steelband competition held before Carnival',['A type of kora tuning','A raga for morning','A pentatonic scale'],'It has been held since 1963.']
]}],
more:[
['Which instrument does the orchestra tune to?','The oboe',['The violin','The piano','The trumpet'],'It plays an A.'],
['Which family does the saxophone belong to?','Woodwind',['Brass','Strings','Percussion'],'It uses a reed, even though it is made of brass.'],
['What does the word piano come from?','Pianoforte, meaning soft-loud',['A city in Italy','The inventor’s name','The Latin for hammer'],'It can play soft and loud, unlike the harpsichord.'],
['Who wrote The Rite of Spring?','Igor Stravinsky',['Claude Debussy','Maurice Ravel','Sergei Rachmaninoff'],'Its 1913 premiere caused uproar.'],
['Which ballet did Tchaikovsky write?','The Nutcracker',['The Firebird','Boléro','The Rite of Spring'],'He also wrote Swan Lake.'],
['Bob Marley is famous for which style?','Reggae',['Calypso','Ska punk','Afrobeat'],'From Jamaica.'],
['What is a leitmotif?','A theme linked to a character or idea',['A kind of dance','The last chord of a piece','A very fast scale'],'Wagner used them; so does John Williams in Star Wars.'],
['How many lines does a music staff have?','Five',['Four','Six','Seven'],'Notes sit on the lines and in the spaces.'],
['What is the relative minor of C major?','A minor',['C minor','E minor','G minor'],'It uses the same notes, starting on A.'],
['Which Indian musician taught George Harrison the sitar?','Ravi Shankar',['Zakir Hussain','A. R. Rahman','Tyagaraja'],'In the 1960s.']]}
,
{id:'literature',name:'Literature & Poetry',bay:'Arts & Culture',intro:'How poems and stories work, and the great books and writers behind them.',
lessons:[
{id:'literature-1',title:'How a poem works',see:'In Literature & Poetry, open the Living manuscript and watch Sonnet 18 write itself, then tap the margin notes.',steps:[
['Lines and stanzas','A poem is written in lines rather than sentences running across the page. A group of lines is a stanza, a little like a paragraph.'],
['Rhythm and metre','Metre is the beat of a line. Shakespeare’s sonnets use iambic pentameter: five pairs of syllables, each going da-DUM, as in “Shall I compare thee to a summer’s day?”'],
['Rhyme scheme','We label rhymes with letters. In ABAB the first and third lines rhyme, and so do the second and fourth. A rhyming couplet is two lines in a row that rhyme.'],
['The sonnet','A sonnet has fourteen lines. A Shakespearean sonnet rhymes ABAB CDCD EFEF GG, so its last two lines snap shut like a lid.'],
['Imagery and simile','Imagery paints a picture in the reader’s mind. A simile compares using “like” or “as” (“lonely as a cloud”); a metaphor says one thing is another (“Hope is the thing with feathers”).'],
['Haiku','A Japanese haiku is tiny: in Japanese it has 5, 7 and 5 sound units. It usually captures one moment in nature, often with a hint of the season.']],
check:[
['How many lines does a sonnet have?','Fourteen',['Ten','Twelve','Sixteen'],'Shakespeare wrote 154 of them.'],
['In the rhyme scheme ABAB, which lines rhyme with the first line?','The third',['The second','The fourth','None'],'Lines with the same letter rhyme.'],
['“Lonely as a cloud” is an example of…','A simile',['A metaphor','A rhyme','A stanza'],'It compares with “as”.'],
['What is the beat of iambic pentameter?','Five da-DUM pairs per line',['Three beats per line','Every word stressed','No fixed beat'],'Penta means five.']]},
{id:'literature-2',title:'Stories and the people in them',see:'In Literature & Poetry, open Character constellations and choose Hamlet, then tap a character.',steps:[
['Plot','The plot is the chain of events in a story. Many follow a shape: a beginning that sets things up, rising trouble, a climax, and a resolution.'],
['Characters','The protagonist is the main character. An antagonist works against them. Minor characters help, hinder or show us another side of the hero.'],
['Relationships','Stories are driven by how characters are linked: family, love, rivalry, loyalty and betrayal. In Hamlet, Claudius has killed Hamlet’s father and married his mother.'],
['Narrator','A first-person narrator says “I” and is a character (Pip in Great Expectations). A third-person narrator stands outside the story (Pride and Prejudice).'],
['Tragedy and comedy','A tragedy ends in disaster for the hero, often because of their own flaw, as with Macbeth’s ambition. A comedy ends happily, often with a wedding.'],
['Theme','The theme is the big idea a story explores, such as ambition, revenge, love or growing up. The same theme can appear in books thousands of years apart.']],
check:[
['What is the main character of a story called?','The protagonist',['The antagonist','The narrator','The author'],'The antagonist works against them.'],
['A story told by a character who says “I” has…','A first-person narrator',['A third-person narrator','No narrator','Two narrators'],'Like Pip in Great Expectations.'],
['What flaw drives Macbeth to disaster?','Ambition',['Laziness','Jealousy','Shyness'],'Spurred on by Lady Macbeth.'],
['Which kind of play usually ends with a wedding?','A comedy',['A tragedy','A history','An epic'],'Tragedies end in disaster.']]},
{id:'literature-3',title:'Great books and their writers',see:'In Literature & Poetry, open the Pop-up books, then visit the Writers’ desks.',steps:[
['Epics','The oldest stories were epics, long poems about heroes, first passed on by speaking. Homer’s Odyssey follows Odysseus on his ten-year voyage home from Troy.'],
['The first novel','The Tale of Genji, written around 1010 by Murasaki Shikibu, a lady at the Japanese court, is often called the world’s first novel.'],
['Shakespeare','William Shakespeare wrote about 39 plays and 154 sonnets around 1590 to 1613, and added hundreds of words and phrases to English.'],
['The novel grows','In the 1700s and 1800s the novel became the great popular form. Jane Austen wrote sharp comedies of manners; Charles Dickens published in monthly parts.'],
['Writers at work','Most great books were written by hand with a quill or pen. Emily Dickinson wrote nearly 1,800 poems, but fewer than a dozen were printed in her life.'],
['Modern writing','In the 1900s writers tried new ways to tell stories. Ernest Hemingway used short, plain sentences; others followed the flow of a character’s thoughts.']],
check:[
['Which work is often called the world’s first novel?','The Tale of Genji',['Don Quixote','The Odyssey','Pride and Prejudice'],'Written around 1010.'],
['Who is the hero of the Odyssey?','Odysseus',['Achilles','Hector','Aeneas'],'He sails home from the Trojan War.'],
['How many sonnets did Shakespeare write?','154',['14','39','400'],'And about 39 plays.'],
['Who wrote Pride and Prejudice?','Jane Austen',['Charlotte Brontë','George Eliot','Mary Shelley'],'Published in 1813.']]},
{id:'literature-4',title:'A king who cannot get home',see:'In Literature & Poetry, open Pop-up books and choose The Odyssey.',steps:[
['A hall full of unwanted guests','Suitors eat and drink in Odysseus’s house on Ithaca. His wife Penelope waits, while their son Telemachus leaves to ask for news of a father gone for years.'],
['Home, after a long war','The Odyssey, traditionally given to Homer, follows Odysseus after the Trojan War. He wanders for ten years, though the poem’s own action covers only the closing weeks.'],
['A story told out of order','The poem does not open at Troy. It starts near the end. Later, among the Phaeacians, Odysseus tells of the Cyclops, Circe, the dead, and the monsters Scylla and Charybdis.'],
['Guests, hosts and the way home','Greek custom treated hospitality, xenia, as a duty under Zeus. The Cyclops eats his guests. The suitors abuse the host’s house. Getting home, nostos, is the poem’s other great test.'],
['A bed that cannot be moved','Penelope tests the stranger by asking that their bed be moved. Odysseus knows he built it around a living olive tree, so it cannot shift. That private fact, not a boast, proves who he is.']
],
check:[
['Who is trying to sail home in the Odyssey?','Odysseus, king of Ithaca',['Achilles','Hector','Agamemnon'],'The poem follows him after the Trojan War.'],
['How does the Odyssey begin its telling?','Near the end, with earlier wanderings told later',['At the first day of the Trojan War','With the funeral of Odysseus','In a letter written by Penelope'],'Odysseus later recounts his wanderings to the Phaeacians.'],
['What does xenia mean in the poem?','The duty of hospitality between host and guest',['A sacrifice owed only to Poseidon','The right to rule Ithaca','A ritual of burial at sea'],'The Cyclops and the suitors both break that duty.'],
['How does Odysseus prove himself to Penelope?','He knows their bed was built around a living olive tree',['He shows a letter carried from Troy','He strings the great bow in the contest','His dog recognises him at the gate'],'The dog and a nurse recognise him. Penelope asks about the bed.']
]},
{id:'literature-5',title:'A prince seen from behind a screen',see:'In Literature & Poetry, open Pop-up books and choose The Tale of Genji.',steps:[
['Corridors, sleeves and overheard talk','The Tale of Genji follows court life in Heian Japan: visits, letters, music, and feelings noticed from behind screens. Rank and seasonal dress can matter as much as open speech.'],
['A book written in Japanese','Murasaki Shikibu, a lady at the imperial court, wrote it at the start of the 11th century. Chinese was the court’s scholarly language, and Japanese prose by women was often taken less seriously.'],
['Often called the first novel','Genji is generally considered the world’s first novel. It runs to 54 chapters and weaves prose with hundreds of short court poems. That label is a widely shared judgement, not a date.'],
['Love, then a darker weather','Much of the book follows Genji’s attachments and the women around him. As it goes on, the tone darkens, in keeping with a Buddhist sense that worldly beauty does not last.'],
['Reading the unsaid','In Genji, a poem tucked into a letter can say what a speaker will not say aloud. Watching what is left unsaid is part of how the court, and the book, works.']
],
check:[
['Who wrote The Tale of Genji?','Murasaki Shikibu',['Sei Shōnagon','Izumi Shikibu','Lady Sarashina'],'She was a lady in attendance at the Heian court.'],
['In what language did Murasaki write Genji?','Japanese',['Chinese','Sanskrit','Korean'],'Chinese was the court’s scholarly language.'],
['How many chapters does The Tale of Genji have?','54',['12','24','100'],'The story follows Genji and then his legacy.'],
['Why is Genji often called the world’s first novel?','It is a long work of imaginative prose about private lives',['It was the first book printed in Japan','It is a collection of court laws','It was written by the emperor'],'The label is a common judgement, not a simple date.']
]},
{id:'literature-6',title:'Windmills that look like giants',see:'In Literature & Poetry, open Pop-up books and choose Don Quixote.',steps:[
['An old horse and a homemade quest','Alonso Quixano, a minor gentleman of La Mancha, reads so many tales of knights that he renames himself Don Quixote. He rides out on an old horse, Rocinante.'],
['A squire who sees the ordinary world','Sancho Panza, a practical neighbour, rides with him. Where Quixote sees giants, castles and enchantment, Sancho often sees inns, flocks and windmills.'],
['The famous charge','In one episode Quixote attacks windmills, taking them for giants. The phrase tilting at windmills now means fighting enemies that are not really there.'],
['Two parts, ten years apart','Miguel de Cervantes published the first part in 1605 and the second in 1615. The book began as a parody of chivalric romance and is often called an early modern novel.'],
['A word from a mistaken knight','Quixotic now describes an idealistic chase that ignores practical odds. The joke in the novel is sharper: the knight can be ridiculous and still, at times, generous and brave.']
],
check:[
['Who wrote Don Quixote?','Miguel de Cervantes',['Lope de Vega','Francisco de Quevedo','Garcilaso de la Vega'],'Part 1 appeared in 1605 and Part 2 in 1615.'],
['Who is Don Quixote’s squire?','Sancho Panza',['Rocinante','Cardenio','The priest from his village'],'Sancho often sees the plain facts Quixote misses.'],
['What does Don Quixote attack, thinking they are giants?','Windmills',['A flock of sheep','A group of monks','The walls of an inn'],'He later mistakes sheep for armies and an inn for a castle.'],
['What does quixotic mean?','Idealistic in a way that ignores practical odds',['Skilled with a sword','Careful with money','Devoted to a squire'],'The word comes from the knight’s name.']
]},
{id:'literature-7',title:'A village that meets a new power',see:'In Literature & Poetry, open Pop-up books and choose Things Fall Apart.',steps:[
['A wrestler with a famous temper','Things Fall Apart opens in Umuofia, an Igbo community. Okonkwo is a respected farmer and wrestling champion, proud, quick-tempered, and ashamed of his father’s easygoing life.'],
['Rules, titles and family duties','Chinua Achebe shows a society with its own courts, festivals, kinship duties and religious obligations. The novel treats the village as a complex world, neither a paradise nor a blank.'],
['Exile, then return','After he accidentally kills a clansman, Okonkwo is exiled for seven years. On his return, missionaries and a colonial government have entered the district, and some of his people have joined the new church.'],
['A book written to answer other books','Achebe published the novel in 1958. He wrote it because earlier European books about Africa had treated African people as scenery, without complex speech or inner lives.'],
['Whose story gets the last page','The novel ends with a colonial official planning a short paragraph about Okonkwo for a book on British rule. The clash of those two tellings is what the last pages leave with you.']
],
check:[
['Who wrote Things Fall Apart?','Chinua Achebe',['Wole Soyinka','Ngũgĩ wa Thiong’o','Amos Tutuola'],'It was published in 1958.'],
['Who is the central figure of the novel?','Okonkwo',['Mr Brown','Nwoye','The district commissioner'],'He is a leader in the Igbo village of Umuofia.'],
['How long is Okonkwo’s exile?','Seven years',['Three years','One year','Twenty years'],'He goes to Mbanta, the village of his mother’s people.'],
['Why did Achebe write the novel?','To answer European books that reduced African lives',['To retell a Greek epic in Nigeria','To write a guidebook for missionaries','To avoid describing village customs'],'He wanted African people shown as speakers with complex lives.']
]},
{id:'literature-8',title:'A town founded in a swamp',see:'In Literature & Poetry, open Pop-up books and choose One Hundred Years of Solitude.',steps:[
['Ice shown as a wonder','One Hundred Years of Solitude follows the Buendías in Macondo, a town José Arcadio Buendía founds in a swamp. Travelling strangers bring marvels, and ice is shown to the town as a wonder.'],
['Seven generations, one family','Gabriel García Márquez follows the Buendías across about a century. Children inherit names and tempers, so the family seems to repeat itself even as the town rises and wears out.'],
['Magic treated as ordinary weather','In magical realism, impossible events are told in the same calm voice as daily life. In this novel a rain lasts nearly five years, and people treat it as part of the town’s history.'],
['A private chronicle of a public century','Published in Spanish in 1967, the book became the best-known novel of the Latin American Boom. It helped bring García Márquez the Nobel Prize in Literature in 1982.'],
['A plaza, then an argument over numbers','In December 1928, Colombian troops fired on banana strikers at Ciénaga. That people died is agreed. How many died is still disputed. The novel carries that silence into Macondo.']
],
check:[
['Who wrote One Hundred Years of Solitude?','Gabriel García Márquez',['Jorge Luis Borges','Mario Vargas Llosa','Isabel Allende'],'It was published in Spanish in 1967.'],
['What is the name of the town in the novel?','Macondo',['Umuofia','Ithaca','La Mancha'],'José Arcadio Buendía founds it in a swamp.'],
['How many generations of the Buendía family does the novel follow?','Seven',['Two','Three','Twelve'],'Names and traits recur across the generations.'],
['What is magical realism in this novel?','Impossible events told in the same voice as ordinary life',['A story set only in a dream','A poem written in strict rhyme','A history book with no invented scenes'],'A rain lasting nearly five years is one example.']
]}],
more:[
['Who wrote Don Quixote?','Miguel de Cervantes',['Lope de Vega','Dante Alighieri','Gabriel García Márquez'],'Published in two parts, 1605 and 1615.'],
['Who wrote Frankenstein?','Mary Shelley',['Bram Stoker','Emily Brontë','Jane Austen'],'She began it aged 18.'],
['Which book begins “Call me Ishmael”?','Moby-Dick',['Treasure Island','Robinson Crusoe','The Old Man and the Sea'],'Herman Melville, 1851.'],
['Which book begins “It was the best of times, it was the worst of times”?','A Tale of Two Cities',['Great Expectations','Oliver Twist','Bleak House'],'Dickens, 1859.'],
['Who wrote War and Peace?','Leo Tolstoy',['Fyodor Dostoevsky','Anton Chekhov','Ivan Turgenev'],'Set during Napoleon’s invasion of Russia.'],
['What is an epic?','A long poem about heroic deeds',['A short funny poem','A play in five acts','A diary'],'Like the Odyssey or Gilgamesh.'],
['Which Chinese poet wrote Quiet Night Thought?','Li Bai',['Du Fu','Confucius','Wang Wei'],'A Tang dynasty poet of the 700s.'],
['Who wrote the haiku about an old pond and a frog?','Matsuo Bashō',['Murasaki Shikibu','Yosa Buson','Kobayashi Issa'],'In 1686.'],
['In Romeo and Juliet, which families are feuding?','The Montagues and the Capulets',['The Bennets and the Darcys','The Lancasters and the Yorks','The Medici and the Borgias'],'Romeo is a Montague, Juliet a Capulet.'],
['What is a metaphor?','Saying one thing is another',['A comparison using “like”','A pair of rhyming lines','A long story poem'],'“Hope is the thing with feathers.”'],
['Who wrote The Tyger?','William Blake',['William Wordsworth','John Keats','Lord Byron'],'“Tyger Tyger, burning bright.”'],
['How many syllables does an English haiku usually have?','17 (5, 7, 5)',['14','10','20'],'Based on Japanese sound units.']]}
,
{id:'mythology',name:'Mythology & Religion',bay:'Arts & Culture',intro:'Where the world’s religions began, what they teach, and the gods and myths of the ancient world.',
lessons:[
{id:'mythology-1',title:'The world’s great religions',see:'In Mythology & Religion, open Where religions began and choose each religion to see where it spread.',steps:[
['Abrahamic religions','Judaism, Christianity and Islam all trace their story back to Abraham, and all teach that there is one God. Judaism is the oldest of the three.'],
['Christianity and Islam','Christianity began with Jesus in Judea about AD 30 and is the largest religion, with about 2.3 billion followers. Islam began with the Prophet Muhammad in Mecca in AD 610 and has about 2 billion.'],
['Religions from India','Hinduism has no single founder and roots about 3,500 years old. Buddhism (the Buddha), Jainism (Mahavira) and Sikhism (Guru Nanak) also began in India.'],
['Karma and rebirth','Hindus, Buddhists, Jains and Sikhs share the idea that actions have consequences (karma) and, in most of these faiths, that the soul or self is reborn.'],
['China and Japan','Confucianism teaches respect, learning and good government. Taoism teaches living in harmony with the Tao, “the Way”. Shinto, in Japan, honours kami, spirits in nature.'],
['Places of worship','Jews meet in synagogues, Christians in churches, Muslims in mosques, Hindus in temples (mandirs), Sikhs in gurdwaras, and Shinto followers at shrines.']],
check:[
['Which is the largest religion in the world?','Christianity',['Islam','Hinduism','Buddhism'],'About 2.3 billion followers.'],
['Where did Islam begin?','Mecca',['Jerusalem','Baghdad','Cairo'],'In AD 610, with the Prophet Muhammad.'],
['Who founded Sikhism?','Guru Nanak',['Mahavira','The Buddha','Confucius'],'In Punjab, about AD 1500.'],
['What is a Sikh place of worship called?','A gurdwara',['A synagogue','A mandir','A pagoda'],'Every gurdwara has a free kitchen, the langar.']]},
{id:'mythology-2',title:'Gods of the ancient world',see:'In Mythology & Religion, open Gods and goddesses and compare the columns.',steps:[
['Pantheons','A pantheon is all the gods of one people. Many ancient peoples believed in many gods, each in charge of part of the world, such as the sea or the harvest.'],
['Greek gods','The twelve Olympians lived on Mount Olympus, led by Zeus, god of the sky. His brothers Poseidon and Hades ruled the sea and the underworld.'],
['Roman gods','The Romans matched their gods to the Greek ones: Zeus became Jupiter, Hera Juno, Poseidon Neptune and Athena Minerva. Our planets are named after them.'],
['Norse gods','The Norse gods lived in Asgard. Odin was the wise chief, Thor fought giants with his hammer, and Loki caused trouble. Wednesday, Thursday and Friday are named after them.'],
['Egyptian gods','Many Egyptian gods had animal heads: Horus a falcon, Anubis a jackal, Thoth an ibis. Ra was the sun, and Osiris judged the dead.'],
['Hindu gods','Brahma creates, Vishnu preserves and Shiva destroys so the world can be renewed. Ganesha, with an elephant’s head, removes obstacles.']],
check:[
['Who was the Greek king of the gods?','Zeus',['Apollo','Poseidon','Hermes'],'He threw thunderbolts from Mount Olympus.'],
['Which day of the week is named after Thor?','Thursday',['Tuesday','Wednesday','Saturday'],'Thor’s day.'],
['Which Egyptian god had the head of a jackal?','Anubis',['Horus','Thoth','Ra'],'He watched over mummification.'],
['In Hinduism, which god is the preserver?','Vishnu',['Brahma','Shiva','Ganesha'],'He comes to earth in avatars such as Rama and Krishna.']]},
{id:'mythology-3',title:'Great myths',see:'In Mythology & Religion, open Great myths and read the flood stories side by side.',steps:[
['What is a myth?','A myth is a traditional story, often about gods or heroes, that explains how the world came to be, or why things are as they are.'],
['Creation stories','Almost every culture tells how the world began. In Norse myth it is made from the body of a giant, Ymir; in Chinese myth Pangu pushes the sky and earth apart.'],
['Flood stories','Many peoples told of a great flood: Utnapishtim in Mesopotamia, Noah in the Hebrew Bible, Manu in India and Deucalion in Greece.'],
['Heroes','Heroes go on quests and face monsters. The Epic of Gilgamesh, from ancient Mesopotamia, is the oldest great story we have. Heracles performed twelve labours.'],
['Explaining nature','Myths explained nature. The Greeks said winter came because Demeter grieved while her daughter Persephone was in the underworld.'],
['Tricksters','Tricksters are clever, mischievous figures who break the rules, such as Loki, Anansi the spider from West Africa and Coyote in Native American stories.']],
check:[
['Which is the oldest great story we have?','The Epic of Gilgamesh',['The Odyssey','The Ramayana','Beowulf'],'From ancient Mesopotamia.'],
['How did Theseus find his way out of the Labyrinth?','With a thread from Ariadne',['By following the stars','With a map from Daedalus','On a flying horse'],'He killed the Minotaur first.'],
['In Greek myth, why is there winter?','Demeter grieves while Persephone is in the underworld',['Zeus is angry','The sun god rests','Poseidon floods the land'],'Persephone ate pomegranate seeds there.'],
['Anansi the spider comes from the stories of…','West Africa',['Japan','Scandinavia','Mexico'],'The Akan people of Ghana.']]},
{id:'mythology-4',title:'Country that still holds a story',see:'In Mythology & Religion, open Great myths and tap The Dreaming.',steps:[
['A hill that is more than scenery','In many Aboriginal traditions, a hill, waterhole or river is not empty landscape. Ancestral beings shaped those places, and their presence is still understood to be there.'],
['Not one story for the whole continent','The Dreaming is an English name for this. Each language has its own word. There is no single Dreaming story, because Aboriginal peoples belong to many nations, each with its own law.'],
['Journeys that left a map','During the Dreaming, ancestral beings travelled, and their actions made landforms, plants, animals and people. They also set down laws for living. The journeys can still be traced as songlines.'],
['Songs that carry a route','Songlines link places across Country. Singing them can hold directions, water and obligations. Only the right people may speak for a particular Country or tell a restricted story.'],
['A place that asks for care','Next time a lookout or a waterhole is treated as just a view, remember that for Traditional Owners it may be a living place. Asking who speaks for that Country is part of respect.']
],
check:[
['What did ancestral beings do in the Dreaming?','They shaped the land and set down laws for living',['They wrote the first Australian laws in English','They arrived with the first European ships','They lived only in the sky, never on the land'],'Their presence is still understood to be in Country.'],
['Why is there no single Dreaming story?','Aboriginal peoples belong to many nations, each with its own law',['Every community tells the same written book','The stories were all collected in one song','Only one language group kept the tradition'],'The Dreaming is an English name for many traditions.'],
['What is a songline?','A route across Country held in song and story',['A modern highway between capital cities','A written map kept only in museums','A song with no link to any place'],'Songlines can carry directions, water and obligations.'],
['Who may speak for a particular Country?','The people with the right to speak for that Country',['Anyone who has visited the place once','Any museum that displays a painting of it','The first person to write the story down'],'Some knowledge is restricted, not public.']
]},
{id:'mythology-5',title:'A hook dropped into deep water',see:'In Mythology & Religion, open Great myths and tap Māui.',steps:[
['Brothers in a canoe, and a line gone tight','In many Polynesian tellings, Māui goes fishing with reluctant brothers. The line jerks, the canoe lurches, and what rises is not an ordinary catch but land.'],
['A trickster who finishes the world','Māui is a culture hero across Polynesia. Stories say he brought islands up from the sea, captured the sun, lifted the sky and gave people fire. Tellings differ from island to island.'],
['A fish that is still called land','In Māori tradition, Māui fished up the North Island. The South Island is often called Te Waka-a-Māui, Māui’s canoe. Other Māori communities keep different details of that voyage.'],
['A sun that moved too fast','Another well-known story says the days were too short. Māui and his brothers snared the sun and slowed it, so people had longer days for work. Hawaiian tradition places a sun-snaring at Haleakalā.'],
['Names that still sit on the map','If you see Te Waka-a-Māui used for the South Island, that name is the canoe from the fishing story. The land is being remembered as something hauled up, not only as geography.']
],
check:[
['Who is Māui in Polynesian tradition?','A trickster culture hero known across the Pacific',['A king of ancient Japan','A Greek god of the sea','A sky god of the Akan'],'Stories about him differ from island to island.'],
['What does Māui fish up in Māori tradition?','The North Island of New Zealand',['The Hawaiian island of Maui only','Australia','A golden fleece'],'Te Ara records the South Island as Māui’s canoe.'],
['Why does Māui snare the sun?','So the days would last longer',['So night would never end','So the sea would freeze','So fire would disappear'],'In the story the sun had been moving too fast.'],
['What does Te Waka-a-Māui mean?','Māui’s canoe',['Māui’s fishing hook','The house of the sun','The lifted sky'],'Te Ara uses it for the South Island.']
]},
{id:'mythology-6',title:'A spider who wanted the stories',see:'In Mythology & Religion, open Great myths and tap Anansi the spider.',steps:[
['A small spider at the sky god’s door','Anansi, also called Ananse, is a spider trickster of the Akan peoples. In a famous tale he asks Nyame, the sky god, for the stories the god is keeping.'],
['Tasks that look impossible','Nyame will not simply hand the stories over. Anansi is set hard captures. Versions differ, but a python, a leopard and hornets appear again and again. He wins by tricks, not strength.'],
['Stories that change their name','When Anansi succeeds, the tales are no longer only the sky god’s. Akan speakers call such stories anansesem, spider stories. Anansi’s own name comes from the Akan word for spider.'],
['A passenger on a forced voyage','Enslaved Akan people carried Anansi stories across the Atlantic. In Jamaica the spider is often called Anancy, and the tales were told at night in households after slavery as well.'],
['Cunning kept as a kind of memory','Anancy stories still turn up in Jamaican storytelling. They kept a West African habit of teaching by a trickster’s mistakes, long after the voyage that carried them.']
],
check:[
['Who is Anansi?','A spider trickster of Akan tradition',['A sun goddess of Japan','A Sumerian queen of heaven','A Māori canoe ancestor'],'His name is linked to the Akan word for spider.'],
['Who holds the stories Anansi wants?','Nyame, the sky god',['Amaterasu','Inanna','Māui'],'Anansi wins them by completing hard tasks.'],
['What are anansesem?','Spider stories in Akan tradition',['Sacred songs of the Dreaming','Japanese cave rituals','Sumerian clay tablets'],'After Anansi’s bargain, the tales take his name.'],
['How did Anansi stories reach Jamaica?','Enslaved Akan people carried them across the Atlantic',['Japanese traders brought them in the 1600s','They were invented in London theatres','Māori voyagers left them there'],'In Jamaica the spider is often called Anancy.']
]},
{id:'mythology-7',title:'A cave door and a sudden laugh',see:'In Mythology & Religion, open Gods and goddesses and tap Amaterasu.',steps:[
['Heaven gone dark','Amaterasu, the sun goddess, shuts herself in a rock cave. The Kojiki, compiled in 712, tells how the world then falls dark after the violence of her brother Susanoo.'],
['Gods who try noise and light','The other gods gather outside. They hang a mirror and jewels, set birds crowing, and watch Ame no Uzume dance. The crowd laughs, and the racket reaches the goddess inside.'],
['A face in the mirror','Curious, Amaterasu opens the door a little and sees a brilliant figure in the mirror. She is drawn out, a strong god pulls her clear, and a sacred rope stops her hiding again.'],
['Light returns, and a shrine remains','With her return, the darkness lifts. Her chief shrine is Ise Jingū, where a holy mirror is kept as her symbol. The imperial family traces its descent to her.'],
['Why a mirror can stand for the sun','The mirror in the cave story is not only a trick. At Ise it still stands for Amaterasu herself. Scholars also read the hiding as a story about eclipse or the shortest days of winter.']
],
check:[
['Why does Amaterasu hide in a cave?','Because of her brother Susanoo’s violence',['Because Māui has snared the sun','Because Inanna has taken her jewels','Because the sky god has stolen her stories'],'The Kojiki places the story after Susanoo’s offences.'],
['What helps lure Amaterasu out?','A mirror, and the laughter of the other kami',['A fishing hook and a canoe','A python, a leopard and hornets','Seven locked gates'],'She is curious about the noise and the bright figure.'],
['Where is Amaterasu’s chief shrine?','Ise Jingū',['The Grand Shrine of Izumo only','A cave on Mount Fuji','A temple in Kyoto’s palace'],'A holy mirror there is her symbol.'],
['When was the Kojiki compiled?','712',['512','1010','1605'],'It is one of Japan’s earliest written collections of these myths.']
]},
{id:'mythology-8',title:'Seven gates, and something left behind',see:'In Mythology & Religion, open Great myths and tap Inanna’s descent.',steps:[
['A queen dressed for a dangerous visit','Inanna, queen of heaven, goes down to the underworld. She wears her crown, beads and other signs of power, and she means to enter her sister Ereshkigal’s realm.'],
['One gate, one thing removed','At each of seven gates a piece of her finery is taken. By the last gate none of her splendour remains. The poem treats this stripping as the law of that place.'],
['Held below, then brought back','Ereshkigal keeps Inanna among the dead. Helpers later revive her. In the Sumerian telling she cannot simply walk out: someone must remain in her place.'],
['A substitute who did not choose the journey','Inanna’s husband Dumuzi is taken. His sister shares the term, so each spends part of the year below. The story survives on clay tablets from ancient Sumer.'],
['A story older than many later hells','The same goddess was later called Ishtar. Readers still meet the descent because it is among the oldest written journeys to the land of the dead, and it refuses a free return.']
],
check:[
['Who is Inanna in this story?','The Sumerian queen of heaven',['The Japanese sun goddess','An Akan spider trickster','The Māori fisher of islands'],'She is later identified with Ishtar.'],
['What happens at each of the seven gates?','A piece of Inanna’s regalia is removed',['She is given a new crown','The gates stay shut for ever','Her sister returns her jewels'],'By the last gate she is powerless.'],
['Who rules the underworld Inanna enters?','Ereshkigal',['Nyame','Susanoo','Ame no Uzume'],'Ereshkigal is Inanna’s sister.'],
['What must happen before Inanna can leave?','Someone must remain in the underworld in her place',['She must fish an island from the sea','She must give the stories back to Nyame','She must hide in a cave until dawn'],'Dumuzi is taken, and his sister shares the term.']
]}],
more:[
['How many pillars of Islam are there?','Five',['Three','Seven','Ten'],'Faith, prayer, giving, fasting and pilgrimage.'],
['What are the Four Noble Truths part of?','Buddhism',['Hinduism','Jainism','Taoism'],'Taught by the Buddha.'],
['What does ahimsa mean?','Not harming living things',['Prayer five times a day','Rebirth','The way of nature'],'At the heart of Jainism.'],
['What is the holy book of Sikhism?','The Guru Granth Sahib',['The Avesta','The Analects','The Vedas'],'Treated as the living Guru.'],
['Which god is the Roman version of Poseidon?','Neptune',['Mars','Mercury','Vulcan'],'Ruler of the sea.'],
['Which Norse god gave an eye for wisdom?','Odin',['Thor','Tyr','Loki'],'He drank from the well of wisdom.'],
['What did Ma’at’s feather weigh against?','A dead person’s heart',['The pharaoh’s crown','The Nile flood','The sun'],'A light heart passed into the afterlife.'],
['Who is Hanuman?','The monkey god who helps Rama',['The elephant-headed god','The goddess of wealth','The demon king of Lanka'],'He leapt the sea to Lanka.'],
['What is Ragnarök?','The final battle of the Norse gods',['The Norse world tree','Thor’s hammer','The hall of dead warriors'],'A new world rises afterwards.'],
['Which religion honours kami?','Shinto',['Taoism','Confucianism','Buddhism'],'Spirits found in nature.'],
['Which religion began in ancient Iran with the prophet Zarathustra?','Zoroastrianism',['Bahá’í Faith','Manichaeism','Mithraism'],'Its sacred text is the Avesta.'],
['Who made the world from Tiamat’s body in Babylonian myth?','Marduk',['Enki','Gilgamesh','Anu'],'Told in the Enuma Elish.']]}
,
{id:'film',name:'Film',bay:'Arts & Culture',intro:'How moving pictures work, how directors use the camera, and the films that changed cinema.',
lessons:[
{id:'film-1',title:'How moving pictures work',see:'In Film, open Frame rate and try 2, 12 and 24 frames a second.',steps:[
['Still pictures','A film is a long series of still photographs, called frames. Nothing in any single frame moves.'],
['Seeing movement','Shown quickly one after another, the frames blend together in your brain and you see smooth movement. Below about 10 pictures a second it looks jerky.'],
['24 frames a second','Since sound films arrived in the late 1920s, cinema has used 24 frames a second, so a two-hour film has about 172,800 frames.'],
['The first moving pictures','In 1878 Eadweard Muybridge photographed a galloping horse with a row of cameras. In 1895 the Lumière brothers held the first paid film show in Paris.'],
['Animation','Animators draw or model every frame. Many cartoons use 12 new drawings a second, each shown twice.']],
check:[
['What is a single picture in a film called?','A frame',['A shot','A scene','A reel'],'Films are made of thousands of frames.'],
['How many frames a second does cinema usually use?','24',['10','60','100'],'The standard since sound films.'],
['Who held the first paid film show, in Paris in 1895?','The Lumière brothers',['Thomas Edison','Georges Méliès','Charlie Chaplin'],'In a café on 28 December 1895.'],
['What did Muybridge photograph in 1878?','A galloping horse',['A train','The Moon','A flying bird'],'He proved all four hooves leave the ground.']]},
{id:'film-2',title:'The language of the camera',see:'In Film, open Shot types and compare the close-up with the low angle.',steps:[
['Shots','A shot is one continuous piece of film between two cuts. Directors choose how big a person looks in each shot.'],
['Shot sizes','An extreme wide shot sets the scene; a wide shot shows the whole body; a medium shot is waist up; a close-up fills the frame with a face.'],
['Camera angles','A low angle looks up and makes someone look powerful. A high angle looks down and makes them look small. A tilted Dutch angle makes us uneasy.'],
['Editing','Editing joins shots together. Cutting between two faces in a conversation is called shot–reverse-shot. Eisenstein showed that clever editing (montage) creates emotion.'],
['Screen shapes','The aspect ratio is the picture’s width divided by its height. Old films were nearly square (1.33); widescreen “Scope” films are 2.39 times as wide as they are tall.']],
check:[
['Which shot fills the frame with a face?','A close-up',['A wide shot','A medium shot','An extreme wide shot'],'It shows feelings in detail.'],
['How does a low angle make a character look?','Powerful',['Small and weak','Far away','Confused'],'The camera looks up at them.'],
['What is a Dutch angle?','A tilted camera',['A shot from above','A very long shot','A shot with no cut'],'It makes the audience feel uneasy.'],
['Which aspect ratio is widest?','2.39:1',['1.33:1','1.78:1','1.85:1'],'CinemaScope, from 1953.']]},
{id:'film-3',title:'Films that changed cinema',see:'In Film, open Milestones and read one card from each era.',steps:[
['Silent films','Until the late 1920s films had no recorded sound. Music was played live, and words appeared on title cards. Charlie Chaplin and Buster Keaton were the great clowns.'],
['Sound','The Jazz Singer (1927) was the first feature film with spoken words, and within a few years almost every film had sound.'],
['Colour and animation','Technicolor brought rich colour in the 1930s; The Wizard of Oz switches to colour when Dorothy reaches Oz. Snow White (1937) was the first cel-animated feature in English.'],
['World cinema','After the Second World War, film-makers such as Akira Kurosawa in Japan, Satyajit Ray in India and the French New Wave found new ways to make films.'],
['Blockbusters and computers','Jaws (1975) began the summer blockbuster. Jurassic Park (1993) made computer-generated images look real, and Toy Story (1995) was the first fully computer-animated film.']],
check:[
['Which was the first feature film with spoken words?','The Jazz Singer',['Citizen Kane','Metropolis','The General'],'Released in 1927.'],
['Which film was the first fully computer-animated feature?','Toy Story',['Shrek','Tron','Jurassic Park'],'Made by Pixar in 1995.'],
['Who directed Rashomon?','Akira Kurosawa',['Satyajit Ray','Hayao Miyazaki','Bong Joon-ho'],'It brought Japanese cinema to the world.'],
['Which film began the summer blockbuster?','Jaws',['Star Wars','Psycho','Avatar'],'Steven Spielberg, 1975.']]},
{id:'film-4',title:'Boots coming down the steps',see:'In Film, open Milestones and tap Battleship Potemkin.',steps:[
['A crowd trapped on a long staircase','Soldiers march down the Odessa Steps while people flee. A baby carriage breaks loose and rolls through the panic. Eisenstein builds the scene from many short shots, so the fear arrives in pieces.'],
['A mutiny, retold for the revolution','Sergei Eisenstein made this silent film in 1925. It retells a mutiny on the battleship Potemkin in 1905, when sailors rose against their officers and the ship reached Odessa.'],
['Meaning made by the cut','Montage means joining shots so their clash creates an idea. Boots, faces and the rolling carriage hit harder together than any one image would alone. The viewer has to finish the blow.'],
['What happened, and what was staged','The mutiny happened, and troops did use force in Odessa. Historians widely treat the massacre on the steps, as the film stages it, as Eisenstein’s invention. How many died is still argued.'],
['A carriage that kept rolling','The runaway carriage has been copied in later films, including a staircase scene in The Untouchables. Once you know the shot, you start noticing it whenever a chase needs panic and no speech.']
],
check:[
['Who directed Battleship Potemkin?','Sergei Eisenstein',['Akira Kurosawa','Vittorio De Sica','Satyajit Ray'],'The silent film was released in 1925.'],
['What is the film’s most famous sequence?','The massacre on the Odessa Steps',['A chase through a Bengali paddy field','A stolen bicycle in Rome','A crime told four different ways'],'A baby carriage rolls down the steps in that scene.'],
['What is montage in this film?','Joining shots so their clash creates meaning',['Filming one event in a single unbroken take','Adding spoken dialogue to a silent film','Using only professional actors'],'Eisenstein built the steps scene from many short shots.'],
['What is still argued about the Odessa Steps scene?','Whether a massacre happened there as the film shows it',['Whether the film was made in 1925','Whether Eisenstein directed it','Whether the film is silent'],'The 1905 mutiny happened. The steps scene is widely treated as staged.']
]},
{id:'film-5',title:'A bicycle that meant a job',see:'In Film, open Milestones and tap Bicycle Thieves.',steps:[
['A poster, then an empty space','Antonio has a new job putting up posters in Rome, and he needs a bicycle. On his first day it is stolen. He and his son Bruno search the city streets to find it.'],
['Filmed where people actually live','Vittorio De Sica made the film in 1948, after the war. He took the camera onto real streets and kept a plain story: a father hunting the tool his work depends on.'],
['Faces that were not film stars','The leads were not trained actors. Lamberto Maggiorani, who plays Antonio, was a factory worker. Enzo Staiola, who plays Bruno, was found watching the shoot.'],
['A city that does not stop for them','They search markets and back streets while Rome carries on around them. Losing the bicycle is more than lost property. Without it, the job, and the family’s footing, slip away.'],
['A film that travelled further than Rome','Seeing Bicycle Thieves helped convince Satyajit Ray that ordinary lives could fill a film. He went on to make Pather Panchali. A stolen bicycle in Rome left a mark far from Italy.']
],
check:[
['Who directed Bicycle Thieves?','Vittorio De Sica',['Roberto Rossellini','Federico Fellini','Luchino Visconti'],'The film was released in 1948.'],
['Why does Antonio need the bicycle?','For a job putting up posters',['To race in the countryside','To deliver letters for the army','To sell at a market stall'],'Without it he cannot keep the work.'],
['What was unusual about the lead actors?','They were not trained film stars',['They were Hollywood stars','They never appeared on screen','They spoke only in English'],'Maggiorani was a factory worker.'],
['Which later director was influenced by Bicycle Thieves?','Satyajit Ray',['Bong Joon-ho','Akira Kurosawa','Sergei Eisenstein'],'Ray used its example when he made Pather Panchali.']
]},
{id:'film-6',title:'Four people, one crime',see:'In Film, open Milestones and tap Rashomon.',steps:[
['Rain under a ruined gate','Three people shelter from heavy rain under a ruined gate. They talk about a crime in the forest: a samurai is dead, and his wife has been attacked. Nobody yet agrees what happened.'],
['The same hours, told again','Akira Kurosawa’s 1950 film shows the crime more than once. A bandit, the wife, the dead man speaking through a medium, and a woodcutter each give an account. The versions clash.'],
['A story that will not settle','The film draws on two stories by Ryūnosuke Akutagawa. It never hands you one official version. Kurosawa said each teller shapes the facts to suit selfish needs.'],
['A prize that opened a door','In 1951 Rashomon won the Golden Lion at Venice, the festival’s top prize. Japanese films then began to receive serious attention from audiences who had rarely treated them as major cinema.'],
['A word people still use in court','The film’s name entered ordinary speech. Lawyers speak of a Rashomon effect when witnesses give accounts that cannot all be true. The next clashing news story may remind you of that gate.']
],
check:[
['Who directed Rashomon?','Akira Kurosawa',['Yasujirō Ozu','Kenji Mizoguchi','Hiroshi Teshigahara'],'The film was released in 1950.'],
['How does Rashomon tell the crime?','Through several accounts that do not agree',['Through one police report only','As a silent film with no story','From the bandit’s view alone'],'The bandit, the wife, the dead man and a woodcutter all speak.'],
['What did Rashomon win in 1951?','The Golden Lion at the Venice Film Festival',['The Palme d’Or at Cannes','The Oscar for best picture','A prize at the Berlin Film Festival'],'The success helped Japanese cinema reach a wider audience.'],
['What does a Rashomon effect mean?','Witnesses give accounts that cannot all be true',['Every witness tells the same story','The film has only one narrator','A crime that no one saw'],'The phrase comes from the film’s conflicting versions.']
]},
{id:'film-7',title:'Children running toward a train',see:'In Film, open Milestones and tap Pather Panchali.',steps:[
['A brother and sister in a paddy field','Apu and his sister Durga run through a paddy field to watch a train pass. The moment is brief. People still remember it as one of the film’s bright scenes.'],
['A first film, made on a small budget','Satyajit Ray made his first film in 1955, in Bengali. It adapts a 1929 novel about a poor family in rural Bengal. Much of the filming happened outdoors, away from a studio.'],
['Ordinary days, closely watched','The film stays with daily life: meals, quarrels, small joys and losses. Ray had been moved by Bicycle Thieves, and Jean Renoir encouraged him to go on. The camera stays close to the village.'],
['A prize abroad, and a cooler note at home','In 1956 the film won a prize at Cannes and was hailed abroad. Some people in India said it showed poverty mainly for Western eyes. Both reactions are part of its history.'],
['A whistle from beyond the village','Ravi Shankar wrote the music. The train the children run toward is a sound from beyond their village. Watch how long they wait, and how ordinary the fields remain while it approaches.']
],
check:[
['Who directed Pather Panchali?','Satyajit Ray',['Ritwik Ghatak','Mrinal Sen','Guru Dutt'],'It was his first feature film, released in 1955.'],
['Who is the boy at the centre of the film?','Apu',['Bruno','Ki-woo','Antonio'],'He grows up in a poor family in rural Bengal.'],
['What do Apu and Durga run to see?','A passing train',['A stolen bicycle','A battleship','A ruined city gate'],'They run through a paddy field.'],
['Who wrote the music for Pather Panchali?','Ravi Shankar',['Satyajit Ray','Jean Renoir','Vittorio De Sica'],'The score is part of what carried the film beyond India.']
]},
{id:'film-8',title:'Two houses, and a job that opens a door',see:'In Film, open Milestones and tap Parasite.',steps:[
['A family living half below the street','The Kim family live in a cramped semi-basement in Seoul. They struggle to pay their bills, and they fold pizza boxes for a delivery company. The street is right outside the window.'],
['A tutor who is not what he claims','Their son Ki-woo is offered work tutoring a rich family’s daughter. He is not a university student, but he takes the job. One by one, the Kims find ways into the Park house.'],
['A comedy that keeps turning darker','Bong Joon-ho made the film in 2019. It moves between comedy and menace. The cramped flat and the bright, spacious house show the gap between the families without a speech.'],
['Prizes that changed the usual map','Parasite won the Palme d’Or at Cannes, the first South Korean film to do so. At the 2020 Oscars it won best picture, the first film not in English to take that award.'],
['A title that fits more than one person','The title names a creature that lives off a host. Critics have said the label can fit more than one person. Afterward, a basement window at street level can feel like a clue.']
],
check:[
['Who directed Parasite?','Bong Joon-ho',['Park Chan-wook','Lee Chang-dong','Hirokazu Kore-eda'],'The film was released in 2019.'],
['Where do the Kim family live?','In a semi-basement flat in Seoul',['In the Park family’s mansion','On a farm in Bengal','In a palace in Kyoto'],'They take work that leads them into the richer house.'],
['What prize did Parasite win at Cannes?','The Palme d’Or',['The Golden Lion','The Prix du document humain','A prize for best actor only'],'It was the first South Korean film to win that award.'],
['What Oscar record did Parasite set in 2020?','It was the first film not in English to win best picture',['It was the first silent film to win best picture','It was the first animated film to win best picture','It was the first colour film to win best picture'],'Bong Joon-ho also won best director.']
]}],
more:[
['Who made A Trip to the Moon (1902)?','Georges Méliès',['The Lumière brothers','D. W. Griffith','Fritz Lang'],'A magician who invented film tricks.'],
['Which film is famous for its shower scene?','Psycho',['Vertigo','Jaws','Metropolis'],'Alfred Hitchcock, 1960.'],
['Which was the first film not in English to win the Oscar for best picture?','Parasite',['Rashomon','Spirited Away','Amélie'],'Bong Joon-ho, 2019.'],
['What frame rate did The Hobbit use?','48 frames a second',['24 frames a second','12 frames a second','120 frames a second'],'“High frame rate”.'],
['Who directed Citizen Kane?','Orson Welles',['Alfred Hitchcock','John Ford','Billy Wilder'],'He was only 25.'],
['What is the shape of today’s TV screens?','16:9',['4:3','2.39:1','1:1'],'About 1.78 times as wide as tall.'],
['Which film introduced Mickey Mouse with synchronised sound?','Steamboat Willie',['Fantasia','Snow White','Pinocchio'],'1928.'],
['Which German film shows a robot in a vast future city?','Metropolis',['Nosferatu','The Cabinet of Dr. Caligari','M'],'Fritz Lang, 1927.'],
['What does a bird’s-eye view look like?','Straight down from above',['From ground level','Through a character’s eyes','Tilted to one side'],'Like a bird flying overhead.'],
['Which film made 3D popular again in 2009?','Avatar',['Gravity','Inception','Up'],'James Cameron.'],
['Who directed Pather Panchali?','Satyajit Ray',['Akira Kurosawa','Raj Kapoor','Mira Nair'],'India, 1955.'],
['What is montage?','Editing short shots together to create meaning',['A very long shot','A painted background','A kind of camera'],'Eisenstein’s Battleship Potemkin.']]}

];

// Quiz-only questions built from the thinkers data that LULL already holds, so the full quizzes for
// Philosophy, Economics and Politics reach far beyond the lessons. Each entry: subject, data, noun.
globalThis.lullCourseThinkers = [
  ['philosophy', () => globalThis.lullPhilosophyThinkers, 'philosopher'],
  ['economics', () => globalThis.lullEconomicsThinkers, 'economist'],
  ['politics', () => globalThis.lullPoliticsThinkers, 'thinker']
];
