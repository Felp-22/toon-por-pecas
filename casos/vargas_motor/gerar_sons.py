import json,os,urllib.request,sys
import sys; sys.path.insert(0, r"C:\Users\felip\OpenBot\Shared\elevenlabs"); from eleven import pedir  # portão do Orçamento
S={
 "roleta":("Casino prize wheel spinning with fast plastic clicks that gradually slow down and stop, clean, no music",3.4,False),
 "impacto":("Deep cinematic bass boom hit with short dark reverb tail, trailer impact",1.8,False),
 "vupt":("Quick short airy whoosh swoosh transition",0.6,False),
 "pop":("Soft cartoon pop, bubbly UI pop sound",0.5,False),
 "carimbo":("Heavy rubber stamp slammed hard onto paper on a wooden desk, single thud",0.8,False),
 "panelas":("Metal iron cooking pots and lids clanking as they are grabbed and carried away",1.6,False),
 "fogo":("Small wood fire crackling in a brick stove, steady",4.0,True),
 "vila":("Quiet rural village daytime ambience, chickens clucking, birds, distant rooster",4.0,True),
 "multidao":("Large crowd cheering and chanting at a political rally, indistinct voices",3.0,False),
 "contador":("Fast digital numbers counter ticking down quickly, mechanical counter clicks",2.0,False),
 "sino":("Single low somber temple bell toll, long decay",3.0,False),
 "tesoura":("Scissors snipping hair quickly, two sharp snips",0.9,False),
 "trem":("Old train whistle blowing at a station, with steam hiss",2.2,False),
 "vidro":("Glass dome placed down on a table, clear glass clink and ring",1.0,False),
 "motor":("Old truck engine starting and driving away on a dirt road",2.4,False),
 "aviao":("Airplane engine screaming as the plane dives and falls from the sky",2.4,False),
 "explosao":("Big explosion boom with debris, plane crash impact",2.2,False),
 "papel":("Pen quickly signing a signature on paper, scribble sound",1.4,False),
 "madeira":("Wooden doors smashed and broken with heavy blows, wood cracking",1.2,False),
 "grade":("Heavy iron jail cell door slamming shut with metallic clang",1.2,False),
 "aplausos":("Indoor audience of men applauding loudly and nervously in a hall, many hands clapping, no music",3.0,False),
 "isqueiro":("Metal lighter flick and flame ignition, then a puff of cigar smoke",1.2,False),
 "tiros":("Distant battlefield gunfire and muffled artillery explosions, war ambience",3.0,False),
 "estatica":("Old CRT television static noise hiss with a short channel switch click",1.5,False),
 "vaca":("A single cow mooing once in a farm field, clean, no music",1.6,False),
 "vento":("Cold winter wind howling over an empty snowy steppe, steady",4.0,True),
 "relogio":("Old mechanical wall clock ticking steadily in a quiet room",4.0,True),
 "choro":("Large crowd of people wailing and sobbing loudly in public mourning outdoors, many voices crying, no music",4.0,False),
 "sirene":("Long mournful city siren wailing steadily across a cold city, distant, no music",4.0,False),
 "porta":("Three firm knocks on a wooden apartment door at night, then the door creaks open",1.8,False),
 "aeroporto":("Busy airport terminal ambience, rolling suitcases and footsteps, soft announcement chime, indistinct voices, no music",4.0,True),
 "megafone":("A soldier shouting orders through a distorted loudspeaker megaphone in an empty city street, indistinct words, no music",3.0,False),
 "passos":("Huge crowd of people walking on a dirt road, many footsteps and shuffling, carts creaking, no voices, no music",4.0,True),
 "cochicho":("Three people whispering quietly and nervously, indistinct hushed voices, close, no music",2.5,False),
 "selva":("Dense tropical jungle ambience, insects, distant birds, leaves rustling, no music",4.0,True),
 "giz":("Chalk writing quickly on a school blackboard, scratching and tapping",1.6,False),
 "datilografia":("Old mechanical typewriter typing fast, keys clacking, carriage bell ding and return, close, no music",2.4,False),
 "helicoptero":("Helicopter starting up and taking off from a rooftop, rotor blades thumping louder, no music",3.0,False),
 "vaia":("Huge outdoor crowd booing and whistling loudly at a speaker in a city square, angry jeers, no music",3.0,False),
 "bebes":("Several newborn babies crying at the same time in a hospital nursery, no music",2.5,False),
 "demolicao":("Wrecking ball smashing an old brick building, walls crumbling and collapsing, debris falling, no music",2.4,False),
 "flash":("Several old press camera flashes and shutter clicks popping quickly at a party, no voices, no music",1.6,False),
 "sinoboxe":("Boxing ring bell ringing three times, clean, no crowd, no music",1.4,False),
 "gaveta":("Heavy wooden desk drawer slammed shut, then a small metal padlock clicking locked",1.4,False),
 "leao":("A single lion roaring once in the African savanna, clean, no music",2.0,False),
 "medalhas":("Many metal military medals clinking and jingling together on a uniform jacket, close, no music",1.4,False),
 "cachorro":("A small dog happily gnawing and crunching on a hard bone, close, no music",1.8,False),
 "guindaste":("Heavy construction crane motor whirring and steel cables creaking while lifting a heavy metal statue, no music",3.0,False),
 "cortina":("Heavy velvet theater curtain dropping quickly and thumping on a wooden stage floor, no music",1.2,False),
 "rolha":("Champagne bottle cork popping loudly, then fizzing bubbles pouring into a glass, close, no music",1.6,False),
 "fanfarra":("Short royal brass fanfare of trumpets announcing an emperor, triumphant, three seconds, no voices",3.0,False),
 "martelo":("Judge wooden gavel striking the sound block twice in a quiet courtroom, no voices, no music",1.2,False),
 "caixa":("Old mechanical cash register ka-ching with the drawer sliding open and coins rattling, no music",1.2,False),
 "jornal":("Old newspaper printing press running fast, paper sheets flapping, then a newspaper slapped onto a table, no music",2.0,False),
 "trilha":("Instrumental background music loop for a dark humorous history explainer: punchy hip hop drums, deep bass, plucked pizzicato strings and a tense minor melody, steady 95 bpm, no vocals",30.0,True),
}
nomes=sys.argv[1:] or list(S)
for n in nomes:
    if os.path.exists(f'sons/{n}.mp3'): continue
    t,d,loop=S[n]
    body={"text":t,"duration_seconds":d,"prompt_influence":0.5,"model_id":"eleven_text_to_sound_v2","loop":loop}
    
    try:
        open(f'sons/{n}.mp3','wb').write(pedir("/v1/sound-generation?output_format=mp3_44100_192", body, quem='Ditadores · vilaoxvilao', video='bokassa_v6', timeout=180)); print('ok',n)
    except urllib.error.HTTPError as e: print('ERRO',n,e.code,e.read()[:300])
