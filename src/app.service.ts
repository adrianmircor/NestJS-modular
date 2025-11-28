import { Injectable, Inject } from '@nestjs/common';
import { ConfigService, ConfigType } from '@nestjs/config';
import config from './config'
@Injectable()
export class AppService {

  constructor(
    @Inject('API_KEY_IDENTIFICADOR') private apiKey: string, // Accede al que está de forma Global()
    @Inject('TASKS') private tasks: any[],
    private configService: ConfigService,  // Accede al que provee app.module.ts
    @Inject(config.KEY) private configType: ConfigType<typeof config>) { }

  getHello(): string {
    console.log(this.tasks)
    const apiKeyEnviroment = this.configService.get('API_KEY') // Se podria cometer un error de tipografia al acceder a API_KEY...
    const apiKeyConfigType = this.configType.apiKey // ... para ello se configuró de esta forma
    const dbNameEnviroment = this.configService.get('DATABASE_NAME')
    const dbNameConfigType = this.configType.database.name
    return `Hello World! ${this.apiKey} ${apiKeyEnviroment}-${dbNameEnviroment} || ${apiKeyConfigType}-${dbNameConfigType}`;
  }
}
