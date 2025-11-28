import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config'
import * as Joi from 'joi';
import { HttpModule, HttpService } from '@nestjs/axios';
import { lastValueFrom } from 'rxjs';

import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';
import { ProductsModule } from './products/products.module';
import { DatabaseModule } from './database/database.module';
import { enviroments } from './enviroments';
import config from './config';

/* const API_KEY = '123456789';
const API_KEY_PROD = 'PROD_123456789'; */

@Module({
  // Generador de modulos: nest g mo <Nombre del modulo>
  imports: [
    HttpModule,
    UsersModule,
    ProductsModule,
    DatabaseModule,
    ConfigModule.forRoot({
      envFilePath: enviroments[process.env.NODE_ENV] || '.env', // Se le indica que lea el archivo .env
      load: [config], // Validacion de tipado de variables de entorno
      isGlobal: true,
      validationSchema: Joi.object({ // Validacion de existencia variables de entorno
        API_KEY: Joi.number().required(),
        DATABASE_NAME: Joi.string().required(),
        DATABASE_PORT: Joi.number().required()
      })
    })
  ],
  controllers: [AppController],
  providers: [
    AppService,
    /* {
      Internamente posee estos atributos, donde provee una clase (servicio)
      provide: ..., // Nombre con el que haremos referencia a ella
      useClass: ... // Nombre de la clase que se usara. También se puede proveer cualquier valor, un string, array, etc.,
      que luego será inyectado en cualquier controlador que se necesite
    } */
    /* {
      provide: 'API_KEY_IDENTIFICADOR',
      useValue: process.env.NODE_ENV === 'prod' ? API_KEY_PROD : API_KEY
    }, */
    {
      /* Funciona adecuadamente para conexion de BD, realiza una consulta API dentro de useFactory
        - Detiene el proceso hasta completar la solicitud asincrona 
      */
      provide: 'TASKS',
      useFactory: async (http: HttpService) => {
        const request = http.get('https://jsonplaceholder.typicode.com/todos');
        const tasks = await lastValueFrom(request);
        return tasks.data;
      },
      inject: [HttpService],
    }
  ],
})
export class AppModule { }
