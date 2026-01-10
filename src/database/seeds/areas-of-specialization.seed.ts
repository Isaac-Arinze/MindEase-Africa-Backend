import { NestFactory } from '@nestjs/core';
import { AppModule } from '../../app.module';
import { DataSource } from 'typeorm';
import { AreaOfSpecialization } from '../../users/entities/area-of-specialization.entity';

/**
 * Script to seed areas of specialization into the database
 * Run with: npm run seed:specializations
 */
async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const dataSource = app.get(DataSource);

  console.log('🔧 Seeding areas of specialization...\n');

  try {
    const areaRepository = dataSource.getRepository(AreaOfSpecialization);

    // Define the areas of specialization to seed
    const specializations = [
      // Clinical/Therapeutic Specializations (for Therapists)
      {
        name: 'Anxiety Disorders',
        description: 'Treatment of GAD, Panic Disorder, Phobias, OCD, and related anxiety conditions',
        category: 'therapist' as const,
      },
      {
        name: 'Depressive Disorders',
        description: 'Support for Major Depression, Bipolar Disorder, Seasonal Affective Disorder, and mood-related conditions',
        category: 'therapist' as const,
      },
      {
        name: 'Trauma & PTSD',
        description: 'Recovery support for trauma survivors, abuse victims, and PTSD treatment',
        category: 'therapist' as const,
      },
      {
        name: 'Stress Management',
        description: 'Burnout prevention, work stress, life transitions, and coping strategies',
        category: 'therapist' as const,
      },
      {
        name: 'Relationship Issues',
        description: 'Couples therapy, family conflicts, communication skills, and relationship counseling',
        category: 'therapist' as const,
      },
      {
        name: 'Child & Adolescent',
        description: 'Youth mental health, parenting support, teen issues, and child development',
        category: 'therapist' as const,
      },
      {
        name: 'Addiction & Substance Use',
        description: 'Recovery support, dependency management, and substance use disorder treatment',
        category: 'therapist' as const,
      },
      {
        name: 'Grief & Loss',
        description: 'Bereavement counseling, major life changes, and loss processing',
        category: 'therapist' as const,
      },
      {
        name: 'Eating Disorders',
        description: 'Anorexia, bulimia, binge eating, and body image concerns',
        category: 'therapist' as const,
      },
      {
        name: 'Personality Disorders',
        description: 'Borderline, narcissistic, antisocial, and other personality-related conditions',
        category: 'therapist' as const,
      },
      {
        name: 'LGBTQ+ Mental Health',
        description: 'Identity issues, discrimination trauma, and LGBTQ+ specific mental health support',
        category: 'therapist' as const,
      },
      {
        name: 'Cultural & Identity Issues',
        description: 'Immigration stress, acculturation challenges, and cultural identity concerns',
        category: 'therapist' as const,
      },
      {
        name: 'Self-Esteem & Personal Growth',
        description: 'Confidence building, self-worth, personal development, and life coaching',
        category: 'therapist' as const,
      },
      {
        name: 'Sleep Disorders',
        description: 'Insomnia treatment, sleep-related mental health issues, and sleep hygiene',
        category: 'therapist' as const,
      },
      {
        name: 'Chronic Illness Support',
        description: 'Mental health support for individuals with chronic physical conditions',
        category: 'therapist' as const,
      },

      // Support/Care Specializations (for Caregivers)
      {
        name: 'Mental Health Advocacy',
        description: 'Advocacy for mental health rights, policy support, and community awareness',
        category: 'caregiver' as const,
      },
      {
        name: 'Youth Support',
        description: 'Support for children and teenagers with mental health challenges and developmental needs',
        category: 'caregiver' as const,
      },
      {
        name: 'Community Outreach',
        description: 'Community-based mental health support, education, and resource connection',
        category: 'caregiver' as const,
      },
      {
        name: 'Elderly Care',
        description: 'Support for older adults with mental health concerns and age-related challenges',
        category: 'caregiver' as const,
      },
      {
        name: 'Disability Support',
        description: 'Assistance for individuals with disabilities and co-occurring mental health needs',
        category: 'caregiver' as const,
      },
      {
        name: 'Crisis Intervention',
        description: 'Immediate support during mental health crises and emergency situations',
        category: 'caregiver' as const,
      },
      {
        name: 'Family Support',
        description: 'Support for families dealing with mental health challenges of loved ones',
        category: 'caregiver' as const,
      },
      {
        name: 'Daily Living Assistance',
        description: 'Help with daily activities, medication management, and independent living skills',
        category: 'caregiver' as const,
      },
      {
        name: 'Rehabilitation Support',
        description: 'Support for recovery and rehabilitation from mental health treatment',
        category: 'caregiver' as const,
      },
      {
        name: 'Peer Support',
        description: 'Peer-led support groups and shared experience-based assistance',
        category: 'caregiver' as const,
      },
    ];

    console.log(`📝 Seeding ${specializations.length} areas of specialization...\n`);

    let createdCount = 0;
    let skippedCount = 0;

    for (const spec of specializations) {
      // Check if specialization already exists
      const existing = await areaRepository.findOne({
        where: { name: spec.name },
      });

      if (existing) {
        console.log(`⏭️  Skipped: ${spec.name} (already exists)`);
        skippedCount++;
        continue;
      }

      // Create new specialization
      await areaRepository.save(spec);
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
  } catch (error) {
    console.error('❌ Error seeding areas of specialization:', error.message);
    throw error;
  } finally {
    await app.close();
  }
}

bootstrap()
  .then(() => {
    console.log('✨ Seeding completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Fatal error during seeding:', error);
    process.exit(1);
  });