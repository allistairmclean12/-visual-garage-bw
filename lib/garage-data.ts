export type CarZoneId =
  | "engine"
  | "brakes"
  | "suspension"
  | "electrical"
  | "cooling"
  | "transmission"
  | "exhaust";

export type RepairOption = {
  id: string;
  zone: CarZoneId;
  title: string;
  partSpec: string;
  estMinutes: number;
  priceBwp: number;
};

export type SymptomPreset = {
  id: string;
  label: string;
  description: string;
  zone: CarZoneId;
  recommendedRepairIds: string[];
};

export type CarZoneInfo = {
  id: CarZoneId;
  name: string;
  shortLabel: string;
  x: number;
  y: number;
  summary: string;
};

export const CAR_MAKES_AND_MODELS: Record<string, string[]> = {
  Toyota: [
    "Hilux 2.4 / 2.8 GD-6",
    "Fortuner",
    "Corolla / Quest",
    "Vitz / Yaris",
    "RunX / Allex",
    "RAV4",
    "Land Cruiser Prado / 200 / 300",
    "Quantum / HiAce",
    "Avanza / Rumion",
  ],
  Volkswagen: [
    "Polo Vivo",
    "Polo TSI / GTI",
    "Golf 6 / 7 / 8",
    "Amarok",
    "Tiguan",
    "T-Cross",
    "Caddy / Transporter",
  ],
  Honda: ["Fit / Jazz", "Civic", "CR-V", "HR-V", "Ballade"],
  Mazda: ["Demio / Mazda2", "Mazda3 / Axela", "CX-5", "CX-3", "BT-50"],
  Nissan: [
    "NP200",
    "NP300 Hardbody",
    "Navara",
    "X-Trail",
    "Qashqai",
    "Tiida / Almera",
    "March / Micra",
  ],
  Ford: ["Ranger", "Everest", "Fiesta", "EcoSport", "Focus", "Figo"],
  "Mercedes-Benz": ["C-Class", "E-Class", "GLC / GLE", "A-Class", "Sprinter / Vito"],
  BMW: ["3 Series (320i / 320d)", "1 Series", "5 Series", "X3", "X5"],
  Isuzu: ["D-Max", "KB 250 / 300", "MU-X"],
  Hyundai: ["Grand i10", "i20", "Tucson", "Creta", "H-1"],
  Kia: ["Picanto", "Rio", "Sportage", "Seltos"],
  Mitsubishi: ["Triton", "Pajero / Pajero Sport", "ASX / Outlander"],
  Subaru: ["Forester", "Impreza / XV", "Outback"],
  Suzuki: ["Swift", "Jimny", "Vitara / Fronx", "Ertiga"],
  "Other / Custom": ["Specify Custom Model"],
};

export const CALL_OUT_FEE_BWP = 250;

export const PAYMENT_CHANNELS = [
  {
    id: "orange-money",
    name: "Orange Money",
    ussd: "*145#",
    merchantCode: "MERCHANT CODE: 482910 (VisualGarage BW)",
    instructions: "Dial *145# → Pay Merchant → Enter Code 482910 → Enter Amount & Reference",
  },
  {
    id: "myzaka",
    name: "Mascom MyZaka",
    ussd: "*167#",
    merchantCode: "TILL NUMBER: 719042 (VisualGarage BW)",
    instructions: "Dial *167# → Pay Bill / Till → Enter 719042 → Enter Amount & Reference",
  },
  {
    id: "smega",
    name: "BTC Smega",
    ussd: "*173#",
    merchantCode: "MERCHANT ID: 309184 (VisualGarage BW)",
    instructions: "Dial *173# → Merchant Payment → Enter 309184 → Enter Amount & Reference",
  },
  {
    id: "instant-eft",
    name: "Instant EFT (FNB / Absa / Stanbic / Stanchart)",
    ussd: "Instant Clearing",
    merchantCode: "FNB Botswana · Acc: 62891044219 · Branch: 282267 (Gaborone Main)",
    instructions: "Use your Quote ID (e.g. VG-XXXX) as beneficiary reference for instant dispatch.",
  },
];

export const CAR_ZONES: CarZoneInfo[] = [
  {
    id: "engine",
    name: "Engine Bay & Service",
    shortLabel: "Engine",
    x: 23,
    y: 44,
    summary: "Oil & filter service, timing belts, spark plugs, injectors, and OBD-II fault scanning.",
  },
  {
    id: "cooling",
    name: "Cooling & Aircon System",
    shortLabel: "Cooling & AC",
    x: 14,
    y: 53,
    summary: "Radiator pressure test, water pump, thermostat, coolant flush, and AC gas recharge.",
  },
  {
    id: "electrical",
    name: "Battery, Starter & Alternator",
    shortLabel: "Electrical",
    x: 31,
    y: 36,
    summary: "12V battery load test, alternator charging output, starter motor, and wiring diagnostics.",
  },
  {
    id: "brakes",
    name: "Brakes, Pads & Rotors",
    shortLabel: "Brakes",
    x: 24,
    y: 72,
    summary: "Front & rear brake pads, disc skimming/replacement, calipers, and ABS sensor checks.",
  },
  {
    id: "suspension",
    name: "Suspension & Wheel Alignment",
    shortLabel: "Suspension",
    x: 75,
    y: 72,
    summary: "Shock absorbers, control arm bushes, ball joints, tie-rod ends, and 3D wheel alignment.",
  },
  {
    id: "transmission",
    name: "Gearbox, Clutch & Drivetrain",
    shortLabel: "Gearbox",
    x: 45,
    y: 63,
    summary: "Clutch kit replacement, automatic/manual ATF fluid service, CV joints, and prop shafts.",
  },
  {
    id: "exhaust",
    name: "Exhaust & Emissions",
    shortLabel: "Exhaust",
    x: 84,
    y: 62,
    summary: "Catalytic converter, oxygen sensors, muffler repair, and exhaust manifold gaskets.",
  },
];

export const REPAIR_CATALOG: RepairOption[] = [
  {
    id: "minor-service",
    zone: "engine",
    title: "Minor Service (Oil + Filter + 28-Point Check)",
    partSpec: "Synthetic 5W-30/10W-40 + OEM Oil Filter",
    estMinutes: 60,
    priceBwp: 950,
  },
  {
    id: "major-service",
    zone: "engine",
    title: "Major Service (All Filters + Spark Plugs + Scan)",
    partSpec: "Oil, Air, Fuel, Cabin Filters + Spark Plugs",
    estMinutes: 150,
    priceBwp: 2450,
  },
  {
    id: "obd-scan",
    zone: "engine",
    title: "Full Computer OBD-II Diagnostic & Live Sensor Report",
    partSpec: "Full ECU Fault Code & Live Telemetry Printout",
    estMinutes: 45,
    priceBwp: 450,
  },
  {
    id: "front-pads",
    zone: "brakes",
    title: "Front Brake Pads Replacement",
    partSpec: "Ceramic/OEM Front Pad Set + Caliper Lube",
    estMinutes: 60,
    priceBwp: 890,
  },
  {
    id: "pads-discs",
    zone: "brakes",
    title: "Front Brake Pads + Disc Skimming / Rotors",
    partSpec: "Pad Set + Precision Rotor Machining",
    estMinutes: 110,
    priceBwp: 1650,
  },
  {
    id: "battery-replace",
    zone: "electrical",
    title: "Heavy-Duty 12V Battery Replacement & Charging Test",
    partSpec: "646/652 Maintenance-Free Battery (24m Warranty)",
    estMinutes: 35,
    priceBwp: 1580,
  },
  {
    id: "alternator-service",
    zone: "electrical",
    title: "Alternator & Starter Motor Overhaul / Repair",
    partSpec: "Voltage Regulator, Brushes & Bench Test",
    estMinutes: 140,
    priceBwp: 1850,
  },
  {
    id: "ac-regas",
    zone: "cooling",
    title: "Aircon Regas, Leak Dye Test & Cabin Sanitise",
    partSpec: "R134a Refrigerant + UV Leak Detection",
    estMinutes: 50,
    priceBwp: 650,
  },
  {
    id: "radiator-flush",
    zone: "cooling",
    title: "Cooling System Pressure Test, Thermostat & Flush",
    partSpec: "OEM Thermostat + Long-Life Antifreeze Coolant",
    estMinutes: 95,
    priceBwp: 1150,
  },
  {
    id: "shocks-front",
    zone: "suspension",
    title: "Front Shock Absorbers & Strut Mounts (Pair)",
    partSpec: "Gas-Charged Twin-Tube Shocks + Dust Boots",
    estMinutes: 130,
    priceBwp: 2650,
  },
  {
    id: "alignment-bushes",
    zone: "suspension",
    title: "Control Arm Bushes + 3D Wheel Alignment",
    partSpec: "Heavy-Duty Bushes + Computer Alignment",
    estMinutes: 90,
    priceBwp: 1100,
  },
  {
    id: "clutch-kit",
    zone: "transmission",
    title: "Complete 3-Piece Clutch Kit Replacement",
    partSpec: "Pressure Plate, Clutch Disc & Release Bearing",
    estMinutes: 240,
    priceBwp: 4200,
  },
  {
    id: "cv-joint",
    zone: "transmission",
    title: "Outer CV Joint & Boot Kit Replacement",
    partSpec: "CV Joint Assembly + High-Temp Grease",
    estMinutes: 85,
    priceBwp: 1250,
  },
  {
    id: "exhaust-sensor",
    zone: "exhaust",
    title: "Oxygen (Lambda) Sensor & Exhaust Leak Seal",
    partSpec: "OEM O2 Sensor + Flange Gasket",
    estMinutes: 75,
    priceBwp: 1350,
  },
];

export const SYMPTOM_PRESETS: SymptomPreset[] = [
  {
    id: "squeal-brake",
    label: "Squealing or grinding when braking",
    description: "Highlights Front Brakes & Rotors for pad wear or disc scoring.",
    zone: "brakes",
    recommendedRepairIds: ["front-pads", "pads-discs"],
  },
  {
    id: "wont-start",
    label: "Clicking sound or slow crank when starting",
    description: "Highlights Electrical System for weak battery or starter/alternator draw.",
    zone: "electrical",
    recommendedRepairIds: ["battery-replace"],
  },
  {
    id: "overheating",
    label: "Temperature gauge rising / losing coolant",
    description: "Highlights Cooling System for thermostat, radiator, or pressure leak.",
    zone: "cooling",
    recommendedRepairIds: ["radiator-flush"],
  },
  {
    id: "check-engine",
    label: "Check Engine warning light or rough idle",
    description: "Highlights Engine Bay for OBD-II telemetry scan and service.",
    zone: "engine",
    recommendedRepairIds: ["obd-scan", "minor-service"],
  },
  {
    id: "pulling-knock",
    label: "Knocking over bumps or steering pulling",
    description: "Highlights Suspension & Alignment for worn bushes or shocks.",
    zone: "suspension",
    recommendedRepairIds: ["alignment-bushes"],
  },
  {
    id: "clutch-slip",
    label: "High revs without acceleration / clicking on turns",
    description: "Highlights Gearbox & Drivetrain for clutch wear or CV joint.",
    zone: "transmission",
    recommendedRepairIds: ["cv-joint"],
  },
];

export type JobStage =
  | "Quote Requested"
  | "Checked In"
  | "In Bay"
  | "Quality Check"
  | "Ready for Collection";

export type GarageJobCard = {
  id: string;
  createdAt: string;
  customerName: string;
  phone: string;
  vehicleTitle: string;
  plateNumber: string;
  mileageKm: string;
  mode: "Visual Part Picker" | "Symptom Diagnostic";
  serviceType: "Workshop Bay Drop-Off" | "Mobile Mechanic Call-Out";
  callOutPaid: boolean;
  paymentMethod?: string;
  paymentRef?: string;
  zones: CarZoneId[];
  repairs: RepairOption[];
  notes: string;
  totalBwp: number;
  stage: JobStage;
};

export const JOBS_STORAGE_KEY = "visual_garage_bw_jobs_v1";
export const PROFILE_STORAGE_KEY = "visual_garage_bw_driver_v1";
export const WORKSHOP_WHATSAPP_NUMBER = "26771000000";
