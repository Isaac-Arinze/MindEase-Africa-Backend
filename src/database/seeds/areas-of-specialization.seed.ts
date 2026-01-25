import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Database configuration (same as migration-runner.ts)
function parseDatabaseConfig(): {
  host: string;
  port: number;
  username: string;
  password: string;
  database: string;
} {
  // If DATABASE_URL is provided, parse it
  if (process.env.DATABASE_URL) {
    try {
      let databaseUrl = process.env.DATABASE_URL;
      if (databaseUrl.startsWith('postgres://')) {
        databaseUrl = databaseUrl.replace('postgres://', 'postgresql://');
      }
      const url = new URL(databaseUrl);
      return {
        host: url.hostname,
        port: parseInt(url.port || '5432', 10),
        username: decodeURIComponent(url.username),
        password: decodeURIComponent(url.password),
        database: url.pathname.replace('/', '').split('?')[0],
      };
    } catch (error) {
      console.warn('Failed to parse DATABASE_URL, falling back to individual env vars:', error);
    }
  }

  // Fall back to individual environment variables
  return {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || process.env.DB_DATABASE || 'mindease_db',
  };
}

// Areas of specialization data
const specializations = [
  // Therapist specializations (15)
  {
    name: 'Anxiety Disorders',
    description: 'Treatment of GAD, Panic Disorder, Phobias, OCD, and related anxiety conditions',
    category: 'therapist',
  },
  {
    name: 'Depressive Disorders',
    description: 'Support for Major Depression, Bipolar Disorder, Seasonal Affective Disorder, and mood-related conditions',
    category: 'therapist',
  },
  {
    name: 'Trauma & PTSD',
    description: 'Recovery support for trauma survivors, abuse victims, and PTSD treatment',
    category: 'therapist',
  },
  {
    name: 'Stress Management',
    description: 'Burnout prevention, work stress, life transitions, and coping strategies',
    category: 'therapist',
  },
  {
    name: 'Relationship Issues',
    description: 'Couples therapy, family conflicts, communication skills, and relationship counseling',
    category: 'therapist',
  },
  {
    name: 'Child & Adolescent',
    description: 'Youth mental health, parenting support, teen issues, and child development',
    category: 'therapist',
  },
  {
    name: 'Addiction & Substance Use',
    description: 'Recovery support, dependency management, and substance use disorder treatment',
    category: 'therapist',
  },
  {
    name: 'Grief & Loss',
    description: 'Bereavement counseling, major life changes, and loss processing',
    category: 'therapist',
  },
  {
    name: 'Eating Disorders',
    description: 'Anorexia, bulimia, binge eating, and body image concerns',
    category: 'therapist',
  },
  {
    name: 'Personality Disorders',
    description: 'Borderline, narcissistic, antisocial, and other personality-related conditions',
    category: 'therapist',
  },
  {
    name: 'LGBTQ+ Mental Health',
    description: 'Identity issues, discrimination trauma, and LGBTQ+ specific mental health support',
    category: 'therapist',
  },
  {
    name: 'Cultural & Identity Issues',
    description: 'Immigration stress, acculturation challenges, and cultural identity concerns',
    category: 'therapist',
  },
  {
    name: 'Self-Esteem & Personal Growth',
    description: 'Confidence building, self-worth, personal development, and life coaching',
    category: 'therapist',
  },
  {
    name: 'Sleep Disorders',
    description: 'Insomnia treatment, sleep-related mental health issues, and sleep hygiene',
    category: 'therapist',
  },
  {
    name: 'Chronic Illness Support',
    description: 'Mental health support for individuals with chronic physical conditions',
    category: 'therapist',
  },
  // Caregiver specializations (10)
  {
    name: 'Mental Health Advocacy',
    description: 'Advocacy for mental health rights, policy support, and community awareness',
    category: 'caregiver',
  },
  {
    name: 'Youth Support',
    description: 'Support for children and teenagers with mental health challenges and developmental needs',
    category: 'caregiver',
  },
  {
    name: 'Community Outreach',
    description: 'Community-based mental health support, education, and resource connection',
    category: 'caregiver',
  },
  {
    name: 'Elderly Care',
    description: 'Support for older adults with mental health concerns and age-related challenges',
    category: 'caregiver',
  },
  {
    name: 'Disability Support',
    description: 'Assistance for individuals with disabilities and co-occurring mental health needs',
    category: 'caregiver',
  },
  {
    name: 'Crisis Intervention',
    description: 'Immediate support during mental health crises and emergency situations',
    category: 'caregiver',
  },
  {
    name: 'Family Support',
    description: 'Support for families dealing with mental health challenges of loved ones',
    category: 'caregiver',
  },
  {
    name: 'Daily Living Assistance',
    description: 'Help with daily activities, medication management, and independent living skills',
    category: 'caregiver',
  },
  {
    name: 'Rehabilitation Support',
    description: 'Support for recovery and rehabilitation from mental health treatment',
    category: 'caregiver',
  },
  {
    name: 'Peer Support',
    description: 'Peer-led support groups and shared experience-based assistance',
    category: 'caregiver',
  },
];

async function seedAreasOfSpecialization() {
  console.log('🔧 Seeding areas of specialization...\n');

  const dbConfig = parseDatabaseConfig();

  // Determine if SSL should be enabled
  const hostToCheck = process.env.DB_HOST || '';
  const isAWSRDS = hostToCheck.includes('amazonaws.com') || hostToCheck.includes('rds.amazonaws.com');
  const isLocal = hostToCheck === 'localhost' || hostToCheck === '127.0.0.1';

  const shouldUseSSL =
    !isLocal ||
    process.env.DB_SSL === 'true' ||
    process.env.DATABASE_URL?.includes('sslmode=require') ||
    process.env.DATABASE_URL?.includes('ssl=true');

  const dataSource = new DataSource({
    type: 'postgres',
    host: dbConfig.host,
    port: dbConfig.port,
    username: dbConfig.username,
    password: dbConfig.password,
    database: dbConfig.database,
    schema: process.env.DB_SCHEMA || 'public',
    synchronize: false,
    ssl: shouldUseSSL
      ? {
          rejectUnauthorized: false,
        }
      : false,
    extra: {
      max: 20,
      connectionTimeoutMillis: 10000,
      idleTimeoutMillis: 30000,
      options: '-c search_path=public',
    },
  });

  try {
    await dataSource.initialize();
    console.log('✅ Database connected successfully');

    console.log(`📝 Seeding ${specializations.length} areas of specialization...\n`);

    let createdCount = 0;
    let skippedCount = 0;

    for (const spec of specializations) {
      // Check if specialization already exists
      const existing = await dataSource.query(
        'SELECT id FROM areas_of_specialization WHERE name = $1',
        [spec.name]
      );

      if (existing.length > 0) {
        console.log(`⏭️  Skipped: ${spec.name} (already exists)`);
        skippedCount++;
        continue;
      }

      // Create new specialization
      await dataSource.query(
        'INSERT INTO areas_of_specialization (name, description, category, "isActive", "createdAt", "updatedAt") VALUES ($1, $2, $3, $4, NOW(), NOW())',
        [spec.name, spec.description, spec.category, true]
      );

      console.log(`✅ Created: ${spec.name}`);
      createdCount++;
    }

    console.log(`\n🎉 Seeding completed!`);
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
    console.log(`📊 Summary:`);
    console.log(`   ✅ Created: ${createdCount} specializations`);
    console.log(`   ⏭️  Skipped: ${skippedCount} (already existed)`);
    console.log(`   📋 Total: ${createdCount + skippedCount} specializations in database`);
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`);

    console.log('These specializations are now available for therapist and caregiver profiles.');
    console.log('Therapists and caregivers can select multiple areas during registration and profile updates.\n');

    await dataSource.destroy();
    console.log('✅ Database connection closed');
  } catch (error: any) {
    console.error('❌ Error seeding areas of specialization:', error.message);
    process.exit(1);
  }
}

seedAreasOfSpecialization()
  .then(() => {
    console.log('✨ Seeding completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Fatal error during seeding:', error);
    process.exit(1);
  });