import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';
import {
  UPLOAD_DIR,
  UPLOAD_URL_PREFIX,
} from './features/uploads/uploads.service';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import type { NextFunction, Request, Response } from 'express';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const configService = app.get(ConfigService);
  app.use(cookieParser());
  app.use((request: Request, _response: Response, next: NextFunction) => {
    const accessToken = request.cookies?.access_token;
    if (!request.headers.authorization && accessToken) {
      request.headers.authorization = `Bearer ${accessToken}`;
    }
    next();
  });
  app.setGlobalPrefix('api');
  // Uploaded venue images, outside the /api prefix: GET /uploads/<file>.
  app.useStaticAssets(UPLOAD_DIR, {
    prefix: UPLOAD_URL_PREFIX,
    index: false,
    setHeaders: (res: { setHeader(name: string, value: string): void }) => {
      res.setHeader('X-Content-Type-Options', 'nosniff');
    },
  });
  app.enableCors({
    origin: configService.get<string>(
      'CORS_ORIGIN',
      'http://localhost:5173',
    ),
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  const swaggerConfig = new DocumentBuilder()
    .setTitle('Booking app API')
    .setDescription('Booking App Rest API Documentation')
    .setVersion('1.0')
    .addBearerAuth()
    .addSecurityRequirements('bearer')
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document);
  await app.listen(configService.get<number>('PORT', 3000));
}
void bootstrap();
