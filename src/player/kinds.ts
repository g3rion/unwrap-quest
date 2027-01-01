import { norm } from '../shared/text.ts';
// Words more exact than a prompt needs, and the everyday word for them. An answer from here counts as the first of
// those words that the prompt knows, so a mako is a shark and a stetson is a hat.
const LIST = `
Shark: mako, thresher, wobbegong, nurse, porbeagle, megamouth, cookiecutter, blacktip, lemon shark, blue shark
Whale: fin whale, bowhead, sei whale, right whale, gray whale, cachalot, beaked whale, rorqual
Dolphin: spinner, pilot whale, vaquita
Octopus: cephalopod, argonaut
Fish: carp, trout, tilapia, catfish, pike, perch, zander, goby, guppy, blenny, damselfish, tarpon, wahoo, mahi mahi, dorado, barramundi, piranha, tetra, betta, koi, goldfish, betta fish, sculpin, sprat, whiting, dogfish, arowana
Crab: coconut crab, snow crab, fiddler crab, crustacean
Shrimp: krill, scampi, mantis shrimp, amano
Lobster: langouste, yabby, crawfish
Clam: geoduck, razor clam, quahog, bivalve, mollusc, mollusk, shellfish
Seagull: herring gull, tern, puffin, frigatebird, petrel, gannet, booby, sea bird, seabird
Penguin: emperor penguin, gentoo, adelie, macaroni penguin, rockhopper
Turtle: hawksbill, ridley, terrapin
Oak: holm, sessile oak, bur oak, acorn tree
Pine: bristlecone, stone pine, mugo, conifer, evergreen
Fir: noble fir, nordmann, balsam
Maple: sycamore maple, box elder, acer
Birch: betula, himalayan birch
Palm: royal palm, oil palm, areca
Acacia: wattle
Apple: crab apple, granny smith, gala, fuji, golden delicious, pink lady
Orange: clementine, mandarin, tangerine, satsuma, bergamot, citrus, grapefruit, pomelo, yuzu, kumquat
Rose: floribunda, tea rose, rosebush, dog rose
Daisy: marguerite, shasta daisy, bellis
Lily: stargazer, easter lily
Orchid: phalaenopsis, cymbidium, vanda, dendrobium
Cactus: saguaro, prickly pear, succulent
Mushrooms, Mushroom: oyster mushroom, enoki, portabella, cremini, morel, morels, truffle, truffles, bolete, boletus, king oyster, chestnut mushroom, puffball, fungi, fungus
Lettuce: cos lettuce, butterhead, little gem, lollo rosso, salad, mixed leaves
Potato: king edward, russet, maris piper, spud, spuds, tater, fingerling, jersey royal
Tomato sauce, Tomato: san marino, plum tomato, beefsteak tomato, roma, tomato puree, tomato paste, sugo
Jalapeños, Jalapeño, Chilli, Peppers, Pepper: habanero, serrano, poblano, scotch bonnet, ghost pepper, birds eye chilli, carolina reaper, padron, chipotle, piri piri, pepperoncini, banana pepper, ancho, tabasco
Pumpkin: hokkaido, kabocha, acorn squash, gourd, red kuri
Beans, Bean, Broad beans, Kidney beans: pinto, haricot, cannellini, butter bean, butter beans, mung bean, lima bean, lima beans, black eyed peas, navy bean
Cabbage: pointed cabbage, sauerkraut
Onion: vidalia, pearl onion, silverskin
Cheese: gloucester, comte, emmental, emmentaler, manchego, feta, ricotta, gruyere, halloumi, blue cheese, cottage cheese, cream cheese, parmesan, edam, swiss cheese, burrata, taleggio, mascarpone, asiago, scamorza
Ham: prosciutto cotto, culatello, serrano ham, iberico, black forest ham, gammon
Sausage: bratwurst, kielbasa, merguez, nduja, chipolata, frankfurter, andouille, boudin, kabanos, krakowska, wurst, cervelat, saveloy
Salami: soppressata, finocchiona, milano, summer sausage, ventricina
Beef: brisket, sirloin, ribeye, wagyu, bolognese, veal, chili con carne
Chicken: chicken breast, chicken wings, tikka, bbq chicken, poultry
Tuna: bluefin, skipjack, albacore, yellowfin, bonito
Hat: fez, stetson, sombrero, trilby, boater, pork pie hat, panama hat, sun hat, bucket hat, homburg, derby, deerstalker, bonnet, headgear, straw hat, newsboy cap, flat cap, trapper hat, toque, tam
Shoes, Shoe: loafers, brogues, oxfords, stilettos, moccasins, espadrilles, clogs, mules, plimsolls, platforms, ballet flats, wedges, kitten heels, cleats, footwear, mary janes, derbies, tap shoes, pumps, football boots, slingbacks
Boots: chelsea boots, ankle boots, combat boots, uggs, ugg boots, cowboy boots, dr martens, moon boots, thigh highs, galoshes
Dress: shift dress, wrap dress, cocktail dress, cheongsam, qipao, pinafore, frock, abaya, muumuu, prom dress
Skirt: pencil skirt, pleated skirt, midi skirt, maxi skirt, sarafan, skort, miniskirt
Trousers: slacks, bell bottoms, flares, khakis, jodhpurs, corduroys, cords, palazzo pants, breeches, chaps, plus fours, knickerbockers, bloomers, harem pants, lederhosen
Jeans: mom jeans, bootcut jeans, levis, jorts, baggy jeans
Coat: peacoat, pea coat, mackintosh, mac, greatcoat, ulster, topcoat, frock coat, car coat, chesterfield
Jacket: bolero jacket, harrington, varsity jacket, letterman jacket, field jacket, safari jacket, ski jacket, biker jacket, donkey jacket, shacket, gore tex
Jumper: cardigan, turtleneck sweater, aran, christmas jumper, knitwear, twinset, fair isle, vneck, v neck
Shirt: hawaiian shirt, oxford shirt, dashiki, guayabera, tunic, lumberjack shirt, plaid shirt, rugby shirt, vyshyvanka
T-shirt: muscle shirt, band shirt, tee shirt, long sleeve, raglan
Scarf: foulard, neckerchief, ascot, cravat, muffler, infinity scarf, boa
Underwear: boxer briefs, y fronts, jockstrap, g string, long underwear, undershirt, slip, bustier, girdle, negligee, basque, undies, pants
Socks: ankle socks, knee socks, bobby socks, football socks
Swimsuit: speedos, one piece, tankini, monokini, board shorts, burkini
Violin: stradivarius, stradivari, baroque violin
Guitar: stratocaster, telecaster, les paul, electric guitar, fender, gibson, flying v, flamenco guitar
Drums, Drum: bongo, djembe, tabla, hi hat, kick drum, floor tom, tom tom, tom toms, taiko, side drum
Flute: fife, panpipes, pan pipes, tin whistle, ocarina, penny whistle, bass flute
Trumpet: bugle, piccolo trumpet, pocket trumpet
Saxophone: alto sax, tenor sax, baritone sax, soprano sax, sax
Clarinet: bass clarinet, contrabass clarinet
Piano: steinway, baby grand, pianoforte, player piano
Organ: hammond organ, hammond, harmonium
Sofa: futon, daybed, day bed, chaise, davenport, sofa bed, couch bed, sleeper sofa, recliner sofa
Armchair: recliner, la z boy, rocking armchair, club chair, egg chair, papasan, easy chair, lounge chair
Chair: eames chair, camping chair, throne, windsor chair, plastic chair, garden chair, beach chair, adirondack
Table: trestle table, drop leaf table, gateleg table, console table, round table, picnic table, dining table, dinner table, glass table
Bed: canopy bed, sleigh bed, trundle bed, queen size bed, king size bed, mattress, bedstead, cot, toddler bed, loft bed
Wardrobe: built in wardrobe, ikea pax, pax, closet
Shelf: ikea billy, billy bookcase, corner shelf, floating shelf, spice rack
Stool: footstool, step stool, piano stool
Cupboard: kitchen cabinet, medicine cabinet, filing cabinet, linen cupboard, china cabinet, larder
Phone: samsung, galaxy, android phone, nokia, pixel, blackberry, android, samsung galaxy
Lipstick: lip crayon, lippy
Perfume: eau de toilette, cologne, chanel no 5, eau de parfum, aftershave
Sunglasses: aviators, ray bans, wayfarers, shades, spectacles, reading glasses
Chewing gum: mints, tic tac, tic tacs, bubble gum, bubblegum, orbit, wrigleys
Painkillers: advil, tylenol, nurofen, panadol, aleve, antihistamine, pills, pill, medication, meds
Snack: haribo, snickers, mars bar, kitkat, twix, sweets, sweet, dried fruit, raisins, popcorn, almonds
Money: dollars, euros, pounds, wad of cash, coin, notes, note, bills, banknote
Pen: fountain pen, bic, highlighter, felt tip, sharpie, gel pen
Hammer: jackhammer, tack hammer, lump hammer, warhammer, gavel
Screwdriver: philips, phillips, torx screwdriver, pozidriv
Pliers: locking pliers, vise grips, mole grips, circlip pliers, water pump pliers, channel locks, tongs
Saw: hand saw, bow saw, coping saw, tenon saw, reciprocating saw, band saw, bandsaw, table saw, fretsaw, mitre saw
Spanner: combination spanner, ring spanner, box spanner, open ended spanner
Drill: impact drill, hammer drill, dewalt, makita, hand drill
Axe: tomahawk
Knife: switchblade, carving knife, pocket knife, penknife, exacto knife, scalpel
Glue: araldite, epoxy, pritt stick, gorilla glue, pva, adhesive
Oven: gas oven, aga, convection oven, fan oven
Coffee machine: percolator, coffee percolator, delonghi, moka pot, tassimo, keurig, dolce gusto
Blender: nutribullet, vitamix
Car: saloon, sedan, hatchback, estate car, coupe, cabriolet, sports car, roadster, hybrid, tesla, ferrari, station wagon, racing car, race car, police car, hearse
Bus: omnibus, articulated bus, night bus, tour bus, trolley bus
Train: freight train, tgv, shinkansen, eurostar, commuter train, light rail, railcar, orient express, overground
Plane, Airplane: concorde, boeing, airbus, biplane, fighter jet, cessna, airliner, jumbo jet, aircraft, propeller plane
Bicycle, Bike: mountain bike, penny farthing, racing bike, city bike, cargo bike, bmx, ebike, electric bike, push bike, road bike
Motorbike: harley, harley davidson, chopper bike, dirt bike, trike
Boat: dinghy, fishing boat, trawler, narrowboat, dhow, junk, rowboat, lifeboat, punt, houseboat, longship, airboat, banana boat, schooner, tugboat, tug
Ship: galleon, frigate, tanker, oil tanker, titanic, warship, aircraft carrier, clipper, liner, battleship
Horse: stallion, mare, shire horse, mustang, zebra, horseback
Truck, Lorry: articulated lorry, semi, juggernaut, dump truck, garbage truck, tow truck, monster truck, dumper, tanker truck
Taxi: black cab, bolt, lyft, water taxi, minicab
Hot air balloon: montgolfier
Labrador: chocolate labrador, yellow labrador, chocolate lab, golden lab
Poodle: miniature poodle, french poodle
Dachshund: miniature dachshund, long haired dachshund
Virus: stuxnet, melissa, iloveyou, computer virus, cih
Worm: conficker, morris worm, blaster, slammer
Ransomware: wannacry, petya, notpetya, locky, cryptolocker, ryuk, lockbit, darkside
Trojan: zeus, emotet, trickbot
Spyware: pegasus, finfisher
Botnet: mirai
Phishing: phishing email, phishing mail, fake email, nigerian prince
DDoS: denial of service, dos attack, distributed denial of service, dns amplification
Vampire: count dracula, count orlok, strigoi, upir
Fairy: tinkerbell, tinker bell, sprite, fay, faerie, will o the wisp
Ghost: casper, spectre, specter, wraith, apparition, spook, shade
Dragon: smaug, wyrm, fafnir, drake, amphiptere, lindworm, hydra
Dwarf: gimli, duergar
Elf: dark elf, light elf, legolas
Giant: jotunn, jotun, goliath, colossus, nephilim, ettin
Werewolf: wolfman, werebear, were wolf, loup garou
Zombie: revenant, walking dead, undead
Demon: lucifer, satan, beelzebub, asmodeus, balrog, baphomet
Knight: sir lancelot, lancelot, chevalier, crusader knight, paladin
King: king arthur, monarch, king richard, ruler
Soldier: footman, infantryman, halberdier, cavalryman, foot soldier, warrior, swordsman
Merchant: draper, grocer, wool merchant, pedlar, peddler, hawker, salesman, seller, vendor, trader
Peasant: farmer, villager, ploughman, farmhand, villein, commoner, serf
Healer: barber surgeon, surgeon, herbalist, leech, wise woman
Jester: court fool, clown, joker
Monk: brother, benedictine, franciscan, novice, dominican, cistercian
Priest: vicar, parson, cleric, clergyman, curate, deacon
Servant: page boy, handmaid, scullion, housekeeper, errand boy, valet, scullery maid
Carpenter: joiner, cabinet maker, woodworker
Mason, Stonemason: bricklayer, stone cutter
Innkeeper: tavern keeper, barmaid, landlord, publican, barkeeper, bartender, tavern owner
Heart: cardiac muscle, myocardium
Brain: cortex, cerebral cortex, frontal lobe, amygdala, cerebrum, grey matter
Bone: tibia, fibula, humerus, radius, ulna, spine, vertebra, clavicle, scapula, sternum, collarbone, ribcage, rib cage, patella, spinal cord, backbone, jaw
Large intestine, Intestine, Intestines: bowel, bowels, gut, guts, large bowel
Eye: cornea, iris, pupil, eyeball
Kidney, Kidneys: renal gland, nephron
Lung, Lungs: alveoli, alveolus
Vein: vena cava, jugular, jugular vein, capillary, capillaries
Skin: epidermis, dermis
Teeth: molar, incisor, canine
Football: soccer ball, futbol, association football, calcio, five a side, 5 a side, seven a side
Basketball: hoops, slam dunk contest, nba
Hockey, Field hockey: inline hockey, floor hockey
Rugby: rugby union, touch rugby, tag rugby, rugby 7s
Volleyball: snow volley
Cycling: keirin, madison, velodrome cycling, bike racing, road race, cycle racing, omnium
Swimming: medley, freestyle, crawl, front crawl, butterfly stroke
Boxing: pugilism, boxing match
Skiing: moguls skiing, ski racing, backcountry skiing, off piste skiing, skiing downhill, skijumping
Ski jumping: ski jump, ski jumps
Sledding, Sledging: sleigh ride, bum boarding, toboggan
Squat: pistol squat, split squat, bulgarian split squat, goblet squat, front squat, back squat, hack squat, squat jump
Deadlift: romanian deadlift, rdl, stiff leg deadlift, conventional deadlift
Bench press: incline bench press, incline press, flat bench, chest press machine
Push-up: press up, pressup, press ups, knee push up, clap push up
Pull-up: chin up, chinup, muscle up
Bicep curl: hammer curl, preacher curl, curls, curl, zottman curl
Crunch: crunches, reverse crunch, sit up
Calf raise: calf raises, seated calf raise, donkey calf raise
Mascara: lash serum, eyelash tint
Eyeshadow: eye shadow, naked palette
Lip balm: labello, carmex, blistex, nivea, burts bees
Nail polish: gel polish, shellac, base coat, top coat
`;
const KIND = new Map<string, string[]>();
for (const l of LIST.trim().split('\n')) {
  const [to, from] = l.split(': ');
  for (const x of from.split(', ')) KIND.set(norm(x), [...(KIND.get(norm(x)) ?? []), ...to.split(', ').map(norm)]);
}
export const kinds = (g: string) => KIND.get(norm(g)) ?? [];
