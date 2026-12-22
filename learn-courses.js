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
['A muscle you can feel','Bend your elbow and rest a hand on the front of your upper arm. You can feel the biceps brachii grow firm as it shortens. That tightening is how a skeletal muscle starts a movement, by pulling, never by pushing a bone.'],
['Three kinds of muscle','Skeletal muscle moves bones and is mostly under your control. Cardiac muscle is found only in the heart and keeps beating without you thinking about it. Smooth muscle lines organs such as the stomach and squeezes food along the digestive tract.'],
['Tendons carry the pull','A tendon is a strong cord of connective tissue that joins a muscle to a bone. When the muscle fibres shorten, the tendon passes that pull on to the bone. The joint then changes angle, so a limb can bend or straighten.'],
['Muscles work in pairs','The biceps bends the elbow. The triceps brachii, on the back of the upper arm, straightens it again. Muscles with opposite actions are antagonists. They also help hold a limb still, which is how you keep an arm raised without wobbling.'],
['Why movement needs them','Without skeletal muscles you could not walk, lift a cup, or keep your balance. They also make heat when they contract, which is why hard work warms you and shivering can warm you in the cold. Movement and posture both depend on them.']
],
check:[
['What kind of muscle is the biceps brachii?','Skeletal muscle',['Cardiac muscle','Smooth muscle','Bone tissue'],'The biceps moves a bone at the elbow, so it is skeletal muscle.'],
['How does a skeletal muscle move a bone?','It pulls through a tendon',['It pushes the bone along','It lengthens the bone','It melts the joint'],'A tendon joins muscle to bone, and the shortening muscle pulls.'],
['Which muscle straightens the elbow after the biceps has bent it?','The triceps brachii',['The biceps brachii again','The stomach wall','The heart'],'The triceps is the antagonist of the biceps at the elbow.'],
['Where is cardiac muscle found?','Only in the heart',['In every bone','In the skin','Only in the stomach'],'Cardiac muscle keeps the heart beating without conscious control.']
]},
{id:'anatomy-5',title:'The brain and nerves',see:'In Anatomy, choose Organs and pick the Brain. The spinal cord is in the same organ list.',steps:[
['The wrinkled organ in the skull','Look at a picture of a brain and you see a soft, folded surface under the skull. That outer grey sheet is the cerebrum. Its folds let a large amount of thinking tissue fit inside the limited space of the head.'],
['Main parts of the brain','The cerebrum is the large folded part used in memory, emotion and conscious thought. The cerebellum at the back helps coordinate movement. The brain stem joins the brain to the spinal cord and helps control breathing and heart rate.'],
['The spinal cord','The brain and spinal cord together are the central nervous system. The spinal cord runs down inside the backbone. It carries signals up to the brain and down to the body, and it helps coordinate quick reflexes such as pulling a hand from something hot.'],
['Neurons carry the signals','A neuron is a nerve cell. Branching parts called dendrites receive signals. One long fibre, the axon, carries the signal onward. Many axons are wrapped in myelin, a fatty covering that helps the signal travel quickly along the nerve.'],
['Why the network matters','Nerves branch from the brain and spinal cord to the rest of the body. They let you feel, think and move, and they help keep breathing going. The skull and backbone protect this network because damage can change movement, sensation or thought.']
],
check:[
['Which part of the brain is the large wrinkled outer region?','The cerebrum',['The spinal cord','A tendon','The stomach'],'The cerebrum is the folded outer part linked with memory, emotion and conscious thought.'],
['What do the brain and spinal cord together form?','The central nervous system',['The digestive tract','The skeleton','The skin'],'Nerves that branch out from them form the peripheral nervous system.'],
['What is a neuron?','A nerve cell that carries signals',['A type of bone','A blood vessel','A skin pigment'],'Dendrites receive signals and the axon carries them onward.'],
['What does the cerebellum mainly help with?','Coordinating movement',['Digesting food','Making bile','Pumping blood'],'It compares movement commands with feedback from the body.']
]},
{id:'anatomy-6',title:'The senses',see:'In Anatomy, choose Organs, pick the Left eye, then open the eye cutaway in the realistic view.',steps:[
['Light entering the eye','Hold a hand near a lamp and notice how the eye takes in light. Light passes through the clear cornea and the pupil, the dark opening in the coloured iris. The lens then focuses that light onto the retina at the back of the eye.'],
['From light to a picture','The retina is a thin layer of nerve tissue. Its light-sensing cells send signals along the optic nerve to the brain. The brain, not the eye alone, builds the picture you see. Without that pathway, light would stop at the eye.'],
['Hearing and balance','Sound waves make the eardrum vibrate. Three tiny bones in the middle ear pass the vibration on. In the inner ear, a spiral called the cochlea turns it into nerve signals. Nearby structures also sense head movement, which helps you keep your balance.'],
['Taste, smell and touch','Taste buds on the tongue sense chemicals in food. Smell receptors high in the nose sense chemicals in the air. Touch, warmth and pain receptors in the skin report what is happening at the body surface. Together these senses keep the brain informed.'],
['Why senses matter','Senses are how the nervous system samples the world. Sight, hearing, balance, taste, smell and touch help you find food, notice danger and move safely. When a sense is reduced, everyday tasks such as crossing a road or reading a label become harder.']
],
check:[
['Where is light focused in the eye?','On the retina',['On the tongue','In the cochlea','On the skin'],'The lens focuses light onto the retina, which sends signals to the brain.'],
['Which spiral structure in the inner ear helps with hearing?','The cochlea',['The iris','The cornea','A taste bud'],'The cochlea turns vibrations into nerve signals the brain can use.'],
['What is the dark opening in the coloured iris called?','The pupil',['The retina','The cochlea','The spinal cord'],'Light enters the eye through the pupil after passing the cornea.'],
['Where are taste buds found?','On the tongue',['In the cochlea','On the retina','Inside bones'],'Taste buds sit in small bumps on the tongue and sense chemicals in food.']
]},
{id:'anatomy-7',title:'Skin',see:'In Anatomy, choose Organs and pick Skin. In the realistic view, Parts shows the epidermis and dermis.',steps:[
['The covering you can see','Look at the back of your hand. The surface you see is skin, the body’s outer covering and a true organ. It keeps water in, keeps many microbes out, and is the first barrier between you and the air, sun and everyday knocks.'],
['Two main layers','The epidermis is the thin outer layer. It has no blood vessels of its own. Under it, the dermis holds blood vessels, nerves, hair follicles and sweat glands. Beneath the dermis, a fatty layer called the hypodermis cushions and insulates the body.'],
['Colour and sunlight','Melanin is a pigment made by cells in the epidermis. It gives skin and hair their colour and helps protect deeper cells from ultraviolet light, the damaging part of sunlight. Skin with more melanin is darker and blocks more of that light.'],
['Cooling, feeling and vitamin D','When you are hot, sweat glands wet the skin and the evaporating water cools you. Nerve endings in the skin sense touch, warmth and pain. In sunlight the skin also helps make vitamin D, which the body needs to absorb calcium for bones.'],
['Why skin matters','Skin is easy to overlook because it is always there. It is a barrier, a sense organ and a helper in temperature control. A deep cut or bad burn breaks that barrier, which is why wound care matters for the organs beneath.']
],
check:[
['What is the thin outer layer of the skin called?','The epidermis',['The dermis','The hypodermis','The spinal cord'],'The epidermis is the outer layer; the dermis lies underneath it.'],
['What does melanin do?','It colours skin and helps protect it from ultraviolet light',['It pumps blood','It digests food','It makes bone marrow'],'Melanin is the pigment that gives skin and hair their colour.'],
['How does sweat help on a hot day?','Evaporating sweat cools the skin',['Sweat freezes the blood','Sweat blocks all sunlight','Sweat turns skin into bone'],'When sweat evaporates, it carries heat away from the body.'],
['Which vitamin does skin help make in sunlight?','Vitamin D',['Vitamin C only','Vitamin A only','No vitamins at all'],'Skin uses ultraviolet light to start making vitamin D, needed for calcium absorption.']
]},
{id:'anatomy-8',title:'How the body fights infection',see:'In Anatomy, choose Organs and pick the Spleen. The thymus is in the same organ list.',steps:[
['A cut that starts to heal','Picture a small graze on a knee. Skin is broken, so microbes can enter. The first defence is the barrier itself: intact skin, plus sweat and other secretions that make the surface a harder place for microbes to settle and grow.'],
['A fast, general response','Innate immunity is the body’s quick, general defence. White blood cells called phagocytes can engulf invading microbes. Inflammation, with redness and swelling, brings more blood and immune cells to the injured spot while the body starts to contain the threat.'],
['A slower, targeted response','Adaptive immunity is slower and more specific. Lymphocytes are white blood cells of this system. B cells can become plasma cells that release antibodies, proteins that bind a particular microbe. T cells attack infected cells and help organise the response.'],
['Where immune cells gather','Bone marrow makes blood cells, including lymphocytes. T cells mature in the thymus, an organ in the chest. Lymph nodes filter lymph, the fluid drained from tissues. The spleen filters blood and hosts immune responses against microbes carried in the blood.'],
['Why this defence matters','Memory is the lasting benefit. After a first infection, or after a vaccine that trains the same system, a later meeting with that microbe is often faster and milder. Without these defences, ordinary infections could spread and become life-threatening.']
],
check:[
['What is the body’s first barrier against microbes?','Intact skin',['The lens of the eye','Tooth enamel only','The cochlea'],'Unbroken skin keeps many microbes out; a cut opens a way in.'],
['What is innate immunity?','A quick, general defence against invaders',['A slow response that targets one microbe only','A kind of bone','A digestive enzyme'],'Innate responses start quickly, while adaptive immunity takes longer to build.'],
['Which cells release antibodies?','Plasma cells that come from B cells',['Red blood cells','Skin pigment cells','Bone cells'],'Antibodies are proteins that bind a particular microbe.'],
['What does a vaccine do?','It trains immune memory without causing the full disease',['It replaces the spleen','It removes all white blood cells','It thickens the skull'],'A later meeting with the same microbe can then be faster and milder.']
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
['What happens to the kelp if sea otters disappear?','Urchins multiply and eat the kelp',['The kelp grows faster','Nothing changes','The kelp moves to deeper water'],'Otters keep urchin numbers down, which protects the kelp.'],
['What do decomposers do?','Break down dead things and recycle nutrients',['Make food from sunlight','Hunt herbivores','Carry pollen'],'Without them, nutrients would stay locked in dead material.']]},
{id:'biology-4',title:'Evolution',see:'In Biology, open DNA and genes and step along the helix. A change in that code is a mutation.',steps:[
['Bones in a museum drawer','Picture a tray of fossil bones in a museum. Fossils are remains or traces of living things from the past, often locked in rock. They show that the plants and animals of earlier times were not the same as those alive today.'],
['Change across generations','Evolution is change in the inherited traits of a population over generations. A population is a group of the same kind of living thing in one place. Charles Darwin and Alfred Russel Wallace explained one main way that change happens: natural selection.'],
['Natural selection','Offspring vary, and some of those differences are inherited. More young are born than can survive, so there is competition for food and space. Individuals with helpful inherited traits are more likely to survive and reproduce, so those traits become commoner.'],
['Where new variation comes from','A mutation is a change in DNA, the genetic material. Mutation is the ultimate source of new inherited variation. An adaptation is a heritable trait that helps survival and reproduction in the present environment, such as thick fur in a cold place.'],
['Clues and why it matters','Homologous structures are body parts with the same basic layout inherited from a common ancestor, such as the similar bones in a human arm and a whale flipper. Evolution explains both the diversity of life and why living things fit their surroundings.']
],
check:[
['What is evolution?','Change in the inherited traits of a population over generations',['A single animal changing its bones in one lifetime','The growth of one plant from seed to flower','A rock turning into a fossil overnight'],'Evolution is about inherited change in populations, not a sudden change in one body.'],
['What is natural selection?','Helpful inherited traits becoming commoner because those individuals leave more offspring',['Every individual in a population becoming identical at birth','Fossils choosing which rocks to sit in','Animals deciding which traits to grow'],'Inherited differences that aid survival and reproduction become more common over generations.'],
['What is a mutation?','A change in DNA',['A kind of fossil','A plant root','A food web'],'Mutation is the ultimate source of new genetic variation.'],
['What do fossils show?','Living things of the past were not the same as those of today',['That evolution never happens','That rocks are alive','That all species appeared at once and never changed'],'The fossil record shows change in form over long stretches of time.']
]},
{id:'biology-5',title:'Plants',see:'In Biology, open Cells, choose Plant cell, and tap Chloroplasts.',steps:[
['A leaf held to the light','Hold a green leaf up to the light. Most of a plant’s food is made in leaves. Vascular plants have a shoot system of stems, leaves, flowers and fruits, and a root system that anchors the plant and takes in water and minerals.'],
['Photosynthesis','Photosynthesis uses sunlight, carbon dioxide and water to make sugars. Oxygen is released as a by-product. The process happens in chloroplasts, the green organelles in plant cells. Chlorophyll is the pigment that first captures the light.'],
['Pores and pipes','Stomata are tiny pores, often on the underside of a leaf, that let gases move in and out. Xylem is the tissue that carries water and minerals up from the roots. Phloem carries sugars from the leaves to the rest of the plant.'],
['Plant cells look different','Plant cells have a stiff cell wall, chloroplasts and a large central vacuole, which animal cells lack. The vacuole’s pressure helps keep the plant firm. When that pressure drops, leaves and stems wilt.'],
['Why plants matter','Photosynthesis stores the energy that almost every food chain depends on, and it supplies oxygen that many living things need. Plants also hold soil, give shelter, and provide food, fibre and building material for people.']
],
check:[
['What does photosynthesis need?','Sunlight, carbon dioxide and water',['Only soil and darkness','Only oxygen and salt','Only meat and fat'],'Those three inputs are used to make sugars, and oxygen is released.'],
['Where does photosynthesis mainly happen in a plant cell?','In the chloroplasts',['In the vacuole only','In the cell wall only','In animal mitochondria only'],'Chloroplasts hold chlorophyll, the pigment that captures light.'],
['What does xylem carry?','Water and minerals from the roots',['Sugars only, from leaves to roots','Air into the stomata','Seeds out of the fruit'],'Phloem carries sugars; xylem carries water and minerals.'],
['Which parts belong to the shoot system?','Stems, leaves, flowers and fruits',['Only the underground roots','Only the soil around the plant','Only the water in the xylem'],'The root system anchors the plant and absorbs water and minerals.']
]},
{id:'biology-6',title:'Bacteria and viruses',see:'In Biology, open Cells, choose Animal cell, and tap Lysosomes, which can break down invading bacteria.',steps:[
['Too small to see','A drop of pond water looks clear, yet it can hold huge numbers of microbes. Bacteria are living cells so small that you need a microscope to see them. They live in soil, water, air, and on and inside plants and animals.'],
['A cell without a nucleus','Bacteria are prokaryotes: their DNA is not kept inside a true nucleus. Most have a cell wall that contains peptidoglycan, a mesh-like material. Most bacteria are harmless or helpful. A pathogen is a microbe that causes disease.'],
['Viruses are not cells','A virus is not made of cells. It is genetic material, DNA or RNA, wrapped in a protein coat called a capsid. A virus must enter a host cell and use that cell’s machinery to make more virus particles.'],
['Medicines are not the same','Antibiotics are drugs that kill bacteria or stop them growing. They do not treat viruses, because a virus is not a bacterial cell. Some viral illnesses have antiviral drugs, and vaccines can train the immune system before infection.'],
['Why the difference matters','Knowing bacteria from viruses changes what you do. Many bacteria recycle nutrients or live harmlessly on the body. A few cause disease. Using antibiotics against a virus will not clear the infection and can help resistant bacteria survive and spread.']
],
check:[
['What is a prokaryote?','A cell whose DNA is not kept in a true nucleus',['A virus with a protein coat','A plant with chloroplasts','An animal with a backbone'],'Bacteria are prokaryotes; their genetic material is not housed in a nucleus.'],
['What is a virus made of?','Genetic material inside a protein coat',['A full cell with a nucleus','Only water and salt','A plant cell wall'],'Viruses are acellular: they are not made of cells.'],
['Do antibiotics treat viruses?','No, antibiotics target bacteria, not viruses',['Yes, they kill every microbe','Yes, but only at night','Only if the virus has a nucleus'],'A virus is not a bacterial cell, so antibacterial drugs do not clear a viral infection.'],
['What is a pathogen?','A microbe that causes disease',['Any helpful gut bacterium','A chloroplast','A fossil'],'Most bacteria are harmless or helpful; pathogens are the ones that cause disease.']
]},
{id:'biology-7',title:'How living things are classified',see:'In Biology, open the Food web and compare Giant kelp with the Sea otter. They belong to very different groups.',steps:[
['A dog and a wolf','Picture a pet dog beside a wolf. Both have a two-word scientific name built the same way. Classification is the sorting of living things into groups, so people everywhere can use the same names and see which organisms are related.'],
['A ladder of groups','Taxonomy is the science of classification. Groups run from broad to narrow: domain, kingdom, phylum, class, order, family, genus and species. Species is the most specific ordinary rank. Each step down gathers organisms that are more alike.'],
['Two-word names','Binomial nomenclature is the two-word naming system. The first word is the genus and starts with a capital. The second word names the species and is not capitalised. Humans are Homo sapiens. The dog’s scientific name is Canis lupus.'],
['Three domains of life','All life is placed in three domains. Bacteria and Archaea are prokaryotes, cells without a nucleus. Eukarya includes organisms whose cells have a nucleus, such as plants, animals and fungi. Viruses are left out of this tree because they are not cells.'],
['Why classification matters','Shared names stop confusion when the same animal has many local names. Grouping also shows evolutionary relationships, which helps scientists study disease, crops and conservation. As new evidence appears, some classifications are revised.']
],
check:[
['What is taxonomy?','The science of classifying living things',['The study of rocks only','A kind of photosynthesis','A virus coat'],'Taxonomy builds shared systems for naming and grouping organisms.'],
['What is binomial nomenclature?','A two-word scientific name, genus then species',['A list of local nicknames','A food web','A fossil layer'],'The genus is capitalised and the species word is not.'],
['Which domain includes plants and animals?','Eukarya',['Bacteria','Archaea','Viruses, which are cells'],'Eukarya contains organisms whose cells have a nucleus.'],
['Why are viruses left out of the three domains?','They are not made of cells',['They are too large to name','They are a kind of plant','They live only in fossils'],'The domains classify cellular life.']
]},
{id:'biology-8',title:'Ecosystems under pressure',see:'In Biology, open the Food web and try removing the sea otters.',steps:[
['A kelp forest thinning out','Picture an underwater kelp forest, with tall brown fronds and fish in the shade. An ecosystem is the living things in a place plus the non-living surroundings they depend on. When one part is damaged, the rest of the web can change.'],
['Losing a home','Habitat loss is the greatest threat to biodiversity, the variety of living things. Clearing forest, damming a river or draining a wetland can remove the only place a species can live. If the whole habitat goes, the species can disappear.'],
['Taking too much','Overharvesting means taking plants or animals faster than they can replace themselves. Fishing, hunting or logging at that pace can crash a population. The loss then spreads, because other species in the food web depended on the missing one.'],
['Newcomers and a changing climate','An exotic species is brought, on purpose or by accident, into a place where it did not evolve. Some become invasive and harm native species by competing, hunting or spreading disease. Climate change is predicted to become a major cause of extinctions.'],
['Why pressure on ecosystems matters','Biodiversity supports food, clean water, medicines and stable ecosystems. Habitat loss, overharvesting, invasive species and climate change are driven largely by human demand for resources. Protecting habitats keeps those life-support systems working.']
],
check:[
['What is the greatest threat to biodiversity?','Habitat loss',['A surplus of untouched wilderness','The naming of new species','Photosynthesis in leaves'],'If a species loses its habitat, it can become extinct.'],
['What is overharvesting?','Taking organisms faster than they can replace themselves',['Planting a habitat back','Protecting a wetland','Classifying a species'],'Populations can crash when removal outpaces recovery.'],
['What is an invasive species?','An introduced species that spreads and harms the new ecosystem',['Any native plant','A fossil','A chloroplast'],'Exotic species can compete with, prey on, or bring disease to native species.'],
['What is biodiversity?','The variety of living things',['Only the number of rocks in a river','The temperature of the air','A single food chain with one species'],'Biodiversity includes the variety of species and the ecosystems they form.']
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
['In a covalent bond, atoms…','Share electrons',['Give away protons','Melt together','Swap nuclei'],'Sharing electrons holds the atoms together.'],
['What holds table salt together?','Ionic bonds',['Covalent bonds','Magnetism','Glue-like proteins'],'Sodium gives an electron to chlorine, and the two ions attract.'],
['In a chemical reaction, the total mass…','Stays the same',['Always goes up','Always goes down','Disappears'],'Atoms are rearranged, not created or destroyed.'],
['How do we know what stars are made of?','From the coloured lines in their light',['By visiting them','From their size','From their age'],'Each element leaves its own pattern of lines in starlight.']]},
{id:'chemistry-4',title:'Solids, liquids and gases',see:'In Chemistry, open the Periodic table, pick Iron, open Matter, and move Temperature.',steps:[
['Ice, water and steam','Picture an ice cube in a glass, and steam above a hot kettle. Ice, liquid water and steam are three states of matter. A state is the form a substance takes, such as solid, liquid or gas, under the conditions around it.'],
['How the particles sit','In a solid, particles sit close and vibrate in place, so the solid keeps its shape. In a liquid, particles stay close but slide past one another, so the liquid takes its container\'s shape. In a gas, particles are far apart and move freely.'],
['Melting, boiling and back','Heating gives particles more energy, so they can overcome the attractions that hold them. At the melting point a solid becomes a liquid. At the boiling point a liquid becomes a gas. Cooling can reverse those changes: a gas condenses, and a liquid freezes.'],
['Shape and volume','A solid keeps a definite shape and volume. A liquid keeps its volume but takes the shape of its container. A gas spreads to fill both the shape and the volume of its container. Those traits follow from how tightly the particles are held.'],
['Why states of matter matter','Changes of state happen in weather, cooking and engines. Melting ice and boiling water are the same substance changing form. Knowing the state tells you how a material fills a space, and what heating or cooling can do to it.']
],
check:[
['What is a state of matter?','The form a substance takes, such as solid, liquid or gas',['The colour of a metal','The name of an element','A type of chemical bond'],'A state describes whether matter is solid, liquid or gas under the conditions around it.'],
['How do particles behave in a solid?','They sit close and vibrate in place',['They fly freely far apart','They leave the solid as steam at once','They have no fixed arrangement and flow'],'Solid particles are packed and mostly stay in place, so the solid keeps its shape.'],
['What happens at the boiling point?','A liquid becomes a gas',['A gas becomes a solid','A solid becomes a liquid only','The particles stop moving'],'Boiling is the change from liquid to gas.'],
['How does a gas fill its container?','It spreads to fill both the shape and the volume',['It keeps a fixed shape like a solid','It keeps a fixed volume but no shape','It turns into a liquid at once'],'Gas particles are far apart and move freely, so the gas takes the container.']
]},
{id:'chemistry-5',title:'Acids and bases',see:'In Chemistry, open the Bonding panel and turn Hydrogen chloride.',steps:[
['A lemon and baking soda','Picture a cut lemon beside a spoon of baking soda. Lemon juice is an acid. Baking soda is a base. An acid can donate a hydrogen ion, a hydrogen atom that has lost its electron. A base can accept that hydrogen ion.'],
['Sour taste and colour changes','Many acids taste sour. Lemon juice and vinegar are everyday acids. Acids and bases can also change the colour of certain dyes. A dye that changes colour this way is an indicator, a substance used to show whether a solution is acidic or basic.'],
['The pH scale','The pH scale shows how acidic or basic a watery solution is. Pure water is neutral, with a pH of 7. Below that value a solution is acidic. Above it, the solution is basic. Those cut-offs are the usual ones at room temperature.'],
['When an acid meets a base','An acid and a base can cancel each other\'s effects. That reaction is neutralisation, and it often makes a salt and water. Antacids are bases used this way: they neutralise excess acid in the stomach, which is why they can ease that burning feeling.'],
['Why acids and bases matter','Acids and bases turn up in food, cleaning and the body. Lemon juice, vinegar and stomach acid are acids. Baking soda is a base. Knowing which is which helps you read a label and see why one substance can cancel the effect of another.']
],
check:[
['What can an acid donate?','A hydrogen ion',['A whole metal atom','A neutron only','A molecule of oxygen'],'An acid can donate a hydrogen ion, which is a hydrogen atom that has lost its electron.'],
['What does a pH of 7 mean for pure water?','The water is neutral',['The water is strongly acidic','The water is strongly basic','The water has frozen'],'Pure water is neutral, with a pH of 7.'],
['What is neutralisation?','A reaction in which an acid and a base cancel each other\'s effects',['A metal melting into a liquid','A dye changing colour only','Sugar dissolving in coffee'],'Neutralisation often makes a salt and water.'],
['What is an indicator?','A substance whose colour shows whether a solution is acidic or basic',['A metal that conducts electricity','A gas that fills a container','A type of rust'],'Indicators are dyes that change colour with acids and bases.']
]},
{id:'chemistry-6',title:'Metals',see:'In Chemistry, open the Periodic table and pick Iron or Copper.',steps:[
['A coin and a nail','Picture a shiny copper coin or an iron nail. Metals are elements that are usually shiny and that conduct heat and electricity well. Copper and iron are familiar metals. Most metals are solid at room temperature, though mercury is a liquid.'],
['Bend, hammer and draw','Many metals are malleable, which means they can be hammered or pressed into a new shape without shattering. Many are also ductile, which means they can be drawn out into wires. Those traits make metals useful for pots, sheets and cables.'],
['Why metals conduct','In a metal, some outer electrons can move through the solid. Scientists describe this as a sea of electrons, a shared pool of electrons that are not tied to one atom. Moving electrons carry electric current and help carry heat.'],
['When iron rusts','Iron rusts when it is exposed to oxygen and water. Rust is a new substance, so rusting is a chemical change. Rust flakes away and leaves fresh iron open to the air. A coat of paint can keep oxygen and water from reaching the metal.'],
['Alloys, and why metals matter','An alloy is a solid mixture of a metal with other elements. Brass is copper mixed with zinc. Steel is mostly iron, with a little carbon. Metals and alloys build tools and wires, so protecting them from rust helps those objects last.']
],
check:[
['What does malleable mean?','Able to be hammered into a new shape without shattering',['Able to dissolve in vinegar only','Unable to conduct heat','Always liquid at room temperature'],'Malleable metals can be pressed into shape, which is why they suit pots and sheets.'],
['Why can metals conduct electricity?','Some outer electrons can move through the solid',['Metals contain no electrons','Only rust carries the current','The metal must first become a gas'],'Moving electrons carry electric current through the metal.'],
['What does iron need in order to rust?','Oxygen and water',['Only dry air with no oxygen','Only pure nitrogen','Only sunlight with no air'],'Rust forms when iron is exposed to oxygen and water.'],
['What is an alloy?','A solid mixture of a metal with other elements',['A pure gas','A kind of acid','A plant pigment'],'Brass and steel are alloys.']
]},
{id:'chemistry-7',title:'Carbon',see:'In Chemistry, open the Periodic table and pick Carbon. In Bonding, Methane shows carbon joined to hydrogen.',steps:[
['A pencil mark','Picture the grey mark a pencil leaves on paper. That mark comes from graphite, a soft form of carbon. Carbon is a non-metal. Pure carbon also occurs as diamond, which is hard and clear when pure. Different forms of one element are allotropes.'],
['Carbon can form many bonds','A carbon atom can form four strong bonds with other atoms. Those bonds let carbon build chains and rings. In methane, carbon is joined to hydrogen so that it has a full set of bonds. That habit helps carbon make many compounds.'],
['Diamond and graphite','In diamond, each carbon atom is joined to neighbouring carbon atoms in a tight network, which makes diamond very hard. In graphite, carbon atoms form layers that can slide over one another, so graphite is soft. Graphite also conducts electricity.'],
['Carbon in living things','Living things on Earth are built mostly from carbon compounds. Carbon\'s ability to bond in many patterns makes the variety of molecules inside cells possible. Hydrocarbons are compounds made only of carbon and hydrogen, and many of them are used as fuels.'],
['Why carbon matters','Carbon shows up as pencil graphite, hard diamond, fuels and the molecules of life. Knowing how carbon bonds explains why one element can be soft enough to mark paper and hard enough to be a gem, and why living chemistry depends on it.']
],
check:[
['What is graphite?','A soft form of carbon',['A liquid metal','A type of acid','A noble gas'],'Graphite is the soft form of carbon used in pencils.'],
['How many strong bonds can a carbon atom form?','Four',['One','Two','Eight'],'Carbon can form four strong bonds, which lets it build chains and rings.'],
['Why is diamond very hard?','Its carbon atoms are joined in a tight network',['Its layers slide over one another','It is a liquid at room temperature','It contains no carbon'],'The network of strong bonds holds diamond rigidly.'],
['What are hydrocarbons?','Compounds made only of carbon and hydrogen',['Metals mixed with zinc','Acids with a pH of 7','Gases that never burn'],'Many hydrocarbons are used as fuels.']
]},
{id:'chemistry-8',title:'Chemistry in the kitchen',see:'In Chemistry, open the Bonding panel and turn Carbon dioxide, then Water.',steps:[
['A pot and a rising dough','Picture a pot of water coming to the boil, and a lump of bread dough rising on the bench. A kitchen is full of changes in matter. A physical change alters form but not the substance. A chemical change makes one or more new substances.'],
['Dissolving and melting','Stirring sugar into warm coffee is a physical change. The sugar is still sugar, only spread through the drink. Melting ice is also physical: the water can freeze again, because the substance itself has not become something new.'],
['Cooking makes new substances','Cooking food causes chemical changes. Browning meat, for example, makes new substances, so the cooked food is not the same material you started with. Burning a match is another chemical change: the match and oxygen become new substances.'],
['Bubbles that lift the dough','Baking soda is a base. When it meets an acid such as lemon juice in a batter, carbon dioxide gas forms and the batter rises. Yeast can also lift bread dough: it feeds on carbohydrates and releases carbon dioxide bubbles.'],
['Why kitchen chemistry matters','Noticing which kitchen changes are physical and which are chemical helps you cook with more confidence. Boiling, dissolving, rising dough and cooking meat are chemistry you can see. The same ideas explain reactions far beyond the kitchen.']
],
check:[
['What is a physical change?','A change of form that does not make a new substance',['A change that always makes rust','A change that always burns the food','A change that destroys every atom'],'Melting ice and dissolving sugar change form, not the substance.'],
['Is stirring sugar into coffee a chemical change?','No, it is a physical change',['Yes, the sugar becomes a new element','Yes, the coffee becomes a metal','Yes, because the sugar disappears for ever'],'The sugar is still sugar, only spread through the drink.'],
['What gas forms when baking soda meets an acid in a batter?','Carbon dioxide',['Oxygen only','Helium','Chlorine'],'The carbon dioxide bubbles make the batter rise.'],
['What does yeast release that lifts bread dough?','Carbon dioxide',['Iron filings','Pure nitrogen ice','Table salt crystals'],'Yeast feeds on carbohydrates and releases carbon dioxide bubbles.']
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
['Why does a rocket move forwards?','It pushes gas backwards and the gas pushes it forwards',['Air in front pulls it','Gravity pushes it up','Its fuel is lighter than air'],'This is Newton\'s third law, and it works in empty space too.'],
['What keeps the Moon in orbit?','Earth\'s gravity together with the Moon\'s sideways speed',['Magnetism','Air pressure','Nothing at all'],'Without the sideways speed it would fall straight in; without gravity it would fly off.']]},
{id:'physics-2',title:'Waves, sound and light',see:'In Physics, open the Wave tank and drag the two sources apart.',steps:[
['Waves carry energy','A wave carries energy from place to place without carrying the material along with it. A ripple crosses a pond, but the water mostly bobs up and down.'],
['Wavelength and frequency','Wavelength is the distance from one crest to the next. Frequency is how many waves pass each second, measured in hertz (Hz).'],
['Sound','Sound is a vibration that travels through air, water or solids, at about 343 metres per second in air. It cannot cross empty space. A higher frequency sounds like a higher pitch.'],
['Light','Light is an electromagnetic wave. It can cross empty space at about 300,000 km per second. Visible light is a small part of a spectrum that also includes radio waves, microwaves, infrared, ultraviolet, X-rays and gamma rays.'],
['Interference','When two waves meet, crest on crest makes a bigger wave and crest on trough cancels out. Noise-cancelling headphones use this.']],
check:[
['Frequency is measured in…','Hertz',['Metres','Newtons','Joules'],'One hertz means one wave each second.'],
['Can sound travel through empty space?','No, it needs something to travel through',['Yes, faster than in air','Yes, but more slowly','Only at night'],'Space is silent because there is nothing to vibrate.'],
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
['Heat a sealed gas. What happens to its pressure?','It rises',['It falls','It stays the same','It becomes zero'],'Faster particles hit the walls harder and more often.'],
['What pushes a current around a circuit?','Voltage',['Resistance','Plastic insulation','Friction'],'Voltage is the push; resistance holds the current back.'],
['Moving a magnet near a coil of wire…','Makes an electric current',['Cools the wire','Turns the wire into a magnet forever','Does nothing'],'This is electromagnetic induction.']]},
{id:'physics-4',title:'Gravity',see:'In Physics, open the Orbital lab and launch a moon. Gravity keeps the moon on its path.',steps:[
['A ball that falls','Picture a ball slipping from your hand and dropping to the floor. Gravity is the pull between masses. Earth pulls the ball down, and the ball pulls Earth, though Earth is so massive that its answering motion is far too small to notice.'],
['Heavy and light fall together','If air resistance is negligible, heavy and light objects fall with the same acceleration. Near Earth\'s surface that acceleration is about 9.8 metres per second squared. Air can slow a light object, which is why a feather may drift down more slowly.'],
['Mass and weight','Mass is the amount of matter in an object. Weight is the gravitational force on that mass. On Earth, weight equals mass times the acceleration due to gravity. The same object weighs less on the Moon, where gravity is weaker.'],
['Stronger close up','Gravity grows weaker as two masses move farther apart. The pull also grows stronger when either mass is larger. That is why Earth holds us down, and why the same attraction can keep the Moon moving around Earth.'],
['Why gravity matters','Gravity keeps feet on the ground, holds the air around Earth, and keeps the Moon and planets in their paths. Without it, dropped objects would not fall and worlds would not stay bound to their stars.']
],
check:[
['What is gravity?','The pull between masses',['A push that only magnets make','A type of electric current','The colour of light'],'Earth pulls a dropped ball down, and the ball pulls Earth as well.'],
['If air resistance is negligible, how do heavy and light objects fall?','With the same acceleration',['The heavy one falls much faster','The light one falls much faster','Neither object falls'],'Near Earth that shared acceleration is about 9.8 metres per second squared.'],
['What is weight?','The gravitational force on a mass',['The amount of matter only','The volume of an object','A kind of magnet'],'Mass stays the same, but weight is smaller where gravity is weaker, as on the Moon.'],
['What happens to gravity as two masses move farther apart?','It grows weaker',['It grows stronger','It becomes a push','It disappears at once'],'The pull is stronger when the masses are closer or larger.']
]},
{id:'physics-5',title:'Magnets',see:'In Physics, open the Induction bench. The magnet is marked N and S.',steps:[
['A magnet on a fridge','Picture a magnet holding a note on a fridge door. Every magnet has two poles, called north and south. The poles are the places where the magnetic force is strongest, and both poles can attract a piece of iron.'],
['Attract and repel','Like poles repel: north pushes north, and south pushes south. Unlike poles attract: north pulls toward south. Both poles of a magnet attract unmagnetised iron, which is why a magnet can pick up a nail from a bench.'],
['Poles come in pairs','You cannot break off a lone north pole. Cut a magnet, and each piece still has a north pole and a south pole. A compass needle is a small magnet that turns until its north pole points toward Earth\'s geographic north.'],
['The field around a magnet','A magnet is surrounded by a magnetic field, a region where it can exert a force without touching. Field lines are drawn leaving the north pole and entering the south pole. A compass needle lines up with those lines.'],
['Why magnets matter','Magnets hold notes on a fridge, turn compass needles and can make a current when they move near a coil. Knowing poles and fields explains why two magnets snap together or push apart, and why a compass can show direction.']
],
check:[
['How many poles does every magnet have?','Two, north and south',['One, always north','Three, including east','None, unless it is cut'],'The poles are where the magnetic force is strongest.'],
['What do two north poles do when brought together?','They repel',['They attract','They melt','They lose their magnetism at once'],'Like poles repel, and unlike poles attract.'],
['What happens if you cut a magnet in two?','Each piece still has a north pole and a south pole',['One piece is only north','Both pieces stop being magnets','The poles cancel and vanish'],'A single magnetic pole cannot be isolated.'],
['What is a magnetic field?','A region where a magnet can exert a force without touching',['The metal inside a fridge only','A flow of water','A type of sound wave'],'Field lines leave the north pole and enter the south pole.']
]},
{id:'physics-6',title:'Floating and sinking',see:'In Physics, open the Wave tank. The water there is a fluid, and floating depends on the upward push of a fluid.',steps:[
['Wood floats, brass sinks','Picture a block of wood floating and a block of brass sinking in a tank of water. Floating and sinking depend on density, and on the upward push of the fluid, not only on how heavy an object feels in your hand.'],
['What density means','Density is mass divided by volume. An object can have the same mass as another and still be larger, which gives it a lower density. Wood can float while brass of the same mass sinks, because the wood takes up more space.'],
['The upward push','Any object in a fluid feels a buoyant force, an upward force from the fluid. Pressure is higher deeper down, so the upward push on the bottom of the object is greater than the downward push on the top.'],
['Archimedes\' principle','The buoyant force equals the weight of the fluid the object displaces. If that upward force is less than the object\'s weight, the object sinks. If the forces balance, it can float. A clay lump sinks, but a clay boat can float.'],
['Why floating matters','Ships, submarines and swimmers all depend on buoyancy, the upward support a fluid gives. Average density decides whether an object floats. Changing shape, as with a clay boat, changes how much fluid is displaced.']
],
check:[
['What is density?','Mass divided by volume',['Mass times speed','Force divided by area','Weight minus volume'],'A larger object with the same mass has a lower density.'],
['What is a buoyant force?','The upward force a fluid exerts on an object',['The downward pull of a magnet','The heat in a gas only','A force that acts only in empty space'],'Pressure is higher deeper down, so the net push from the fluid is upward.'],
['What does Archimedes\' principle say?','The buoyant force equals the weight of the fluid displaced',['A sinking object feels no upward force','Only metals can float','Density never affects floating'],'If that upward force is less than the object\'s weight, the object sinks.'],
['Why can a clay boat float when a clay lump sinks?','The boat displaces more water, so the buoyant force is greater',['The boat is made of wood','The lump has no mass','Water pulls the lump upward only'],'The mass can stay the same while the shape changes how much fluid is displaced.']
]},
{id:'physics-7',title:'Pressure',see:'In Physics, open the Gas piston and drag the brass piston to squeeze the neon. Watch the pressure.',steps:[
['A drawing pin','Picture pressing a drawing pin into a board. The same push is sharper on the small point than on a flat finger. Pressure is the force divided by the area it acts on. A smaller area means a higher pressure for the same force.'],
['Measuring pressure','The SI unit of pressure is the pascal, named after Blaise Pascal. A pascal is the pressure of one newton spread over one square metre. Pressure has a size, while the force that causes it acts perpendicular to the surface.'],
['Deeper water, higher pressure','In a still liquid, pressure increases with depth because of the weight of the fluid above. Swimmers feel this in their ears as they go down. That pressure depends on the liquid\'s density, the depth and the pull of gravity.'],
['Squeezing a gas','Gas particles hit the walls of a container and create pressure. Squeeze the same gas into a smaller volume and the pressure rises, because the particles strike the walls more often. Heating the gas can raise the pressure too.'],
['Why pressure matters','Pressure explains why a sharp point pierces, why ears feel depth underwater, and why a squeezed gas pushes harder on its container. Tyres, dams and weather all depend on how force is spread and how pressure changes.']
],
check:[
['What is pressure?','Force divided by the area it acts on',['Mass divided by volume','Speed times time','Weight minus density'],'The same force on a smaller area gives a higher pressure.'],
['What is the SI unit of pressure?','The pascal',['The joule','The hertz','The tesla'],'A pascal is one newton spread over one square metre.'],
['What happens to pressure as you go deeper in a still liquid?','It increases',['It falls to zero','It stays exactly the same','It becomes a magnetic force'],'The weight of the fluid above grows with depth.'],
['What happens to the pressure if the same gas is squeezed into a smaller volume?','It rises',['It falls','It becomes zero','The gas turns into a solid at once'],'The particles strike the walls more often.']
]},
{id:'physics-8',title:'A first look at relativity',see:'In Physics, open the Optics rail. Light on that bench is the same light whose speed stays the same for every inertial observer.',steps:[
['A flash of light','Picture a flash of light crossing a dark room. Special relativity is Albert Einstein\'s theory of motion, published in 1905. It starts from two postulates, which are statements taken as the foundation of the theory.'],
['No special state of rest','The first postulate says the laws of physics are the same in every inertial frame. An inertial frame is a viewpoint that is not accelerating. No such frame is marked as absolutely at rest. Only relative motion can be measured.'],
['Light keeps one speed','The next postulate says light in a vacuum travels at the same speed for every inertial observer, whatever the motion of the source. That speed is about 300,000 kilometres each second. An object with mass cannot reach that speed.'],
['Time is not the same for everyone','Because light\'s speed stays the same, clocks moving relative to each other need not agree. Time dilation is the lengthening of a time interval measured from a frame that moves relative to the events. Each clock still ticks normally for the person beside it.'],
['Why relativity matters','Special relativity changed ideas of space and time that had seemed obvious. It shows why light\'s speed is a limit for objects with mass, and why very fast motion cannot be treated by simply adding everyday speeds.']
],
check:[
['What does the first postulate of special relativity say?','The laws of physics are the same in every inertial frame',['Only Earth is truly at rest','Light must slow down in a vacuum','Mass can travel faster than light'],'An inertial frame is a viewpoint that is not accelerating.'],
['What does the second postulate say about light in a vacuum?','It travels at the same speed for every inertial observer',['Its speed depends on the observer\'s motion','It needs air to travel','It stops if the source is moving'],'That speed is about 300,000 kilometres each second.'],
['Can an object with mass reach the speed of light?','No',['Yes, if it is heavy enough','Yes, in empty space only','Only at night'],'Special relativity treats the speed of light as a limit for objects with mass.'],
['What is time dilation?','The lengthening of a time interval measured from a moving frame',['A clock that stops in every frame','A change in the colour of a magnet','The slowing of sound in water'],'Clocks moving relative to each other need not agree on the time between events.']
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
{id:'geography-4',title:'Rivers',see:'In Geography, turn the globe and switch on Relief. Valleys show where water runs downhill, though rivers are not labelled.',steps:[
['A creek joining a larger stream','Picture a small creek running downhill until it meets a wider stream. A river is water flowing on the land, pulled by gravity from higher ground toward lower ground. Rivers, streams and creeks are all names for that flowing water.'],
['Where a river begins and ends','The headwaters are the source and upper part of a stream. A tributary is a smaller river or stream that flows into a larger one. The mouth is the place where a stream reaches a larger stream, a lake or the sea.'],
['The land that feeds a river','A watershed, also called a drainage basin, is the land whose rain and melting snow can flow toward a river. Ridges of higher land separate one watershed from the next. Water on each side of a ridge runs toward a different river.'],
['Floods and new land','A flood plain is flat land beside a river that water covers when the river is high. At the mouth, a river may drop sediment and build a delta, a low fan of new land. Some rivers dry up before they reach the sea.'],
['Why rivers matter','Rivers carry fresh water, shape valleys and support plants, animals and people. Cities often grew beside them because a river offered water and a place to settle. Reading a river helps you see why settlements sit where they do.']
],
check:[
['What pulls river water downhill?','Gravity',['The Moon alone','Magnetism','The wind only'],'Water flows from higher ground toward lower ground because of gravity.'],
['What is a tributary?','A smaller stream that flows into a larger river, stream or lake',['The place where a river meets the sea','A ridge between two valleys','A lake with no outlet'],'Tributaries join and help a river grow larger.'],
['What is a watershed?','The land whose water can flow toward a particular river',['Only the river channel itself','A mountain summit','A flat map of a country'],'A watershed is also called a drainage basin.'],
['What is a flood plain?','Flat land beside a river that water covers when the river is high',['The source of a river','A desert with no streams','The mouth of every river'],'Flood plains border the channel and flood at times of high water.']
]},
{id:'geography-5',title:'Mountains',see:'In Geography, open Terrain index and choose Mount Everest.',steps:[
['A high ridge on the land','Picture a steep ridge rising above the valleys around it. A mountain is a large area of land that stands well above the country nearby. Mountains can form in more than one way, and weather keeps wearing them down.'],
['Mountains from colliding plates','Some mountains form where tectonic plates collide. When two continents meet, the crust can buckle and be pushed upward. The Himalayas rose this way after India collided with Asia, and they include the highest peaks on land.'],
['Mountains built by volcanoes','A volcanic mountain is not made by folding. It grows as lava, ash and other erupted material pile up around a vent. Chains of volcanic mountains can form where one plate sinks beneath another and the land above is lifted.'],
['Wearing down and lifting up','Mountains stay high while uplift proceeds faster than erosion, the wearing away and carrying off of rock. Rain, rivers, ice and wind break rock and move it downhill. Glaciers can round off ridges and enlarge valleys.'],
['Why mountains matter','Mountains steer rivers and separate watersheds, the lands that drain toward different streams. High ground also helps shape local climate. Knowing how a range formed helps explain the rocks, the rivers and the country around it.']
],
check:[
['How did the Himalayas form?','Continents collided and the crust was pushed upward',['A single volcano built the whole range','Ice carved the peaks from a flat plain','The sea pulled the land upward'],'India collided with Asia, and the crust was thrust upward into the Himalayas.'],
['How does a volcanic mountain grow?','Lava, ash and other erupted material pile up',['The crust folds without any eruption','Ice presses the land into a cone','Rivers pile sand into a peak'],'A volcano is built by the material it erupts.'],
['What is erosion?','The wearing away of rock and the carrying away of the pieces',['The sudden growth of a new plate','The melting of the outer core','The drawing of a map'],'Rain, rivers, ice and wind wear mountains down.'],
['When do mountains stay high?','While uplift proceeds faster than erosion',['Only when rivers stop flowing','Only when plates stop moving','When erosion is faster than uplift'],'If erosion outpaces uplift, mountains are worn down.']
]},
{id:'geography-6',title:'Climate zones',see:'In Geography, open Find a place and choose Australia. The north is tropical and the south is temperate.',steps:[
['Darwin and Hobart feel different','Picture Darwin in the tropical north and Hobart in the cooler south. Climate is the usual pattern of temperature and rainfall in a place, not the weather on one day. Climate zones are regions that share a similar pattern.'],
['Warmth near the Equator','Distance from the Equator strongly affects climate. Near the Equator, sunlight arrives more directly, so the tropical zone is warm. Places such as Cairns and Darwin are warm and humid for much of the year, with wet and dry seasons.'],
['Dry air farther out','The subtropical zone lies farther from the Equator. Air that rose in the tropics sinks there as drier air, so the zone is relatively dry. Most of the world\'s deserts sit in this subtropical belt, including much of inland Australia.'],
['Seasons in the temperate south','In the temperate zone, sunlight arrives at a lower angle, so the land is cooler than in the tropics. Because Earth\'s axis is tilted, temperate places have distinct seasons. Melbourne and Hobart have warm summers and cold winters.'],
['Why climate zones matter','Mountains and distance from the sea also shape climate, so zones are not perfect bands. The Great Dividing Range helps the temperate zone reach along the east coast of New South Wales. Knowing the zones explains why places feel so different.']
],
check:[
['What is climate?','The usual pattern of temperature and rainfall in a place',['The weather on a single afternoon','The height of a mountain','The name of a river'],'Climate describes a long-running pattern, not one day\'s weather.'],
['What largely decides where climate zones lie?','Distance from the Equator',['The colour of the soil only','The shape of a flag','The length of a river name'],'Sunlight arrives more directly near the Equator and at a lower angle farther away.'],
['Which Australian cities are in the temperate zone?','Melbourne and Hobart',['Darwin and Cairns','Only places in the desert','Cities on the Equator'],'Temperate places have distinct seasons, with warm summers and cold winters.'],
['Where do most of the world\'s deserts sit?','In the subtropical zone',['Only at the North Pole','Only on river deltas','Only on mountain summits'],'Sinking dry air helps keep the subtropical zone dry.']
]},
{id:'geography-7',title:'Why cities are where they are',see:'In Geography, open Find a place, choose a country, and read its Capital.',steps:[
['A city beside a river','Picture a city spread along a river, with farms on the nearby plain. Cities need water and food. Many grew beside rivers and lakes, and most grew near productive farmland. Cities often grew around rivers, rather than rivers coming to the cities.'],
['Water, food and travel','A river can supply fresh water, and fertile land nearby can grow food. London, New York and Buenos Aires were established on rivers in farming country and near routes for ocean shipping. The site helped those cities trade.'],
['Capitals are chosen places','A capital is the city where a country\'s government sits. It is not always the largest city. Canberra became Australia\'s capital because neither Sydney nor Melbourne was chosen, and a new site was picked for the seat of government.'],
['Sites can outlast their first use','Food can now be carried over long distances, and much fresh water comes from underground layers called aquifers. Many cities still sit beside the rivers where they began, because people, buildings and trade have already gathered there.'],
['Why location matters','Knowing why a city sits beside a river, a coast or a chosen capital site helps you read a country. The first advantages of a place still shape how the city grew, even after transport and water supplies later changed.']
],
check:[
['Why have many cities grown beside rivers?','Rivers supply water, and nearby land can grow food',['Rivers stop all trade','Rivers make the climate polar','Rivers remove the need for farms'],'Cities need water and food, so many sit beside rivers and near farmland.'],
['Is a capital always the largest city?','No. A capital is where the government sits',['Yes, always','Only if it is on the Equator','Only if it has no river'],'A capital can be smaller than other cities in the same country.'],
['Why did Australia choose Canberra as its capital?','Neither Sydney nor Melbourne was chosen as the seat of government',['It was the largest city','It sat on the Equator','It had no need of water'],'The federal government was not placed in either rival city.'],
['What are aquifers?','Underground layers that hold water',['Mountain summits','River deltas only','Flat paper maps'],'Much of the world\'s fresh water now comes from aquifers.']
]},
{id:'geography-8',title:'Maps and how they mislead',see:'In Geography, drag the globe. A globe shows Earth without flattening it onto a flat map.',steps:[
['A round world on a flat sheet','Picture trying to flatten an orange peel onto a table. It tears or stretches. A map projection is the method used to show the round Earth on a flat surface. A globe keeps the true round shape; a flat map of the whole Earth cannot.'],
['Something has to give','No flat map can keep true directions, distances, areas and shapes all at once. A map can keep some of those qualities, but never all of them. Every flat map of the whole Earth misrepresents the surface in some way.'],
['The Mercator map','The Mercator projection keeps compass directions as straight lines, which helps navigation. Distances and areas near the poles are badly stretched. Greenland can look larger than South America, although South America is about eight times larger.'],
['Other maps, other choices','An equal-area map keeps the size of regions closer to true, but shapes are distorted. An equidistant map keeps distances true only along certain lines. Mapmakers choose a projection to suit the job, such as sailing or comparing areas.'],
['Why map choices matter','A misleading map can make a northern country look far bigger than it is, or make distances look quite wrong. Checking which projection a map uses helps you read size, shape and distance with more care.']
],
check:[
['What is a map projection?','A method for showing the round Earth on a flat surface',['A photograph taken from a plane only','A list of country capitals','A river delta'],'Every flat world map uses some projection.'],
['What can no flat map of the whole Earth keep true all at once?','Directions, distances, areas and shapes',['Only the names of oceans','Only the colour of land','Only the date of the map'],'A flat map can keep some of those qualities, but never all of them.'],
['What does the Mercator projection do near the poles?','It badly stretches distances and areas',['It shrinks every country to a dot','It removes Greenland','It shows the poles as ordinary points'],'Greenland can look larger than South America on a Mercator map.'],
['Why is a globe a better picture of the whole Earth?','It keeps the round shape without flattening the surface',['It shows every street in every city','It needs no scale','It never shows oceans'],'No flat map can rival a globe for showing the whole Earth truly.']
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
['What forms at a divergent boundary?','New crust',['Deep trenches','Tall fold mountains','Nothing at all'],'Rising magma fills the gap and cools.'],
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
['Crystals in a piece of granite','Picture a speckled piece of granite, with glassy, pale and dark crystals locked together. Each kind of crystal is a mineral. A mineral is a naturally occurring inorganic material with an orderly internal structure and a characteristic composition. A rock is made of minerals.'],
['Common minerals','Common minerals include quartz, feldspar, mica, olivine and calcite. Granite holds large crystals of quartz, feldspar and mica because it cooled slowly underground. Colour alone is a poor guide, because different minerals can share the same colour.'],
['How hard a mineral is','Hardness is resistance to scratching. The Mohs scale ranks minerals from talc, the softest, to diamond, the hardest. Quartz sits near the hard end of that scale. Diamond is made of carbon, and it is the hardest natural gemstone on the scale.'],
['When a mineral becomes a gem','A gemstone is a mineral, stone or organic material that can be cut and polished for jewellery or ornament. A gem is a gemstone that has been cut and polished. Ruby and sapphire are both the mineral corundum; emerald is a green variety of beryl.'],
['Why minerals and gems matter','Minerals build the rocks under your feet and the ores people mine. Hardness and composition help identify them. Knowing what a gem is made of explains why two red stones need not be the same mineral.']
],
check:[
['What is a mineral?','A naturally occurring inorganic material with an orderly structure',['Any coloured stone','A mixture of several rocks','A living crystal'],'Rocks are made of one or more minerals.'],
['Which minerals are named in the granite note?','Quartz, feldspar and mica',['Only coal and chalk','Ice and salt only','Gold, silver and copper'],'Granite cooled slowly, so those crystals grew large enough to see.'],
['What does the Mohs scale measure?','How well a mineral resists scratching',['How heavy a mineral is','How old a mineral is','How brightly a mineral shines'],'Talc is the softest mineral on the scale, and diamond is the hardest.'],
['What is a gem?','A gemstone that has been cut and polished',['Any uncut pebble','A rock made only of sand','A fossil shell'],'A gemstone can be cut and polished; a gem is the finished stone.']
]},
{id:'geology-5',title:'Fossils',see:'In Geology, open Rock layers and tap Redwall Limestone. The note says the layer holds fossil corals, brachiopods and crinoids.',steps:[
['A shell locked in stone','Picture a seashell shape held inside a slab of rock. A fossil is a remain or trace of ancient life preserved from a past age. Fossils can be bones, shells, plant remains, or the imprint of a creature that has long since disappeared.'],
['Hard parts last longer','Animals with hard parts, such as shells and bones, are more likely to become fossils. Soft creatures such as worms are rarely preserved. Most plants and animals decay before they can be fossilised, so the fossil record is incomplete.'],
['Buried where sediment gathers','A plant or animal that dies in or near water can be covered quickly by sediment, which raises its chance of becoming a fossil. Fossils are found almost only in sedimentary rock. Heat and pressure in other rocks usually destroy the evidence.'],
['Traces, not only bodies','A trace fossil is evidence of what a living thing did, not the body itself. Footprints, burrows and trails are trace fossils. They form in sediment and can survive where body fossils do not, showing where the animal actually lived.'],
['Why fossils matter','Fossils show what lived in a place and what the environment was like. Sea fossils in a limestone layer tell you the rock formed under water. Reading fossils helps geologists match layers and follow the history of life.']
],
check:[
['What is a fossil?','A remain or trace of ancient life',['Any shiny crystal','A river stone with no life history','Molten rock'],'Fossils can be body parts, imprints or traces of activity.'],
['Why are soft-bodied animals rare as fossils?','They usually decay before they can be preserved',['They never lived near water','They turn into granite','They are too heavy to bury'],'Hard parts such as shells and bones fossilise more readily.'],
['In which rock are fossils found almost only?','Sedimentary rock',['Fresh lava','The outer core','Molten magma'],'Igneous rock is too hot when it forms, and metamorphic heat and pressure usually destroy fossils.'],
['What is a trace fossil?','Evidence of activity, such as a footprint or burrow',['A cut and polished gem','A crystal of quartz','A river delta'],'Trace fossils record what a living thing did, not the body itself.']
]},
{id:'geology-6',title:'How caves form',see:'In Geology, open Rock layers and tap Redwall Limestone. The layer is limestone, the kind of rock in which many caves form.',steps:[
['A dark space under the ground','Picture a dark opening in a limestone cliff, with water dripping inside. Many caves form in limestone or the similar rock dolomite. These rocks dissolve in weakly acidic water, so underground spaces can slowly open along cracks.'],
['Rainwater becomes weakly acidic','Rainwater picks up carbon dioxide from the air and from rotting plants in the soil. The water and carbon dioxide make carbonic acid, a weak acid. That acidic water seeps into cracks and begins to dissolve the rock.'],
['Cracks widen into passages','The acidic water moves along cracks called joints and between rock layers. It dissolves calcite and carries it away. Over a long time, openings widen into passages. A river valley may later cut down and open the cave.'],
['Stalactites and stalagmites','When cave water meets the air, it can release carbon dioxide and deposit calcite. A stalactite grows down from the ceiling. A stalagmite grows up from the floor. If the two meet, they form a column.'],
['Why caves matter','Caves show that water can reshape solid rock without carving it like a river on the surface. The same water can feed springs that people drink. Knowing how caves form helps explain limestone country, sinkholes and underground water.']
],
check:[
['In which rocks do many caves form?','Limestone and dolomite',['Fresh lava only','Loose beach sand','Solid granite with no cracks'],'These rocks dissolve in weakly acidic water.'],
['What makes rainwater weakly acidic underground?','Carbon dioxide, which forms carbonic acid',['Salt from the sea only','Sunlight on bare rock','Magnetism in the soil'],'Carbonic acid can dissolve limestone and dolomite.'],
['Where does a stalactite grow?','Down from the cave ceiling',['Up from the cave floor','Only outside the cave','Inside a river delta'],'A stalagmite grows up from the floor. The two can meet as a column.'],
['What is a joint, in cave country?','A crack in the rock that water can follow',['A polished gemstone','A fossil footprint','A layer of ice'],'Water moving along joints helps open cave passages.']
]},
{id:'geology-7',title:'Ice ages',see:'In Geology, open Geologic time and tap Quaternary. The note says ice ages come and go in cycles.',steps:[
['Ice covering the land','Picture a huge sheet of ice spreading across land that is green today. A glacier is a large mass of ice that moves under its own weight. In an ice age, ice sheets and glaciers cover much more land than they do now.'],
['Water locked up as ice','During an ice age, water evaporates from the oceans and is stored on land as ice sheets and glaciers. Because that water does not return to the sea, global sea level falls. When the climate warms, melting ice returns water and sea level rises.'],
['The last glacial maximum','The last glacial maximum was the cold peak of the most recent ice age, about 20,000 years ago. Sea level then was about 125 metres lower than today. Coastlines stood far from where they are now, because so much water was locked in ice.'],
['Ice then and ice now','At that cold peak, glaciers covered about 25 per cent of Earth\'s land. Today glaciers cover about 11 per cent of the land. Most of the ice that remains sits in the Antarctic and Greenland ice sheets.'],
['Why ice ages matter','Ice ages stored ocean water on land and lowered the sea, then released that water as the ice melted. Knowing this link helps explain why shorelines moved, and why sea level rises when large ice sheets shrink.']
],
check:[
['What happens to sea level during an ice age?','It falls, because water is stored on land as ice',['It rises, because ice melts at once','It stays exactly the same','It falls only in lakes'],'Evaporated ocean water is locked in ice sheets and glaciers.'],
['About how long ago was the last glacial maximum?','About 20,000 years ago',['About 200 years ago','About 2 million years ago','About 20 years ago'],'That cold peak came during the last phase of the Pleistocene.'],
['What was sea level like at the last glacial maximum?','About 125 metres lower than today',['About 125 metres higher than today','Exactly the same as today','Higher than any mountain'],'Coastlines stood far from their present positions.'],
['Where is most of today\'s land ice?','In the Antarctic and Greenland ice sheets',['Only on tropical beaches','Only in desert sand','Only in river deltas'],'Melting of those ice sheets would raise sea level the most.']
]},
{id:'geology-8',title:'Australia\'s ancient rocks',see:'In Geology, open Geologic time and tap Hadean. The note names the oldest known mineral grains, zircons from Western Australia.',steps:[
['A crystal in ancient rock','Picture a tiny crystal held in ancient rock in the dry hills of Western Australia. In the Jack Hills, zircon crystals are the oldest known material from Earth itself. They are about 4.4 billion years old.'],
['What the zircons suggest','The Jack Hills zircons sit in sedimentary rock and are older than the rock that holds them. They are evidence that continental crust and liquid water existed early in Earth\'s history. Research on the site is still going on.'],
['Ancient crust in the west','Western Australia also holds very old rocks, not only loose crystals. Archean gneiss in the Yilgarn Craton is about 3.73 billion years old. A craton is continental crust that has stayed stable and little deformed for a very long time.'],
['Some of the earliest fossils','In the Pilbara, layered rock structures called stromatolites are linked to some of the earliest life. Archean stromatolites first appeared about 3.4 billion years ago. Living stromatolites still grow in the salty waters of Shark Bay.'],
['Why these rocks matter','Australia keeps a rare record of Earth\'s early crust, early water and early life. Dating zircons and reading ancient fossils shows how long the continent\'s rocks have been forming, and why fragile sites need protection.']
],
check:[
['Where are Earth\'s oldest known zircon crystals?','In the Jack Hills of Western Australia',['In the ice of Antarctica only','On the floor of the Pacific only','In the sands of the Sahara only'],'The Jack Hills grains are about 4.4 billion years old.'],
['What is a craton?','A stable, ancient core of a continent',['A young volcanic island','A river delta','A cave passage'],'Western Australia\'s crust grew from ancient cratons.'],
['What is a stromatolite?','A layered rock structure linked to microbial life',['A kind of metal ore','A polished diamond','A glacial valley'],'Ancient stromatolites are among the oldest fossils, and living ones grow at Shark Bay.'],
['Why are the Jack Hills zircons important?','They are evidence of very early continental crust and water',['They are the youngest rocks on Earth','They formed in the last ice age','They are pieces of the Moon'],'The crystals survived after surrounding rock was worn away.']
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
['What happens in a solar eclipse?','The Moon passes between the Sun and Earth',['Earth passes between the Sun and the Moon','The Sun switches off','Clouds cover the Sun'],'In a lunar eclipse, Earth\'s shadow covers the Moon.'],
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
['The bright disc in the daytime sky','Picture the bright Sun, too fierce to look at directly. The Sun is a star: a hot ball of hydrogen and helium held together by gravity. It is the only star in our solar system, and its gravity holds the planets in orbit.'],
['A star with no solid surface','The Sun is about 150 million kilometres from Earth. The layer we see is called the photosphere, which means light sphere. The Sun has no solid surface like Earth. The photosphere is the part that sends out most of the visible light.'],
['Energy from the core','The core is the hottest part of the Sun, at about 15 million degrees Celsius. There, nuclear fusion joins hydrogen into helium and releases energy. That energy slowly works outward and leaves the Sun as the light and heat that reach Earth.'],
['Most of the solar system\'s mass','The Sun formed about 4.6 billion years ago from a collapsing cloud of gas and dust. It holds 99.8 per cent of the mass in the solar system. The planets, moons and smaller bodies share the tiny remainder.'],
['Why the Sun matters','Life on Earth depends on the Sun\'s light and energy. Studying the Sun also helps scientists understand distant stars. Never look straight at the Sun without proper eye protection, because its light can damage your eyes.']
],
check:[
['What is the Sun?','A star made mostly of hydrogen and helium',['A rocky planet','A moon of Earth','A cold ball of ice'],'The Sun is the only star in our solar system.'],
['What is the photosphere?','The layer of the Sun that we see as its surface',['The solid crust under the Sun','A ring of ice','The Sun\'s nearest planet'],'The word photosphere means light sphere. The Sun has no solid surface.'],
['What powers the Sun\'s heat and light?','Nuclear fusion of hydrogen into helium in the core',['Burning coal deep inside','Lightning in the corona','Reflected light from Earth'],'Fusion in the core releases the energy that reaches us as sunlight.'],
['About how far is the Sun from Earth?','About 150 million kilometres',['About 150 kilometres','About 150 metres','About 150 light-years'],'That is the average distance from Earth to the Sun.']
]},
{id:'astronomy-5',title:'Mars',see:'In Astronomy, open Solar system and tap Mars.',steps:[
['A small red world','Picture a cold, dusty desert under a thin, hazy sky. Mars is the fourth planet from the Sun. It is a rocky world about half the size of Earth, with seasons, polar ice and a very thin atmosphere made mostly of carbon dioxide.'],
['Why Mars looks red','Iron minerals in Martian dust and rock have oxidised, which means they have rusted. The dust blown into the air makes the planet look red from far away. Close up, the surface also shows brown, gold and tan.'],
['Giant landforms','Mars has the largest volcano in the solar system, Olympus Mons. It also has Valles Marineris, a vast canyon system. These features show that volcanoes, impacts and the thin air have reshaped the surface over a long time.'],
['Two small moons','Mars has two small moons, Phobos and Deimos. They are lumpy, not round, because they have too little mass for gravity to pull them into spheres. Scientists think they may be captured asteroids.'],
['Why Mars matters','Mars was once warmer and wetter, with a thicker atmosphere. Ancient river valleys and lake beds are evidence of that watery past. Studying Mars helps scientists ask how a planet can change, and whether life ever existed there.']
],
check:[
['Where is Mars from the Sun?','It is the fourth planet',['It is the closest planet','It is the farthest planet','It orbits Earth'],'The order begins Mercury, Venus, Earth, then Mars.'],
['Why does Mars look red?','Iron in its dust and rock has rusted',['Its surface is covered in red plants','It reflects only firelight','Its oceans are red'],'Oxidised iron minerals give Mars its rusty colour.'],
['What is Olympus Mons?','The largest volcano in the solar system',['A moon of Mars','A ring of ice','A canyon on Earth'],'Olympus Mons is a giant volcano on Mars.'],
['What are Phobos and Deimos?','The two small moons of Mars',['Two volcanoes on Mars','Two rings around Mars','Two stars near Mars'],'They are lumpy and may be captured asteroids.']
]},
{id:'astronomy-6',title:'Jupiter and Saturn',see:'In Astronomy, open Solar system and tap Jupiter, then tap Saturn.',steps:[
['Two giant planets','Picture two huge banded worlds far beyond Mars. Jupiter and Saturn are gas giants, planets made mostly of hydrogen and helium. Neither has a true solid surface where a spacecraft could land.'],
['Jupiter, the largest planet','Jupiter is the largest planet in the solar system. Its clouds form light zones and darker belts. The Great Red Spot is a giant storm bigger than Earth, and it has lasted for hundreds of years.'],
['Saturn and its rings','Saturn is the sixth planet from the Sun and the second largest. Its bright rings are made of billions of pieces of ice and rock. Saturn is the only planet whose average density is less than that of water.'],
['Titan, Saturn\'s largest moon','Titan is Saturn\'s largest moon and the only moon with a thick atmosphere. That air is mostly nitrogen. Titan also has lakes and seas, but they are filled with liquid methane and ethane, not water.'],
['Why these giants matter','Jupiter is the largest planet, and Saturn has the most striking rings. Studying these giants shows how worlds made mostly of hydrogen and helium behave, and how a moon such as Titan can have weather and liquids.']
],
check:[
['What are Jupiter and Saturn mostly made of?','Hydrogen and helium',['Rock and iron only','Water ice only','Oxygen and nitrogen only'],'Both are gas giants, with no true solid surface.'],
['What is the Great Red Spot?','A giant storm on Jupiter, bigger than Earth',['A volcano on Mars','A crater on the Moon','A ring around Saturn'],'The storm has been observed for hundreds of years.'],
['What are Saturn\'s rings made of?','Billions of pieces of ice and rock',['Solid sheets of metal','Clouds of steam only','Captured stars'],'The pieces range from dust-sized grains to much larger chunks.'],
['What is unusual about Titan?','It is the only moon with a thick atmosphere',['It is the largest planet','It has no atmosphere at all','It orbits Earth'],'Titan\'s atmosphere is mostly nitrogen.']
]},
{id:'astronomy-7',title:'Galaxies',see:'In Astronomy, open the Night sky and look at the stars. Those stars belong to the Milky Way. The station does not show other galaxies.',steps:[
['A faint band across the night','Picture a faint, milky band of light stretching across a dark sky. That band is our galaxy, the Milky Way, seen from the inside. A galaxy is a vast collection of stars, planets, gas and dust held together by gravity.'],
['Many sizes and shapes','Galaxies come in a range of sizes. The largest hold trillions of stars, and the smallest hold only thousands. Their shapes are mostly spirals and ellipticals, with less orderly galaxies called irregular.'],
['Our home galaxy','The Milky Way is a spiral galaxy. Its disk of stars spans more than 100,000 light-years. A light-year is the distance light travels in one year. Earth sits along a spiral arm, about halfway from the centre.'],
['Galaxies gather in groups','Galaxies can gather into groups held together by gravity. The Milky Way belongs to a neighbourhood called the Local Group. Andromeda is our nearest large galactic neighbour, and it is a separate galaxy, not a star.'],
['Why galaxies matter','The stars of the night sky belong to the Milky Way. Knowing that helps you place the solar system inside a much larger home. Other galaxies show that the universe holds vast numbers of stars beyond our own sky.']
],
check:[
['What is a galaxy?','Stars, planets, gas and dust held together by gravity',['A single planet','A cloud with no stars','A moon of the Sun'],'Galaxies range from thousands of stars to trillions.'],
['What is the name of our galaxy?','The Milky Way',['Andromeda','The Local Group','The Solar System'],'From Earth, the Milky Way looks like a faint milky band.'],
['What shape is the Milky Way?','A spiral',['A perfect cube','A flat ring with no stars','A single star'],'Earth sits along one of the spiral arms.'],
['What is a light-year?','The distance light travels in one year',['The time Earth takes to orbit the Sun','The age of a star','The width of the Moon'],'The Milky Way\'s disk spans more than 100,000 light-years.']
]},
{id:'astronomy-8',title:'Black holes',see:'In Astronomy, open the Night sky and look at the stars. The station shows stars, not a black hole.',steps:[
['An object you cannot see directly','Picture a dark region where nearby stars swing around an unseen centre. A black hole is a huge amount of matter packed into a very small space. It is not an empty hole. Its gravity is so strong that not even light can escape.'],
['The event horizon','The event horizon is the boundary around a black hole. It is not a solid surface like Earth\'s. Inside that boundary, the matter of the black hole is contained, and nothing that crosses it can send light back out.'],
['How black holes are found','Black holes do not shine, so telescopes cannot see them directly. Scientists find them by their effects: glowing disks of gas, stars orbiting an unseen mass, bent light, or ripples in space called gravitational waves.'],
['Two kinds of black hole','One kind forms when a very massive star runs out of fuel and collapses. Most large galaxies also have a supermassive black hole at the centre. The Milky Way\'s central black hole is called Sagittarius A star.'],
['Why black holes matter','Black holes are not cosmic vacuum cleaners. From far enough away, their gravity is like that of any object with the same mass. Studying them tests how gravity behaves in the most extreme places we know.']
],
check:[
['What is a black hole?','A huge amount of matter packed into a very small space',['An empty tunnel through space','A dark cloud with no gravity','A cold planet with no star'],'Black holes are not really holes.'],
['What is the event horizon?','The boundary around a black hole from which light cannot escape',['The solid crust of the black hole','A ring of ice','The surface of a nearby star'],'The event horizon is a boundary, not a solid surface.'],
['Why can telescopes not see a black hole directly?','It does not emit or reflect light',['It is always behind the Moon','It is made of clear glass','It shines too brightly'],'Scientists detect black holes by their effects on nearby matter and light.'],
['What is Sagittarius A star?','The supermassive black hole at the centre of the Milky Way',['A moon of Saturn','A comet','The nearest star to the Sun'],'Astronomers tracked stars orbiting it to show the black hole is there.']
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
{id:'mathematics-4',title:'Prime numbers',see:'In Mathematics, open the Platonic solids and choose Cube. The station does not list prime numbers.',steps:[
['Sharing counters into equal rows','Picture a handful of counters on a table. Sometimes you can arrange them into a neat rectangle with more than a single row. Sometimes you cannot. A factor is a whole number that divides another whole number exactly, with nothing left over.'],
['Only itself and one','A prime number is a counting number greater than 1 whose only factors are 1 and itself. No other whole number divides a prime exactly. Counters of a prime number cannot be arranged into a rectangle with more than a single row.'],
['More than two factors','A composite number is a counting number with more than two factors. The number 8 is composite, because several whole numbers divide it exactly. A prime cannot be split that way, because it has no extra factors.'],
['Breaking a number into primes','Every composite number can be written as a product of prime numbers. That product is called the prime factorisation. For example, 12 can be broken down until only primes remain. Primes are the building blocks of counting numbers.'],
['Why primes matter','The number 1 is neither prime nor composite, because its only factor is itself. To test a larger number, check whether any smaller prime divides it. If none does, the number is prime. There are primes far larger than the first few counting numbers.']
],
check:[
['What is a prime number?','A counting number greater than 1 whose only factors are 1 and itself',['Any even number','Any number that ends in 1','A number with more than two factors'],'A prime has no other whole-number factors.'],
['Which of these is composite?','8',['2','3','7'],'8 has more than two factors.'],
['Is 1 a prime number?','No. 1 is neither prime nor composite',['Yes, because it is odd','Yes, because it divides every number','No, because it is even'],'1 has only one factor, itself.'],
['What is a prime factorisation?','A composite number written as a product of primes',['A fraction written as a percent','The largest factor of a prime','A triangle with a right angle'],'Every composite number has a prime factorisation.']
]},
{id:'mathematics-5',title:'Fractions and percentages',see:'In Mathematics, open Conic sections and choose Circle. The circle is a whole shape that can be pictured in equal parts.',steps:[
['A pizza cut into equal slices','Picture a round pizza cut into equal slices. A fraction describes equal parts of a whole. The bottom number, the denominator, tells how many equal parts the whole is split into. The top number, the numerator, tells how many parts you have.'],
['Parts of a whole','The denominator of a fraction cannot be zero, because division by zero is undefined. If the numerator is smaller than the denominator, the fraction is a proper fraction and its value is less than a whole.'],
['Percent means out of 100','A percent is a ratio whose denominator is 100. The percent 25% is an example of that kind of ratio. A percent can also be written as a fraction or as a decimal. The sign % is read as the word percent.'],
['The same amount, different clothes','The same amount can be written as a fraction, a decimal or a percent. Half of a whole is 50%. To turn a percent into a decimal, rewrite it in hundredths. To turn a decimal into a percent, say how many hundredths it holds.'],
['Why fractions and percentages matter','Percents appear in tips, sales tax and discounts. Knowing that half is 50% helps you check a claim quickly. Fractions and percentages both describe a share of a whole, so you can switch between them.']
],
check:[
['In a fraction, what does the denominator tell you?','How many equal parts the whole is split into',['How many parts you have','The sum of the parts','The percent only'],'The numerator is how many of those parts are included.'],
['What is a proper fraction?','A fraction whose numerator is smaller than its denominator',['A fraction equal to 100','A fraction with denominator zero','A percent greater than a whole'],'A proper fraction is less than one whole.'],
['What is a percent?','A ratio whose denominator is 100',['A ratio whose denominator is 10','A prime number','A right angle'],'Percent means per hundred.'],
['Which percent equals one half?','50%',['25%','10%','100%'],'Half of a whole is 50 percent.']
]},
{id:'mathematics-6',title:'Probability',see:'In Mathematics, open the Platonic solids and choose Cube. The station note says dice are cubes. It does not roll dice or show a probability.',steps:[
['Picking fruit without looking','Picture a bag of bananas and apples. You pick one piece of fruit without looking. Probability tells how likely an event is. Probabilities are usually written as fractions or decimals, from impossible up to certain.'],
['Favourable outcomes over all outcomes','The probability of an event is the number of favourable outcomes divided by the total number of outcomes. Suppose there are 5 fruit and 3 of them are bananas. Divide the banana count by the total to find the chance of picking a banana.'],
['Equally likely outcomes','This simple rule assumes every outcome is equally likely to occur. If one outcome is more likely than another, this first rule is not the right tool. Later mathematics classes teach other ways to calculate a probability.'],
['A fraction or a decimal','The same chance can be written as a decimal as well as a fraction. Writing it both ways does not change how likely the event is. Later mathematics classes use other methods when the outcomes are not equally likely.'],
['Why probability matters','Probability tells how likely a choice is, such as picking one piece of fruit from a bowl. Counting favourable outcomes, when the outcomes are equally likely, is the first step before harder probability later on.']
],
check:[
['What does a probability tell you?','How likely an event is',['How heavy an object is','How long a line is','How old a number is'],'Probabilities are usually written as fractions or decimals.'],
['If 3 of 5 fruit are bananas, what is the chance of picking a banana?','3/5',['2/5','3/2','1/5'],'Divide the favourable outcomes by the total number of outcomes.'],
['What does the simple probability rule assume?','That every outcome is equally likely',['That some outcomes are impossible','That the total is always 100','That fractions cannot be used'],'A fair die has equally likely faces.'],
['How are probabilities usually written?','As fractions or decimals',['Only as prime numbers','Only as right angles','Only as whole numbers'],'The same chance can be written either way.']
]},
{id:'mathematics-7',title:'Pythagoras',see:'In Mathematics, open the Platonic solids and choose Cube. Each face is a square, so its edges meet at right angles.',steps:[
['A triangle with a square corner','Picture a triangle with a square corner, like the corner of a sheet of paper. A right triangle has a right angle. The side opposite that angle is the hypotenuse. The other sides, which meet at the right angle, are the legs.'],
['The rule for the three sides','The Pythagorean theorem says that in any right triangle, the square of the hypotenuse equals the sum of the squares of the two legs. If the legs are a and b and the hypotenuse is c, then a squared plus b squared equals c squared.'],
['Starting from the legs','Suppose a right triangle has legs of length 3 and 4. Square each leg. The next step is to add those squares and find the square root of the sum. That square root is the length of the hypotenuse.'],
['Finding the missing length','In the same triangle, the squares of the legs add to 25. The square root of that sum is the hypotenuse, which is 5. A square root asks which positive number, multiplied by itself, gives the square.'],
['Why the theorem matters','A ladder against a wall, or a diagonal brace on a corner, makes a right triangle. The theorem finds a missing length when the right angle is there and the other sides are known.']
],
check:[
['What is a right triangle?','A triangle with a right angle',['A triangle with three equal sides','A triangle with no equal sides','Any triangle at all'],'The side opposite the right angle is the hypotenuse.'],
['What does the Pythagorean theorem say?','The square of the hypotenuse equals the sum of the squares of the legs',['All three sides are equal','The angles add to a right angle','The longest side is always 5'],'It applies to any right triangle.'],
['A right triangle has legs 3 and 4. What is the hypotenuse?','5',['7','12','25'],'The squares add to 25, and the square root of 25 is 5.'],
['When can you use the Pythagorean theorem?','Only when the triangle has a right angle',['For every triangle','Only when all sides are equal','Only for circles'],'The theorem is a property of right triangles.']
]},
{id:'mathematics-8',title:'Infinity',see:'In Mathematics, open Surfaces and choose Ripple. The note says that as r shrinks, the height gets closer and closer to 1.',steps:[
['Counting that never has to stop','Picture a path of stepping stones that goes on without a last stone. Infinity means without bound. It is not a counting number you can reach. Saying a quantity approaches infinity means it grows larger than any bound you name.'],
['Getting closer without arriving','A limit is a value that a sequence or a function moves toward. You can keep halving a piece and the sizes get closer and closer to zero. The terms never need a final piece for the limit to be zero.'],
['A gap that a limit fills','On the Ripple surface, the height formula is undefined at the centre, because it asks for a division that cannot be done. As you move closer to the centre, the height gets closer and closer to 1. The limit fills the gap.'],
['A limit need not be infinite','A function can approach a finite limit, such as zero, without the output becoming infinite. It can also grow without bound. Those are different ideas: one settles toward a value, and the other has no bound at all.'],
['Why infinity matters','Limits let you talk carefully about a value that a process moves toward, even when a formula cannot be evaluated at one point. Approaching infinity means growing without bound.']
],
check:[
['What does infinity mean here?','Without bound',['The largest counting number','A fraction equal to 1','A right angle'],'Infinity is not a counting number you can reach.'],
['What is a limit?','A value that a sequence or function moves toward',['The last term of every list','The slope of a cube','A prime factor'],'The terms can get closer and closer to the limit.'],
['On the Ripple surface, what does the height approach near the centre?','1',['0','Infinity','A right angle'],'The formula is undefined at the centre, but the limit is 1.'],
['Can a function approach a finite limit?','Yes. A limit can be a finite value such as zero',['No. Every limit is infinite','Only if the function is a cube','Only if the input is a prime'],'Approaching a finite value is different from growing without bound.']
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
['What does the trolley problem test?','Whether results or duties matter more',['How fast a trolley goes','Whether trains are safe','How memory works'],'Most people pull the lever, but feel differently about pushing someone.']]}],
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
['When did the Berlin Wall fall?','1989',['1961','1945','2001'],'It had divided the city since 1961.']]}],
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
['In proportional representation…','Seats match each party\'s share of the vote',['The single biggest party gets every seat','Only the leader is elected','Voters never choose parties'],'Many European countries use it.']]}],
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
['What is the tallest building in the world today?','The Burj Khalifa',['The Eiffel Tower','The Empire State Building','The Great Pyramid'],'828 m, in Dubai.']]}],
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
['What is the complementary colour of blue on the painter’s wheel?','Orange',['Green','Violet','Red'],'They sit opposite each other.']]}],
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
['Who is called the father of the symphony?','Joseph Haydn',['Mozart','Beethoven','Brahms'],'He wrote 104 symphonies.']]}],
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
['Who wrote Pride and Prejudice?','Jane Austen',['Charlotte Brontë','George Eliot','Mary Shelley'],'Published in 1813.']]}],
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
['Anansi the spider comes from the stories of…','West Africa',['Japan','Scandinavia','Mexico'],'The Akan people of Ghana.']]}],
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
['Which film began the summer blockbuster?','Jaws',['Star Wars','Psycho','Avatar'],'Steven Spielberg, 1975.']]}],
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
