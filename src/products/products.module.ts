import { Module } from '@nestjs/common';
import { ProductsController } from './controllers/products.controller'
import { CategoriesController } from './controllers/categories.controller'
import { ProductsService } from './services/products.service'
import { BrandsController } from './controllers/brands.controller';
import { CategoriesService } from './services/categories.service';
import { BrandsService } from './services/brands.service';

@Module({
  // Generador de modulos: nest g mo <Nombre del modulo>
  imports: [],
  controllers: [ProductsController, CategoriesController, BrandsController],
  providers: [ProductsService, CategoriesService, BrandsService],
  exports: [ProductsService] // Para que User Module, o cualquier otro module, lo use
})
export class ProductsModule {}
