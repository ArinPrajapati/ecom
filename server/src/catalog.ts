export type SeedCar = {
  slug: string;
  make: string;
  model: string;
  year: number;
  trim: string;
  bodyType: string;
  drivetrain: string;
  mileage: number;
  priceCents: number;
  stock: number;
  imageUrl: string;
  imageUrls: string[];
  description: string;
  specs: Record<string, string>;
};

const FERRARI_458_IMAGES = [
  '/cars/ferrari-458-spider.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9f/Ferrari_458_Spider_Toulouse.jpg/1280px-Ferrari_458_Spider_Toulouse.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/8/88/2012_Ferrari_458_Spider_2.jpg/1280px-2012_Ferrari_458_Spider_2.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/1/18/Ferrari_458_Spider_%2825507%29.jpg/1280px-Ferrari_458_Spider_%2825507%29.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fb/Ferrari_458_Spider_%2883350%29.jpg/1280px-Ferrari_458_Spider_%2883350%29.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/8/83/Ferrari_458_Spider_9.jpg/1280px-Ferrari_458_Spider_9.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b2/Ferrari_458_Spider_12.jpg/1280px-Ferrari_458_Spider_12.jpg'
];

const BMW_M4_IMAGES = [
  '/cars/bmw-m4.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e2/2021_BMW_M4_Competition_Automatic_3.0_Front.jpg/1280px-2021_BMW_M4_Competition_Automatic_3.0_Front.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cc/BMW_M4_%28G82%29_Competition_1X7A0305.jpg/1280px-BMW_M4_%28G82%29_Competition_1X7A0305.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/5/55/BMW_M4_in_der_BMW_Welt.jpg/1280px-BMW_M4_in_der_BMW_Welt.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/1/13/BMW_M4_%28G82%29_Competition_1X7A6103.jpg/1280px-BMW_M4_%28G82%29_Competition_1X7A6103.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5b/2024_BMW_M4_%28G82%29_Competition_DSC_7856.jpg/1280px-2024_BMW_M4_%28G82%29_Competition_DSC_7856.jpg'
];

const HONDA_TYPE_R_IMAGES = [
  'https://upload.wikimedia.org/wikipedia/commons/thumb/7/71/2024_Honda_Civic_Type_R%2C_front_right%2C_06-15-2024.jpg/1280px-2024_Honda_Civic_Type_R%2C_front_right%2C_06-15-2024.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/a/aa/Honda_Civic_Type_R_Customer_Racing_Study_IMG_0298.jpg/1280px-Honda_Civic_Type_R_Customer_Racing_Study_IMG_0298.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8e/Honda_Civic_Type_R_%282017%29_1X7A0088.jpg/1280px-Honda_Civic_Type_R_%282017%29_1X7A0088.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2e/Honda_Civic_Type_R_%282017%29_1X7A0093.jpg/1280px-Honda_Civic_Type_R_%282017%29_1X7A0093.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Honda_Civic_type_R_01.jpg/1280px-Honda_Civic_type_R_01.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/4/40/Honda_Civic_type_R_04.jpg/1280px-Honda_Civic_type_R_04.jpg'
];

const PORSCHE_911_IMAGES = [
  'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5d/2025_Porsche_992_Carrera_convertible_DSC_7026_%28cropped%29.jpg/1280px-2025_Porsche_992_Carrera_convertible_DSC_7026_%28cropped%29.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/7/71/2025_Porsche_992_Carrera_convertible_DSC_7024_%28cropped%29.jpg/1280px-2025_Porsche_992_Carrera_convertible_DSC_7024_%28cropped%29.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Porsche_992_Carrera_S_coupe_IMG_5843.jpg/1280px-Porsche_992_Carrera_S_coupe_IMG_5843.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7e/Porsche_992_Carrera_S_coupe_IMG_5847.jpg/1280px-Porsche_992_Carrera_S_coupe_IMG_5847.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2d/Porsche_911%2C_EMS_2024%2C_Essen_%28P1032183%29.jpg/1280px-Porsche_911%2C_EMS_2024%2C_Essen_%28P1032183%29.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/4/41/2025_Porsche_992_Carrera_convertible_DSC_7024.jpg/1280px-2025_Porsche_992_Carrera_convertible_DSC_7024.jpg'
];

const TOYOTA_SUPRA_IMAGES = [
  'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e5/2020_Toyota_GR_Supra_%28United_States%29.png/1280px-2020_Toyota_GR_Supra_%28United_States%29.png',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3c/D%C3%BClmen%2C_Auto_Bertels%2C_Toyota_GR_Supra_--_2021_--_9552-4.jpg/1280px-D%C3%BClmen%2C_Auto_Bertels%2C_Toyota_GR_Supra_--_2021_--_9552-4.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/9/98/D%C3%BClmen%2C_Auto_Bertels%2C_Toyota_GR_Supra_--_2021_--_9570.jpg/1280px-D%C3%BClmen%2C_Auto_Bertels%2C_Toyota_GR_Supra_--_2021_--_9570.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/5/59/D%C3%BClmen%2C_Auto_Bertels%2C_Toyota_GR_Supra_--_2021_--_9568.jpg/1280px-D%C3%BClmen%2C_Auto_Bertels%2C_Toyota_GR_Supra_--_2021_--_9568.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f0/D%C3%BClmen%2C_Auto_Bertels%2C_Toyota_GR_Supra_--_2021_--_9563.jpg/1280px-D%C3%BClmen%2C_Auto_Bertels%2C_Toyota_GR_Supra_--_2021_--_9563.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/9/96/D%C3%BClmen%2C_Auto_Bertels%2C_Toyota_GR_Supra_--_2021_--_9564.jpg/1280px-D%C3%BClmen%2C_Auto_Bertels%2C_Toyota_GR_Supra_--_2021_--_9564.jpg'
];

const AUDI_RS6_IMAGES = [
  '/cars/audi-rs6-avant.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/0/00/Audi_RS6_Avant_C8_1X7A0305.jpg/1280px-Audi_RS6_Avant_C8_1X7A0305.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e9/Audi_RS6_Avant_C8_at_IAA_2019_IMG_0194.jpg/1280px-Audi_RS6_Avant_C8_at_IAA_2019_IMG_0194.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/8/85/Black_Audi_RS6_Avant_SCD_24.jpg/1280px-Black_Audi_RS6_Avant_SCD_24.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/6/60/2022_Audi_RS6_Avant_Vorsprung_BS_O24.jpg/1280px-2022_Audi_RS6_Avant_Vorsprung_BS_O24.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/a/af/AUDI_RS6_AVANT_C8_China.jpg/1280px-AUDI_RS6_AVANT_C8_China.jpg'
];

const FORD_MUSTANG_IMAGES = [
  'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2b/Seventh_generation_2024_Ford_Mustang_%28cropped%29.jpg/1280px-Seventh_generation_2024_Ford_Mustang_%28cropped%29.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/7/72/2024_Ford_Mustang_GT%2C_Kingsville%2C_Ontario%2C_2025-06-29.jpg/1280px-2024_Ford_Mustang_GT%2C_Kingsville%2C_Ontario%2C_2025-06-29.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/5/52/2024_Ford_Mustang%2C_LaSalle%2C_Ontario%2C_2025-06-28.jpg/1280px-2024_Ford_Mustang%2C_LaSalle%2C_Ontario%2C_2025-06-28.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3f/2024_Ford_Mustang_GTD.jpg/1280px-2024_Ford_Mustang_GTD.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6e/Ford_Mustang_VI_Mach_1_1X7A0304.jpg/1280px-Ford_Mustang_VI_Mach_1_1X7A0304.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1c/Ford_Mustang_VII_Convertible_Autofr%C3%BChling_Ulm_IMG_9339.jpg/1280px-Ford_Mustang_VII_Convertible_Autofr%C3%BChling_Ulm_IMG_9339.jpg'
];

const NISSAN_GTR_IMAGES = [
  'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ef/2009-2010_Nissan_GT-R_%28R35%29_coupe_01.jpg/1280px-2009-2010_Nissan_GT-R_%28R35%29_coupe_01.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/8/80/Nissan_R35_GT-R_in_Nottingham.jpg/1280px-Nissan_R35_GT-R_in_Nottingham.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e3/NISSAN_GT-R_%28R35%29_China_%283%29.jpg/1280px-NISSAN_GT-R_%28R35%29_China_%283%29.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7f/Nissan_GT-R_%28R35%29_Washington_DC_Metro_Area%2C_USA.jpg/1280px-Nissan_GT-R_%28R35%29_Washington_DC_Metro_Area%2C_USA.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/9/99/NISSAN_GT-R_%28R35%29_China.jpg/1280px-NISSAN_GT-R_%28R35%29_China.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/7/76/Nissan_GT-R_R35.jpg/1280px-Nissan_GT-R_R35.jpg'
];

const MAZDA_MX5_IMAGES = [
  'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b7/Mazda_MX-5_%28ND%29_1X7A7471.jpg/1280px-Mazda_MX-5_%28ND%29_1X7A7471.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/6/67/MAZDA_MX-5_%28ND%29_China.jpg/1280px-MAZDA_MX-5_%28ND%29_China.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d2/MAZDA_MX-5_%28ND%29_China_%282%29.jpg/1280px-MAZDA_MX-5_%28ND%29_China_%282%29.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/5/58/Mazda_MX-5_ND_RF_and_x3_convertible_2023.jpg/1280px-Mazda_MX-5_ND_RF_and_x3_convertible_2023.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f7/2019_Mazda_MX-5_RF_30th_Anniversary_Edition_2.0_ND_%2820190722%29.jpg/1280px-2019_Mazda_MX-5_RF_30th_Anniversary_Edition_2.0_ND_%2820190722%29.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b6/Mazda_MX-5_RF_182458.jpg/1280px-Mazda_MX-5_RF_182458.jpg'
];

export const seedCars: SeedCar[] = [
  {
    slug: 'ferrari-458-spider-2025',
    make: 'Ferrari',
    model: '458 Spider',
    year: 2025,
    trim: 'Atelier',
    bodyType: 'Convertible',
    drivetrain: 'RWD',
    mileage: 620,
    priceCents: 23690000,
    stock: 4,
    imageUrl: FERRARI_458_IMAGES[0],
    imageUrls: FERRARI_458_IMAGES,
    description: 'Open-top Ferrari theatre with sharp steering, naturally aspirated response, and collector-grade presence.',
    specs: { power: '562 hp', torque: '398 lb-ft', transmission: '7-speed dual-clutch', color: 'Rosso corsa' }
  },
  {
    slug: 'bmw-m4-competition-2025',
    make: 'BMW',
    model: 'M4',
    year: 2025,
    trim: 'Competition',
    bodyType: 'Coupe',
    drivetrain: 'RWD',
    mileage: 12,
    priceCents: 8240000,
    stock: 96,
    imageUrl: BMW_M4_IMAGES[0],
    imageUrls: BMW_M4_IMAGES,
    description: 'A precise coupe tuned for fast exits, clean steering, and late-night motorway runs.',
    specs: { power: '503 hp', torque: '479 lb-ft', transmission: '8-speed auto', color: 'Frozen graphite' }
  },
  {
    slug: 'honda-civic-type-r-2024',
    make: 'Honda',
    model: 'Civic Type R',
    year: 2024,
    trim: 'FL5',
    bodyType: 'Hatchback',
    drivetrain: 'FWD',
    mileage: 460,
    priceCents: 4510000,
    stock: 18,
    imageUrl: HONDA_TYPE_R_IMAGES[0],
    imageUrls: HONDA_TYPE_R_IMAGES,
    description: 'Manual, direct, useful, and built for drivers who still want to do the work.',
    specs: { power: '315 hp', torque: '310 lb-ft', transmission: '6-speed manual', color: 'Championship white' }
  },
  {
    slug: 'porsche-911-carrera-2023',
    make: 'Porsche',
    model: '911 Carrera',
    year: 2023,
    trim: 'Night Pack',
    bodyType: 'Coupe',
    drivetrain: 'RWD',
    mileage: 2100,
    priceCents: 11980000,
    stock: 9,
    imageUrl: PORSCHE_911_IMAGES[0],
    imageUrls: PORSCHE_911_IMAGES,
    description: 'Classic proportions, balanced chassis, and enough polish for daily use.',
    specs: { power: '379 hp', torque: '331 lb-ft', transmission: 'PDK', color: 'Basalt black' }
  },
  {
    slug: 'toyota-gr-supra-2024',
    make: 'Toyota',
    model: 'GR Supra',
    year: 2024,
    trim: '3.0 Premium',
    bodyType: 'Coupe',
    drivetrain: 'RWD',
    mileage: 90,
    priceCents: 5730000,
    stock: 24,
    imageUrl: TOYOTA_SUPRA_IMAGES[0],
    imageUrls: TOYOTA_SUPRA_IMAGES,
    description: 'Compact proportions, turbo torque, and a cabin wrapped around the driver.',
    specs: { power: '382 hp', torque: '368 lb-ft', transmission: '8-speed auto', color: 'Burnout silver' }
  },
  {
    slug: 'audi-rs6-avant-2025',
    make: 'Audi',
    model: 'RS6 Avant',
    year: 2025,
    trim: 'Performance',
    bodyType: 'Wagon',
    drivetrain: 'AWD',
    mileage: 31,
    priceCents: 12690000,
    stock: 11,
    imageUrl: AUDI_RS6_IMAGES[0],
    imageUrls: AUDI_RS6_IMAGES,
    description: 'A practical long-roof machine with quiet manners and serious pace.',
    specs: { power: '621 hp', torque: '627 lb-ft', transmission: '8-speed auto', color: 'Nardo gray' }
  },
  {
    slug: 'ford-mustang-dark-horse-2024',
    make: 'Ford',
    model: 'Mustang',
    year: 2024,
    trim: 'Dark Horse',
    bodyType: 'Coupe',
    drivetrain: 'RWD',
    mileage: 140,
    priceCents: 6280000,
    stock: 32,
    imageUrl: FORD_MUSTANG_IMAGES[0],
    imageUrls: FORD_MUSTANG_IMAGES,
    description: 'V8 theatre with modern grip and an attitude that does not apologize.',
    specs: { power: '500 hp', torque: '418 lb-ft', transmission: '6-speed manual', color: 'Blue ember' }
  },
  {
    slug: 'nissan-gt-r-premium-2024',
    make: 'Nissan',
    model: 'GT-R',
    year: 2024,
    trim: 'Premium',
    bodyType: 'Coupe',
    drivetrain: 'AWD',
    mileage: 380,
    priceCents: 12100000,
    stock: 7,
    imageUrl: NISSAN_GTR_IMAGES[0],
    imageUrls: NISSAN_GTR_IMAGES,
    description: 'A traction machine with old-school aggression and modern launch control.',
    specs: { power: '565 hp', torque: '467 lb-ft', transmission: '6-speed dual-clutch', color: 'Bayside blue' }
  },
  {
    slug: 'mazda-miata-rf-club-2024',
    make: 'Mazda',
    model: 'MX-5 Miata RF',
    year: 2024,
    trim: 'Club',
    bodyType: 'Convertible',
    drivetrain: 'RWD',
    mileage: 25,
    priceCents: 3890000,
    stock: 40,
    imageUrl: MAZDA_MX5_IMAGES[0],
    imageUrls: MAZDA_MX5_IMAGES,
    description: 'Lightweight, simple, and engineered around momentum rather than excess.',
    specs: { power: '181 hp', torque: '151 lb-ft', transmission: '6-speed manual', color: 'Soul red' }
  }
];
