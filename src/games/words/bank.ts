// The words of Meaning Match, Word Trail and Missing Word: word|meaning|sentence, with _ where the word goes.
// The server builds the same daily rounds from this list, so changing it changes the rounds of every day.
// Keep meanings short (they must fit on a card), different from each other, and free of the word itself.

export type Topic = 'study' | 'earth';

export interface Entry {
  word: string;
  meaning: string;
  sentence: string;
  topic: Topic;
}

const STUDY = `
abstract|existing as an idea, not a physical thing|Freedom is an _ idea that you cannot touch.
accurate|correct and free from mistakes|The survey must be _, or the bridge will not fit.
adapt|to change to suit new conditions|Farmers _ to a drier season by planting other crops.
adequate|enough for what is needed|Two liters of water a day is _ for most adults.
allocate|to set aside for a certain purpose|The city will _ more funds to flood control.
ambiguous|having more than one possible meaning|The instruction was _, so each group did it differently.
analyze|to study something part by part|We will _ the samples in the laboratory.
anticipate|to expect and prepare for|Good planners _ problems before they happen.
apparent|easy to see or understand|It soon became _ that the pump was broken.
arbitrary|based on chance or whim, not reason|The choice of colors was _, with no rule behind it.
assert|to state firmly|The lawyers _ that their client is innocent.
assess|to judge the quality or amount of|Engineers came to _ the damage after the quake.
assume|to accept as true without proof|Do not _ that the water is safe. Test it first.
attribute|a quality that belongs to someone or something|Patience is an _ of a good teacher.
bias|an unfair leaning toward one side|Asking only your friends adds _ to a survey.
brief|lasting only a short time|There was a _ pause before the applause.
coherent|clear, with parts that fit together|Her essay was _ and easy to follow.
coincide|to happen at the same time|The festival and the exams _ this year.
collaborate|to work together|The two schools will _ on the research.
compile|to gather into one list or book|Please _ all the answers into one file.
complement|to go well with something else|The map and the photos _ each other.
comprehensive|covering everything or nearly everything|The final exam is _, so review every chapter.
concise|short but complete|Keep your summary _: one paragraph is enough.
conclude|to decide after looking at everything|From these results, we _ that the method works.
consequence|a result of an action|Losing marks is one _ of late work.
consistent|always the same in behavior or quality|Her scores were _, always between 90 and 92.
constrain|to limit or hold back|A small budget will _ the design.
contradict|to say the opposite of|The two witnesses _ each other.
contrast|a clear difference between things|The _ between the dry and wet seasons is sharp.
controversial|causing strong public disagreement|The plan to close the market was _.
convey|to communicate a message or feeling|A good chart can _ an idea at a glance.
credible|able to be believed|Cite only _ sources, such as journals.
crucial|extremely important|Clean data is _ to a good model.
decline|to become less or worse|Fish catches _ when the reefs are damaged.
deduce|to work out from known facts|From the footprints, we can _ that a dog passed by.
derive|to get from a source|Many English words _ from Latin.
deviate|to move away from the usual path|Pilots do not _ from the route without permission.
diligent|working hard and with care|A _ student reviews a little every day.
diminish|to make or become smaller|The noise will _ as we move away from the road.
distinct|clearly separate or different|The island has two _ seasons.
diverse|made up of many different kinds|The class is _, with students from ten provinces.
elaborate|to explain in more detail|Your answer is too short. Please _.
eliminate|to remove completely|Vaccines helped _ smallpox.
emphasize|to give special importance to|Use bold text to _ a key point.
empirical|based on observation or experiment|The claim needs _ evidence, not opinion.
enhance|to improve the quality of|Good lighting can _ a photograph.
estimate|a careful guess of an amount|My _ is that about 200 people came.
evaluate|to judge the worth of|Teachers _ projects using a rubric.
evident|plain and obvious|Her joy was _ from her smile.
explicit|stated clearly, leaving no doubt|The rules are _: no phones during the test.
feasible|possible to do in practice|Building a bridge here is _ but costly.
fluctuate|to keep rising and falling|Vegetable prices _ from week to week.
hypothesis|an idea to be tested|Our _ is that shade lowers the soil temperature.
implement|to put into action|The school will _ the new schedule in June.
imply|to suggest without saying directly|His silence seemed to _ that he agreed.
incentive|something that encourages an action|The discount is an _ to pay early.
inevitable|certain to happen|With no brakes, a crash was _.
infer|to conclude from clues|Readers _ the mood from the writer's choice of words.
inherent|existing as a natural part of|Risk is _ in mountain climbing.
initiate|to cause to begin|The mayor will _ the cleanup drive on Monday.
integrate|to combine into a whole|We _ maps and field data in one system.
interpret|to explain the meaning of|Doctors are trained to _ X-ray images.
justify|to give good reasons for|You must _ your answer with evidence.
meticulous|very careful about small details|The watchmaker is _ and checks every tiny gear.
mitigate|to make less harmful|Trees along the street help _ the heat.
modify|to change slightly|We had to _ the design to save space.
notion|a belief or vague idea|He had no _ of how late it was.
objective|not influenced by feelings|A judge must stay _ and look only at the facts.
obsolete|no longer used, out of date|Typewriters became _ when computers arrived.
omit|to leave out|Do not _ the units from your answer.
persist|to continue in spite of difficulty|If the pain and fever _, see a doctor.
plausible|seeming reasonable or likely|Heavy traffic is a _ excuse for being late.
precede|to come before|Dark clouds often _ a storm.
precise|exact in every detail|The recipe gives _ amounts in grams.
predominant|most common or strongest|Rice is the _ crop in the province.
preliminary|coming before the main part|The _ results look good, but testing continues.
prevalent|widespread at a certain time or place|Dengue is more _ in the rainy months.
profound|very deep or strongly felt|The book had a _ effect on her life.
redundant|repeating what is not needed|The phrase "free gift" is _.
refute|to prove wrong|New evidence may _ the old theory.
relevant|connected to the topic|Keep your questions _ to today's lesson.
reluctant|unwilling and hesitant|He was _ to speak in front of the crowd.
resilient|able to recover quickly|The town is _ and rebuilt within a year.
rigorous|thorough and strict|New medicines go through _ testing.
scrutiny|close and careful examination|The report came under _ after errors were found.
subsequent|coming later in time|The first test failed, but _ tests passed.
subtle|not obvious, hard to notice|There is a _ difference between the two greens.
sufficient|as much as is required|Is there _ evidence to support the claim?
tentative|not final, may still change|The date is _ until the venue is confirmed.
valid|based on sound reasoning or rules|Your ticket is _ until Friday.
`;

const EARTH = `
aquifer|rock or sand that stores water underground|The town's wells draw from an _ deep below.
arid|very dry, with little rain|Few crops grow in an _ climate.
atmosphere|the layer of gases around the planet|The _ protects us from harmful rays.
basin|land that drains to one river|All the rain in this _ flows to the Pampanga River.
bedrock|solid stone beneath the soil|The dam's foundation rests on _.
biodiversity|the variety of living things in a place|Clearing the forest reduces its _.
canopy|the top layer of a forest|Little sunlight passes through the _.
catchment|an area where rain is collected|Forest in the _ keeps the reservoir clean.
climate|the usual weather over many years|Weather changes daily, but _ is a long-term pattern.
condense|to turn from gas into liquid|Water vapor will _ on a cold glass.
confluence|the place where two rivers meet|The old town stands at the _ of two rivers.
conserve|to protect from waste or loss|Turn off the tap to _ water.
contaminate|to make dirty or unsafe|Leaking fuel can _ a well.
contour|a map line joining points of equal height|Each _ on the map marks a rise of 20 meters.
debris|scattered pieces left after destruction|The flood left mud and _ on the road.
delta|flat land built up at a river's mouth|Rice grows well on the river's _.
deposit|to drop and leave behind|Slow rivers _ sand and mud along their banks.
discharge|the volume of water a river carries per second|After the storm, the river's _ doubled.
drought|a long period without enough rain|The _ left the rice fields cracked.
ecosystem|living things and their surroundings|A coral reef is a rich _.
elevation|height above sea level|Baguio is cool because of its high _.
emission|a gas or substance released into the air|Every _ from the factory is measured.
erosion|the wearing away of land|Grass on the slope slows soil _.
estuary|where a river meets the tide|Crabs and young fish live in the _.
evacuate|to leave a dangerous place|Families were told to _ before the typhoon.
evaporate|to turn from liquid into vapor|Puddles _ quickly under the hot sun.
fertile|good for growing plants|Volcanic soil is often very _.
glacier|a slow-moving mass of ice|The _ has shrunk as the air has warmed.
groundwater|water held beneath the surface|Pumping too much _ can make the land sink.
habitat|the natural home of a plant or animal|Mangroves are a _ for young fish.
hazard|something that can cause harm|A landslide is a _ in steep areas.
humid|having a lot of moisture in the air|Clothes dry slowly on a _ day.
hydrology|the science of water on land|She studies _ to predict floods.
infiltrate|to soak slowly into the ground|Rain can _ sandy soil easily.
inundate|to cover with water|High tides _ the low streets near the bay.
irrigate|to supply crops with water|Farmers _ their fields from the canal.
landslide|a sudden fall of soil and rock down a slope|The heavy rain set off a _ on the hill.
latitude|distance north or south of the equator|Manila lies at a _ of about 14 degrees north.
levee|a wall of earth that holds back a river|The _ kept the river out of the town.
longitude|distance east or west of Greenwich|Local time depends on a place's _.
mangrove|a tree that grows in salty coastal mud|A belt of _ forest softens the waves.
monsoon|a seasonal wind that brings heavy rain|The southwest _ usually starts around June.
nutrient|a substance that helps living things grow|Nitrogen is a _ that plants need.
permeable|letting liquid pass through|Sand is _, but clay holds water back.
pollutant|a substance that dirties air or water|Lead is a dangerous _ in drinking water.
precipitation|rain, snow, sleet or hail|The gauge measures daily _ in millimeters.
reservoir|a lake where water is stored for use|The dam holds back a large _.
resolution|the level of detail in an image|At a higher _, single houses can be seen.
runoff|rain that flows over the land|Paved streets produce more _ than fields do.
salinity|the amount of salt in water|Seawater has a much higher _ than river water.
satellite|a machine that circles the planet|The _ takes a picture of Luzon every five days.
saturated|holding as much water as possible|The soil was _, so the rain had nowhere to go.
sediment|sand and mud carried by water|The dam traps _ that once reached the sea.
sensor|a device that detects and measures|The _ sends the water level every ten minutes.
spatial|relating to position and space|A map shows the _ pattern of rainfall.
sustainable|able to continue without running out|Fishing is _ when stocks have time to recover.
terrain|the shape and surface of the land|The truck is built for rough _.
topography|the hills, valleys and slopes of an area|The _ of the island decides where water flows.
tributary|a stream that flows into a larger river|The Marikina River is a _ of the Pasig River.
turbid|cloudy with stirred-up mud|After the storm, the river was brown and _.
`;

const parse = (text: string, topic: Topic): Entry[] =>
  text.trim().split('\n').map((line) => {
    const [word, meaning, sentence] = line.split('|');
    return { word, meaning, sentence, topic };
  });

export const BANK: Entry[] = [...parse(STUDY, 'study'), ...parse(EARTH, 'earth')];

// Words whose meanings are close enough to be mistaken for each other, so they are never in the same match.
const ALIKE = `
  adequate sufficient | apparent evident explicit | decline diminish | conclude deduce infer | assess evaluate analyze |
  accurate precise valid | basin catchment | terrain topography | aquifer groundwater | emission pollutant |
  constrain mitigate | adapt modify | crucial profound | distinct diverse contrast | rigorous meticulous diligent scrutiny |
  attribute inherent | permeable saturated | predominant prevalent | derive infer | precede preliminary subsequent |
  hypothesis notion estimate | delta estuary | infiltrate irrigate inundate | integrate compile | bias objective |
  arid drought | implement initiate | ambiguous tentative | plausible credible feasible | deposit sediment debris
`.split('|').map((group) => group.trim().split(/\s+/));

export const alike = (a: string, b: string) => ALIKE.some((group) => group.includes(a) && group.includes(b));
