// Hard-coded demo data. There is no backend: everything lives in memory.

export const VOLUNTEERS = [
  { id: 'c', name: 'Leena', role: 'Coordinator', medTrained: true, driver: false },
  { id: 's', name: 'Mikko', role: 'Student volunteer', medTrained: true, driver: false },
  { id: 'r', name: 'Pirkko', role: 'Retired volunteer', medTrained: true, driver: false },
  { id: 'd', name: 'Juha', role: 'Volunteer driver', medTrained: false, driver: true },
  { id: 'n', name: 'Sara', role: 'New volunteer', medTrained: false, driver: false },
];

export const CATS = {
  miro: { name: 'Miro', note: 'Bites when picked up. Use the towel.' },
  patka: { name: 'Pätkä', note: 'Medicine at 18:00, half a tablet in wet food.' },
  luna: { name: 'Luna', note: 'Shy. Feed her last, in the quiet room.' },
  otto: { name: 'Otto', note: 'Vaccination check-up. Use the blue carrier.' },
};

// type: morning | evening | adoption | vet
export const INITIAL_SHIFTS = [
  { id: 'mon-am', day: 'Mon 14 Dec', type: 'morning', time: '07:00–10:00', capacity: 2, people: ['r', 's'], cats: ['miro', 'luna'] },
  { id: 'mon-pm', day: 'Mon 14 Dec', type: 'evening', time: '17:00–19:00', capacity: 2, people: ['s'], cats: ['patka'], medication: true },
  { id: 'tue-am', day: 'Tue 15 Dec', type: 'morning', time: '07:00–10:00', capacity: 2, people: ['r'], cats: ['miro', 'luna'] },
  { id: 'tue-pm', day: 'Tue 15 Dec', type: 'evening', time: '17:00–19:00', capacity: 2, people: [], cats: ['patka'], medication: true },
  {
    id: 'wed-vet', day: 'Wed 16 Dec', type: 'vet', time: '10:30', capacity: 1, people: ['d'], cats: ['otto'], driverOnly: true,
    vet: { cat: 'Otto', carrier: 'Blue carrier, shelf 2', clinic: 'Kuopio Animal Clinic', address: 'Puijonkatu 12, Kuopio', phone: '017 123 4567' },
  },
  { id: 'wed-am', day: 'Wed 16 Dec', type: 'morning', time: '07:00–10:00', capacity: 2, people: [], cats: ['miro', 'luna'] },
  { id: 'wed-pm', day: 'Wed 16 Dec', type: 'evening', time: '17:00–19:00', capacity: 2, people: ['c', 's'], cats: ['patka'], medication: true },
  { id: 'thu-am', day: 'Thu 17 Dec', type: 'morning', time: '07:00–10:00', capacity: 2, people: ['n'], cats: ['miro', 'luna'] },
  { id: 'thu-pm', day: 'Thu 17 Dec', type: 'evening', time: '17:00–19:00', capacity: 2, people: ['r'], cats: ['patka'], medication: true, swapOffered: 'r' },
  { id: 'sat-ad', day: 'Sat 19 Dec', type: 'adoption', time: '12:00–15:00', capacity: 2, people: ['c'], cats: ['luna'] },
  { id: 'sun-ad', day: 'Sun 20 Dec', type: 'adoption', time: '12:00–15:00', capacity: 2, people: [], cats: ['luna', 'miro'] },
];

export const TYPE_LABEL = {
  morning: 'Morning feeding and cleaning',
  evening: 'Evening feeding',
  adoption: 'Adoption visits',
  vet: 'Vet trip by car',
};

// The demo "today" is Sunday 13 Dec 2026, so Monday and Tuesday are within 48 hours.
export const URGENT_DAYS = ['Mon 14 Dec', 'Tue 15 Dec'];
