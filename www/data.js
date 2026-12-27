const EVIDENCE = {
 "emf": {
  "en": "EMF Level 5",
  "cs": "EMF úroveň 5"
 },
 "box": {
  "en": "Spirit Box",
  "cs": "Spirit Box"
 },
 "freeze": {
  "en": "Freezing Temperatures",
  "cs": "Mrazivé teploty"
 },
 "orb": {
  "en": "Ghost Orb",
  "cs": "Ghost Orb"
 },
 "prints": {
  "en": "Prints",
  "cs": "Otisky"
 },
 "laser": {
  "en": "Laser Projector",
  "cs": "Laserový projektor"
 },
 "ins": {
  "en": "Inscription",
  "cs": "Nápis v knize"
 },
 "wither": {
  "en": "Wither",
  "cs": "Uvadání"
 }
};
const GHOSTS = [{"name": "Aswang", "ev": ["emf", "ins", "wither"]}, {"name": "Banshee", "ev": ["freeze", "orb", "prints"]}, {"name": "Demon", "ev": ["emf", "freeze", "prints"]}, {"name": "Doppelganger", "ev": ["freeze", "ins", "box"], "fake": ["orb"]}, {"name": "Dullahan", "ev": ["freeze", "laser", "wither"]}, {"name": "Dybbuk", "ev": ["freeze", "prints", "wither"]}, {"name": "Entity", "ev": ["prints", "laser", "box"]}, {"name": "Ghoul", "ev": ["freeze", "orb", "box"]}, {"name": "Keres", "ev": ["prints", "box", "wither"]}, {"name": "Leviathan", "ev": ["ins", "prints", "orb"]}, {"name": "Nightmare", "ev": ["emf", "orb", "box"]}, {"name": "Oni", "ev": ["freeze", "laser", "box"]}, {"name": "Phantom", "ev": ["emf", "prints", "orb"]}, {"name": "Ravager", "ev": ["emf", "ins", "box"]}, {"name": "Revenant", "ev": ["emf", "freeze", "ins"]}, {"name": "Shadow", "ev": ["emf", "ins", "laser"]}, {"name": "Siren", "ev": ["emf", "box", "wither"]}, {"name": "Specter", "ev": ["emf", "freeze", "laser"]}, {"name": "Spirit", "ev": ["ins", "prints", "box"]}, {"name": "The Wisp", "ev": ["laser", "orb", "wither"]}, {"name": "Umbra", "ev": ["prints", "orb", "laser"]}, {"name": "Vesper", "ev": ["ins", "prints", "wither"]}, {"name": "Vex", "ev": ["freeze", "orb", "wither"]}, {"name": "Wraith", "ev": ["emf", "laser", "box"]}, {"name": "Wretch", "ev": ["ins", "orb", "laser"]}];
