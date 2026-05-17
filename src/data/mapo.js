export const resourceDefinitions = {
  food: { label: "Food" },
  water: { label: "Water" },
  power: { label: "Power" },
  materials: { label: "Materials" },
  trust: { label: "Trust" },
  medical: { label: "Medical Supplies" },
  fuel: { label: "Fuel" },
  data: { label: "Data" },
};

export const buildingDefinitions = {
  "temporary-housing": {
    label: "Temporary housing",
    category: "housing",
    cost: { materials: 20 },
    workers: { citizens: 5 },
    effects: { capacity: 80 },
    powerUse: 0,
  },
  "water-plant": {
    label: "Water plant",
    category: "water",
    cost: { materials: 60 },
    workers: { technicians: 3 },
    outputs: { water: 120 },
    powerUse: 15,
  },
  "diesel-generator": {
    label: "Diesel generator",
    category: "power",
    cost: { materials: 40 },
    workers: {},
    outputs: { power: 50 },
    upkeep: { fuel: 10 },
    powerUse: 0,
  },
  "ration-station": {
    label: "Ration station",
    category: "food",
    cost: { materials: 25 },
    workers: { citizens: 4 },
    outputs: { food: 15 },
    powerUse: 0,
  },
  "emergency-clinic": {
    label: "Emergency clinic",
    category: "medical",
    cost: { materials: 35 },
    workers: { medics: 2 },
    effects: { diseaseRisk: -1 },
    powerUse: 5,
  },
  "security-post": {
    label: "Security post",
    category: "security",
    cost: { materials: 25 },
    workers: { guards: 3 },
    effects: { crimeRisk: -1, fear: 1 },
    powerUse: 0,
  },
};

export const policyDefinitions = {
  "equal-rationing": {
    label: "Equal rationing",
    domain: "rationing",
    cooldownDays: 3,
    effects: {
      productivity: 1,
      citizenDissatisfaction: -2,
      trust: 2,
    },
  },
  "worker-first-rationing": {
    label: "Worker-first rationing",
    domain: "rationing",
    cooldownDays: 3,
    effects: {
      productivity: 1.15,
      citizenDissatisfaction: 8,
      trust: -3,
    },
  },
  "citizen-patrol": {
    label: "Citizen patrol",
    domain: "security",
    cooldownDays: 3,
    effects: {
      trust: 2,
      security: 1,
    },
  },
  "armed-guards": {
    label: "Armed guards",
    domain: "security",
    cooldownDays: 3,
    effects: {
      trust: -2,
      security: 2,
      fear: 2,
    },
  },
  "voluntary-screening": {
    label: "Voluntary screening",
    domain: "medical",
    cooldownDays: 3,
    effects: {
      trust: 1,
      diseaseRisk: -1,
    },
  },
};

export const eventDefinitions = {
  "first-blackout": {
    label: "First blackout",
    trigger: "power-demand-exceeds-supply",
    options: {
      "hospital-priority": {
        label: "Hospital priority",
        effects: { trust: -3, diseaseRisk: -1 },
        log: "Hospital priority kept clinics online during the first blackout.",
      },
      "water-priority": {
        label: "Water priority",
        effects: { trust: -4, diseaseRisk: 1 },
        log: "Water priority protected treatment pumps during the first blackout.",
      },
      "rolling-blackout": {
        label: "Rolling blackout",
        effects: { trust: -2 },
        log: "Rolling blackout spread the shortage across Mapo.",
      },
    },
  },
};

export const initialMapoState = {
  version: 1,
  campaignId: "mapo-prototype",
  difficulty: "normal",
  time: { day: 1, hour: 8, speed: 0, paused: true, pauseReason: "start" },
  resources: {
    food: { stock: 300, capacity: 500, quality: 1, producedPerDay: 0, consumedPerDay: 42, lastDelta: 0 },
    water: { stock: 180, capacity: 400, quality: 1, producedPerDay: 0, consumedPerDay: 105, lastDelta: 0 },
    power: { stock: 0, capacity: 0, quality: 1, producedPerDay: 0, consumedPerDay: 0, lastDelta: 0 },
    materials: { stock: 160, capacity: 300, quality: 1, producedPerDay: 0, consumedPerDay: 0, lastDelta: 0 },
    trust: { stock: 50, capacity: 100, quality: 1, producedPerDay: 0, consumedPerDay: 0, lastDelta: 0 },
    medical: { stock: 40, capacity: 100, quality: 1, producedPerDay: 0, consumedPerDay: 0, lastDelta: 0 },
    fuel: { stock: 80, capacity: 120, quality: 1, producedPerDay: 0, consumedPerDay: 0, lastDelta: 0 },
    data: { stock: 10, capacity: 50, quality: 1, producedPerDay: 0, consumedPerDay: 0, lastDelta: 0 },
  },
  districts: {
    mapo: {
      id: "mapo",
      name: "Mapo Temporary Base",
      unlocked: true,
      stability: 35,
      pollution: 20,
      connections: [],
    },
  },
  populationCapacity: 420,
  facilities: [],
  population: {
    citizens: { label: "Citizens", count: 420, morale: 45, health: 70, assigned: 0, dissatisfaction: 0 },
    technicians: { label: "Technicians", count: 18, morale: 50, health: 75, assigned: 0, dissatisfaction: 0 },
    medics: { label: "Medical staff", count: 8, morale: 50, health: 80, assigned: 0, dissatisfaction: 0 },
    guards: { label: "Guards", count: 12, morale: 50, health: 75, assigned: 0, dissatisfaction: 0 },
    refugees: { label: "Refugees", count: 0, morale: 40, health: 60, assigned: 0, dissatisfaction: 0 },
  },
  policies: {
    active: {},
    cooldowns: {},
    tendency: { democratic: 0, control: 0, ecological: 0, technocratic: 0 },
  },
  modifiers: { productivity: 1, security: 0, fear: 0 },
  risks: { disease: 0, death: 0, crime: 0 },
  events: { seen: [], pending: [], activeEventId: null, choices: {} },
  reports: [],
  log: [],
};
