import { NestFactory } from '@nestjs/core';
import { ValidationPipe as NestValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { ValidationPipe } from './common/pipes/validation.pipe';

async function bootstrap() {
  try {
    const app = await NestFactory.create(AppModule);

    // Global prefix
    app.setGlobalPrefix('api/v1');

    // Validation pipe
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    // CORS
    app.enableCors({
      origin: ['http://localhost:5173', process.env.FRONTEND_URL].filter(Boolean),
      credentials: true,
    });

    // Swagger documentation
    const config = new DocumentBuilder()
      .setTitle('MindEase Africa API')
      .setDescription('Mental Health & Wellness Platform API')
      .setVersion('1.0')
      .addBearerAuth()
      .addTag('Authentication')
      .addTag('Users')
      .addTag('Mood Tracking')
      .addTag('Journal')
      .addTag('Mental Health')
      .addTag('Therapy Sessions')
      .addTag('Community')
      .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api/docs', app, document);

    const port = process.env.PORT || 3000;

    // Start listening on 0.0.0.0 for Cloud Run compatibility
    await app.listen(port, '0.0.0.0');

    console.log(`� Server running on http://localhost:${port}`);
    console.log(`�📚 API Docs available at http://localhost:${port}/api/docs`);

    // Log environment info for debugging
    console.log(`🔧 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`🌐 Listening on port: ${port}`);

  } catch (error) {
    console.error('❌ Failed to start application:', error);
    // Don't exit - let Cloud Run restart the container
    process.exit(1);
  }
}

void bootstrap();
