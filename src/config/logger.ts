import { LoggerService } from '@nestjs/common';

export class AppLogger implements LoggerService {
  log(message: any, ...optionalParams: any[]) {
    console.log(`[AppLogger - LOG]`, message, ...optionalParams);
  }
  error(message: any, ...optionalParams: any[]) {
    console.error(`[AppLogger - ERROR]`, message, ...optionalParams);
  }
  warn(message: any, ...optionalParams: any[]) {
    console.warn(`[AppLogger - WARN]`, message, ...optionalParams);
  }
  debug?(message: any, ...optionalParams: any[]) {
    console.debug(`[AppLogger - DEBUG]`, message, ...optionalParams);
  }
  verbose?(message: any, ...optionalParams: any[]) {
    console.info(`[AppLogger - VERBOSE]`, message, ...optionalParams);
  }
}

export const logger = new AppLogger();
