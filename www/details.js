// ghost: [strength EN, weakness/tell EN, strength CS, weakness/tell CS]
const INFO = {
'Aswang':['Gets faster after each kill.','Salt lines slow it down.','Po každém zabití zrychlí.','Zpomalují ho solné čáry.'],
'Banshee':['Breaks several windows or mirrors at once.','May wail during hunts; listen for breaking glass.','Rozbije víc oken či zrcadel najednou.','Může při lovu kvílet; poslouchej tříštění skla.'],
'Demon':['Hunts even at high team energy.','Crosses work from farther away and may float while burning.','Loví i při vysoké energii týmu.','Kříže účinkují na větší vzdálenost a při hoření se můžou vznášet.'],
'Doppelganger':['Fakes Ghost Orb and copies other ghosts’ abilities.','Four pieces of evidence including an orb give it away.','Předstírá Ghost Orb a napodobuje schopnosti jiných.','Prozradí ho čtyři důkazy včetně orbu.'],
'Dullahan':['Faster when it can see you.','Appears headless in photos. Break line of sight.','Zrychlí, když tě vidí.','Na fotkách nemá hlavu. Schovávej se z dohledu.'],
'Dybbuk':['Can throw corpses.','Lots of chatting may trigger hunts.','Umí házet mrtvoly.','Časté psaní do chatu může spustit lov.'],
'Entity':['Teleports itself and objects (smoke effect).','Rarely throws items.','Teleportuje sebe i předměty (kouř).','Zřídka hází věcmi.'],
'Ghoul':['Can hunt right after Spirit Box use.','Does not disable electronics while hunting.','Může lovit hned po použití Spirit Boxu.','Při lovu nevypíná elektroniku.'],
'Keres':['Targets the hunter with the lowest energy.','Feminine Spirit Box voice; slows with each kill.','Jde po lovci s nejnižší energií.','Ženský hlas ve Spirit Boxu; každým zabitím zpomalí.'],
'Leviathan':['Throws several objects at once.','Switches lights off by itself.','Hází víc předmětů najednou.','Sám zhasíná světla.'],
'Nightmare':['Causes auditory hallucinations.','Dislikes lit rooms.','Způsobuje sluchové halucinace.','Nemá rád osvětlené místnosti.'],
'Oni':['Very fast in hunts, many ghost events.','Very frequent appearances.','Při lovu velmi rychlý, hodně událostí.','Velmi často se zjevuje.'],
'Phantom':['Very fast, blinks slowly while hunting.','Hunts less when several players can see it.','Velmi rychlý, při lovu pomalu bliká.','Méně loví, když ho vidí víc hráčů.'],
'Revenant':['Very short cooldown between hunts.','Stops for a while after a kill.','Velmi krátká pauza mezi lovy.','Po zabití na chvíli přestane.'],
'Shadow':['Faster in the dark.','Slow and less active in lit rooms.','Ve tmě rychlejší.','Ve světle pomalý a méně aktivní.'],
'Siren':['Slows hunters who look at it.','Female model; may hum on the Spirit Box.','Zpomaluje lovce, kteří ho vidí.','Ženský model; ve Spirit Boxu může broukat.'],
'Specter':['Throws items often.','Rarely leaves its room outside hunts.','Často hází věcmi.','Mimo lov málokdy opouští místnost.'],
'Spirit':['Can turn flames blue.','No special hunt bonuses.','Umí zbarvit plameny modře.','Při lovu nemá žádné bonusy.'],
'The Wisp':['Walks through fire lines, relights candles.','Hunts start only in its room.','Projde ohnivou čárou, zapaluje svíčky.','Lov začíná jen v jeho místnosti.'],
'Umbra':['Silent footsteps.','Slows in well lit rooms.','Tiché kroky.','Ve světle zpomalí.'],
'Vex':['Walks through walls while hunting.','Does not show on LIDAR.','Při lovu prochází zdmi.','Není vidět na LIDARu.'],
'Wraith':['Drains hunter energy.','Does not disturb salt lines.','Vysává energii lovců.','Nerozruší solné čáry.'],
'Wretch':['Hunts more often.','Prefers groups.','Loví častěji.','Cílí hlavně na skupiny.']
};
// evidence: [EN, CS]
const HOWTO = {
emf:['EMF Reader: all five lights, including the red one.','EMF Reader: musí svítit všech pět světel včetně červeného.'],
box:['Spirit Box in the ghost room, lights off. Ask in text chat.','Spirit Box v místnosti ducha, zhasnuto. Ptej se textovým chatem.'],
freeze:['Thermometer below 0 °C (32 °F).','Teploměr pod 0 °C.'],
orb:['Watch the room through a video camera.','Sleduj místnost přes videokameru.'],
prints:['Blacklight on doors, windows and salt.','Blacklight na dveře, okna a sůl.'],
laser:['Laser Projector in the room, watch for a silhouette.','Laser Projector v místnosti, sleduj siluetu.'],
ins:['Leave the Spirit Book in the favorite room.','Nech Spirit Book v oblíbené místnosti.'],
wither:['Flower Pot in the room; the plant wilts.','Flower Pot v místnosti; rostlina zvadne.']
};