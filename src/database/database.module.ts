import { Module, Global } from '@nestjs/common';

const API_KEY = '123456789';
const API_KEY_PROD = 'PROD_123456789';

@Global() // Se desea compartir de forma global API_KEY y API_KEY_PROD
@Module({
  providers: [
    {
      provide: 'API_KEY_IDENTIFICADOR', // Tambien puede proveer una class (Como normalmente se hace con Service class)
      useValue: process.env.NODE_ENV === 'prod' ? API_KEY_PROD : API_KEY
    },
  ],
  exports: ['API_KEY_IDENTIFICADOR'] // De esta forma se comparte
})
export class DatabaseModule { }
