/**
 * Built-in exercise library (~100 exercises).
 * Seeded into the `exercises` table on first launch (is_custom = 0).
 * id values here are stable — they match what gets inserted in DB seed.
 */

export type Equipment =
  | 'barbell'
  | 'dumbbell'
  | 'machine'
  | 'cable'
  | 'bodyweight'
  | 'other';

export type MuscleGroup =
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'legs'
  | 'glutes'
  | 'core'
  | 'calves'
  | 'forearms'
  | 'full_body';

export interface SeedExercise {
  id: number;
  name: string;
  muscle_group: MuscleGroup;
  equipment: Equipment;
}

export const SEED_EXERCISES: SeedExercise[] = [
  // ─── CHEST ───────────────────────────────────────────────────────────────
  { id: 1,  name: 'Barbell Bench Press',          muscle_group: 'chest',     equipment: 'barbell'    },
  { id: 2,  name: 'Incline Barbell Bench Press',  muscle_group: 'chest',     equipment: 'barbell'    },
  { id: 3,  name: 'Decline Barbell Bench Press',  muscle_group: 'chest',     equipment: 'barbell'    },
  { id: 4,  name: 'Dumbbell Bench Press',         muscle_group: 'chest',     equipment: 'dumbbell'   },
  { id: 5,  name: 'Incline Dumbbell Press',       muscle_group: 'chest',     equipment: 'dumbbell'   },
  { id: 6,  name: 'Dumbbell Flyes',               muscle_group: 'chest',     equipment: 'dumbbell'   },
  { id: 7,  name: 'Incline Dumbbell Flyes',       muscle_group: 'chest',     equipment: 'dumbbell'   },
  { id: 8,  name: 'Cable Crossover',              muscle_group: 'chest',     equipment: 'cable'      },
  { id: 9,  name: 'Low-to-High Cable Fly',        muscle_group: 'chest',     equipment: 'cable'      },
  { id: 10, name: 'Machine Chest Press',          muscle_group: 'chest',     equipment: 'machine'    },
  { id: 11, name: 'Pec Deck (Chest Fly Machine)', muscle_group: 'chest',     equipment: 'machine'    },
  { id: 12, name: 'Push-Up',                      muscle_group: 'chest',     equipment: 'bodyweight' },
  { id: 13, name: 'Dips (Chest Focus)',           muscle_group: 'chest',     equipment: 'bodyweight' },

  // ─── BACK ────────────────────────────────────────────────────────────────
  { id: 14, name: 'Barbell Deadlift',             muscle_group: 'back',      equipment: 'barbell'    },
  { id: 15, name: 'Romanian Deadlift',            muscle_group: 'back',      equipment: 'barbell'    },
  { id: 16, name: 'Barbell Bent-Over Row',        muscle_group: 'back',      equipment: 'barbell'    },
  { id: 17, name: 'Pendlay Row',                  muscle_group: 'back',      equipment: 'barbell'    },
  { id: 18, name: 'T-Bar Row',                    muscle_group: 'back',      equipment: 'barbell'    },
  { id: 19, name: 'Dumbbell Single-Arm Row',      muscle_group: 'back',      equipment: 'dumbbell'   },
  { id: 20, name: 'Dumbbell Chest-Supported Row', muscle_group: 'back',      equipment: 'dumbbell'   },
  { id: 21, name: 'Seated Cable Row',             muscle_group: 'back',      equipment: 'cable'      },
  { id: 22, name: 'Cable Straight-Arm Pulldown',  muscle_group: 'back',      equipment: 'cable'      },
  { id: 23, name: 'Lat Pulldown',                 muscle_group: 'back',      equipment: 'machine'    },
  { id: 24, name: 'Close-Grip Lat Pulldown',      muscle_group: 'back',      equipment: 'machine'    },
  { id: 25, name: 'Machine Row',                  muscle_group: 'back',      equipment: 'machine'    },
  { id: 26, name: 'Pull-Up',                      muscle_group: 'back',      equipment: 'bodyweight' },
  { id: 27, name: 'Chin-Up',                      muscle_group: 'back',      equipment: 'bodyweight' },
  { id: 28, name: 'Inverted Row (Bodyweight Row)',muscle_group: 'back',      equipment: 'bodyweight' },

  // ─── SHOULDERS ──────────────────────────────────────────────────────────
  { id: 29, name: 'Barbell Overhead Press',       muscle_group: 'shoulders', equipment: 'barbell'    },
  { id: 30, name: 'Behind-the-Neck Press',        muscle_group: 'shoulders', equipment: 'barbell'    },
  { id: 31, name: 'Dumbbell Shoulder Press',      muscle_group: 'shoulders', equipment: 'dumbbell'   },
  { id: 32, name: 'Arnold Press',                 muscle_group: 'shoulders', equipment: 'dumbbell'   },
  { id: 33, name: 'Dumbbell Lateral Raise',       muscle_group: 'shoulders', equipment: 'dumbbell'   },
  { id: 34, name: 'Dumbbell Front Raise',         muscle_group: 'shoulders', equipment: 'dumbbell'   },
  { id: 35, name: 'Dumbbell Rear Delt Fly',       muscle_group: 'shoulders', equipment: 'dumbbell'   },
  { id: 36, name: 'Cable Lateral Raise',          muscle_group: 'shoulders', equipment: 'cable'      },
  { id: 37, name: 'Cable Face Pull',              muscle_group: 'shoulders', equipment: 'cable'      },
  { id: 38, name: 'Machine Shoulder Press',       muscle_group: 'shoulders', equipment: 'machine'    },
  { id: 39, name: 'Machine Lateral Raise',        muscle_group: 'shoulders', equipment: 'machine'    },
  { id: 40, name: 'Pec Deck Rear Delt',           muscle_group: 'shoulders', equipment: 'machine'    },

  // ─── BICEPS ─────────────────────────────────────────────────────────────
  { id: 41, name: 'Barbell Curl',                 muscle_group: 'biceps',    equipment: 'barbell'    },
  { id: 42, name: 'EZ-Bar Curl',                  muscle_group: 'biceps',    equipment: 'barbell'    },
  { id: 43, name: 'Dumbbell Curl',                muscle_group: 'biceps',    equipment: 'dumbbell'   },
  { id: 44, name: 'Hammer Curl',                  muscle_group: 'biceps',    equipment: 'dumbbell'   },
  { id: 45, name: 'Incline Dumbbell Curl',        muscle_group: 'biceps',    equipment: 'dumbbell'   },
  { id: 46, name: 'Concentration Curl',           muscle_group: 'biceps',    equipment: 'dumbbell'   },
  { id: 47, name: 'Cable Curl',                   muscle_group: 'biceps',    equipment: 'cable'      },
  { id: 48, name: 'Cable Hammer Curl',            muscle_group: 'biceps',    equipment: 'cable'      },
  { id: 49, name: 'Machine Preacher Curl',        muscle_group: 'biceps',    equipment: 'machine'    },

  // ─── TRICEPS ─────────────────────────────────────────────────────────────
  { id: 50, name: 'Close-Grip Bench Press',       muscle_group: 'triceps',   equipment: 'barbell'    },
  { id: 51, name: 'Skull Crusher (EZ-Bar)',       muscle_group: 'triceps',   equipment: 'barbell'    },
  { id: 52, name: 'Dumbbell Skull Crusher',       muscle_group: 'triceps',   equipment: 'dumbbell'   },
  { id: 53, name: 'Dumbbell Tricep Kickback',     muscle_group: 'triceps',   equipment: 'dumbbell'   },
  { id: 54, name: 'Overhead Dumbbell Extension',  muscle_group: 'triceps',   equipment: 'dumbbell'   },
  { id: 55, name: 'Tricep Rope Pushdown',         muscle_group: 'triceps',   equipment: 'cable'      },
  { id: 56, name: 'Overhead Cable Tricep Ext.',   muscle_group: 'triceps',   equipment: 'cable'      },
  { id: 57, name: 'Machine Tricep Extension',     muscle_group: 'triceps',   equipment: 'machine'    },
  { id: 58, name: 'Tricep Dips (Bench)',          muscle_group: 'triceps',   equipment: 'bodyweight' },
  { id: 59, name: 'Diamond Push-Up',              muscle_group: 'triceps',   equipment: 'bodyweight' },

  // ─── LEGS (QUADS / HAMSTRINGS) ───────────────────────────────────────────
  { id: 60, name: 'Barbell Back Squat',           muscle_group: 'legs',      equipment: 'barbell'    },
  { id: 61, name: 'Barbell Front Squat',          muscle_group: 'legs',      equipment: 'barbell'    },
  { id: 62, name: 'Barbell Hack Squat',           muscle_group: 'legs',      equipment: 'barbell'    },
  { id: 63, name: 'Barbell Lunge',                muscle_group: 'legs',      equipment: 'barbell'    },
  { id: 64, name: 'Dumbbell Lunge',               muscle_group: 'legs',      equipment: 'dumbbell'   },
  { id: 65, name: 'Dumbbell Bulgarian Split Squat',muscle_group: 'legs',     equipment: 'dumbbell'   },
  { id: 66, name: 'Dumbbell Step-Up',             muscle_group: 'legs',      equipment: 'dumbbell'   },
  { id: 67, name: 'Leg Press',                    muscle_group: 'legs',      equipment: 'machine'    },
  { id: 68, name: 'Hack Squat Machine',           muscle_group: 'legs',      equipment: 'machine'    },
  { id: 69, name: 'Leg Extension',                muscle_group: 'legs',      equipment: 'machine'    },
  { id: 70, name: 'Leg Curl (Lying)',             muscle_group: 'legs',      equipment: 'machine'    },
  { id: 71, name: 'Leg Curl (Seated)',            muscle_group: 'legs',      equipment: 'machine'    },
  { id: 72, name: 'Bodyweight Squat',             muscle_group: 'legs',      equipment: 'bodyweight' },
  { id: 73, name: 'Bodyweight Lunge',             muscle_group: 'legs',      equipment: 'bodyweight' },
  { id: 74, name: 'Pistol Squat',                 muscle_group: 'legs',      equipment: 'bodyweight' },

  // ─── GLUTES ──────────────────────────────────────────────────────────────
  { id: 75, name: 'Barbell Hip Thrust',           muscle_group: 'glutes',    equipment: 'barbell'    },
  { id: 76, name: 'Barbell Glute Bridge',         muscle_group: 'glutes',    equipment: 'barbell'    },
  { id: 77, name: 'Dumbbell Hip Thrust',          muscle_group: 'glutes',    equipment: 'dumbbell'   },
  { id: 78, name: 'Cable Kickback',               muscle_group: 'glutes',    equipment: 'cable'      },
  { id: 79, name: 'Machine Hip Abduction',        muscle_group: 'glutes',    equipment: 'machine'    },
  { id: 80, name: 'Donkey Kick',                  muscle_group: 'glutes',    equipment: 'bodyweight' },
  { id: 81, name: 'Glute Bridge (Bodyweight)',    muscle_group: 'glutes',    equipment: 'bodyweight' },

  // ─── CALVES ──────────────────────────────────────────────────────────────
  { id: 82, name: 'Barbell Standing Calf Raise',  muscle_group: 'calves',    equipment: 'barbell'    },
  { id: 83, name: 'Dumbbell Calf Raise',          muscle_group: 'calves',    equipment: 'dumbbell'   },
  { id: 84, name: 'Seated Calf Raise Machine',    muscle_group: 'calves',    equipment: 'machine'    },
  { id: 85, name: 'Standing Calf Raise Machine',  muscle_group: 'calves',    equipment: 'machine'    },
  { id: 86, name: 'Leg Press Calf Raise',         muscle_group: 'calves',    equipment: 'machine'    },
  { id: 87, name: 'Bodyweight Calf Raise',        muscle_group: 'calves',    equipment: 'bodyweight' },

  // ─── CORE ────────────────────────────────────────────────────────────────
  { id: 88, name: 'Plank',                        muscle_group: 'core',      equipment: 'bodyweight' },
  { id: 89, name: 'Crunch',                       muscle_group: 'core',      equipment: 'bodyweight' },
  { id: 90, name: 'Bicycle Crunch',               muscle_group: 'core',      equipment: 'bodyweight' },
  { id: 91, name: 'Leg Raise',                    muscle_group: 'core',      equipment: 'bodyweight' },
  { id: 92, name: 'Hanging Leg Raise',            muscle_group: 'core',      equipment: 'bodyweight' },
  { id: 93, name: 'Ab Wheel Rollout',             muscle_group: 'core',      equipment: 'other'      },
  { id: 94, name: 'Cable Crunch',                 muscle_group: 'core',      equipment: 'cable'      },
  { id: 95, name: 'Russian Twist',                muscle_group: 'core',      equipment: 'other'      },
  { id: 96, name: 'Dead Bug',                     muscle_group: 'core',      equipment: 'bodyweight' },
  { id: 97, name: 'Pallof Press',                 muscle_group: 'core',      equipment: 'cable'      },

  // ─── FOREARMS ────────────────────────────────────────────────────────────
  { id: 98, name: 'Barbell Wrist Curl',           muscle_group: 'forearms',  equipment: 'barbell'    },
  { id: 99, name: 'Reverse Barbell Curl',         muscle_group: 'forearms',  equipment: 'barbell'    },

  // ─── FULL BODY / COMPOUND ────────────────────────────────────────────────
  { id: 100, name: 'Barbell Power Clean',         muscle_group: 'full_body', equipment: 'barbell'    },
  { id: 101, name: 'Kettlebell Swing',            muscle_group: 'full_body', equipment: 'other'      },
  { id: 102, name: 'Burpee',                      muscle_group: 'full_body', equipment: 'bodyweight' },
  { id: 103, name: 'Farmer\'s Carry',             muscle_group: 'full_body', equipment: 'dumbbell'   },
];
