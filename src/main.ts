import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { JobService } from './job/job.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');
  app.enableCors();

  try {
    const jobService = app.get(JobService);
    await jobService.seedJobs();
  } catch (error) {
    console.error('Error seeding initial jobs:', error);
  }

  await app.listen(process.env.PORT ?? 8000);
}
try {
  bootstrap();
} catch (error) {
  console.log(error);
}

