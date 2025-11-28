# MyDemoStore - NestJS Modular Architecture

<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo_text.svg" width="320" alt="Nest Logo" /></a>
</p>

## 📝 Descripción

**MyDemoStore** es una aplicación de demostración construida con NestJS que implementa una arquitectura modular siguiendo las mejores prácticas del framework. El proyecto simula una tienda en línea con gestión de productos, categorías, marcas, usuarios y clientes.

Este proyecto es ideal para aprender:
- ✅ Arquitectura modular en NestJS
- ✅ Inyección de dependencias entre módulos
- ✅ Validación de datos con DTOs y class-validator
- ✅ Documentación automática con Swagger
- ✅ Configuración por entornos
- ✅ Providers asíncronos y globales
- ✅ Pipes personalizados

**⚠️ Nota**: Este proyecto utiliza almacenamiento en memoria (sin base de datos real) con fines educativos.

## 🏗️ Arquitectura del Proyecto

### Estructura de Módulos

El proyecto está organizado en **módulos por características (feature modules)**:

```
src/
├── products/          # Módulo de productos (exporta ProductsService)
│   ├── controllers/   # Productos, Categorías, Marcas
│   ├── services/      # Lógica de negocio en memoria
│   ├── dtos/          # DTOs con validación
│   └── entities/      # Tipos TypeScript (no entities de BD)
│
├── users/             # Módulo de usuarios (importa ProductsModule)
│   ├── controllers/   # Usuarios, Clientes
│   ├── services/      # Gestión de usuarios y clientes
│   ├── dtos/
│   └── entities/
│
├── database/          # Módulo global (@Global())
│   └── database.module.ts   # Provee API_KEY_IDENTIFICADOR
│
├── common/            # Utilidades compartidas
│   └── parse-int.pipe.ts    # Pipe personalizado
│
├── config.ts          # Configuración tipada (registerAs)
├── enviroments.ts     # Mapeo de archivos .env
└── main.ts            # Bootstrap y configuración global
```

### Dependencias entre Módulos

```
UsersModule
    └── imports: [ProductsModule]
            └── exports: [ProductsService] ✅
```

`ProductsModule` **exporta** `ProductsService` para que otros módulos puedan usarlo.

## 🚀 Requisitos Previos

- **Node.js** v18 o superior
- **npm** v9 o superior

## ⚙️ Instalación

```bash
# Clonar el repositorio
git clone https://github.com/platzi/nestjs-modular.git
cd nestjs-modular

# Instalar dependencias
npm install
```

## 🔧 Configuración del Entorno

El proyecto utiliza variables de entorno con validación Joi. Crea un archivo `.env` en la raíz:

```env
# .env
API_KEY=123456789
DATABASE_NAME=my_db
DATABASE_PORT=5432
NODE_ENV=dev
```

### Entornos Disponibles

- `.env` → Desarrollo (por defecto)
- `.stag.env` → Staging (`NODE_ENV=stag`)
- `.prod.env` → Producción (`NODE_ENV=prod`)

El mapeo se define en `src/enviroments.ts`.

## 🏃 Ejecutar la Aplicación

```bash
# Modo desarrollo con watch
npm run start:dev

# Modo debug (con --inspect)
npm run start:debug

# Producción
npm run build
npm run start:prod
```

La aplicación estará disponible en `http://localhost:3000`

## 📚 Documentación API (Swagger)

**⚠️ IMPORTANTE**: Antes de ver la documentación, debes eliminar la carpeta `dist/`:

```powershell
# PowerShell
Remove-Item -Recurse -Force dist; npm run start:dev
```

Luego accede a: **http://localhost:3000/docs**

### Endpoints Principales

- `GET /products` - Listar productos
- `GET /products/:id` - Obtener producto
- `POST /products` - Crear producto
- `PUT /products/:id` - Actualizar producto
- `DELETE /products/:id` - Eliminar producto

Similar para `/categories`, `/brands`, `/users`, `/customers`

## 🧪 Pruebas (Testing)

```bash
# Pruebas unitarias
npm run test

# Pruebas en modo watch
npm run test:watch

# Pruebas E2E
npm run test:e2e

# Cobertura de código
npm run test:cov
```

## 🛠️ Generar Recursos con NestJS CLI

```bash
# Generar módulo
nest g mo nombre-modulo

# Generar controlador (sin archivo de tests)
nest g co nombre-controlador --no-spec

# Generar servicio (sin archivo de tests)
nest g s nombre-servicio --no-spec
```

## 📋 Características Clave

### 1. Validación Global de DTOs

Configurado en `main.ts`:

```typescript
app.useGlobalPipes(
  new ValidationPipe({
    whitelist: true,           // Elimina propiedades no definidas
    forbidNonWhitelisted: true // Lanza error si hay propiedades extras
  })
);
```

### 2. Configuración Tipada

Utiliza `@nestjs/config` con `registerAs` para tipado fuerte:

```typescript
// src/config.ts
export default registerAs('config', () => ({
  database: {
    name: process.env.DATABASE_NAME,
    port: process.env.DATABASE_PORT,
  },
  apiKey: process.env.API_KEY
}));
```

### 3. Módulo Global (DatabaseModule)

Marcado con `@Global()` para compartir providers sin re-importar:

```typescript
@Global()
@Module({
  providers: [{ provide: 'API_KEY_IDENTIFICADOR', useValue: '...' }],
  exports: ['API_KEY_IDENTIFICADOR']
})
export class DatabaseModule {}
```

### 4. Providers Asíncronos

Ejemplo en `app.module.ts` que hace fetch de datos al inicio:

```typescript
{
  provide: 'TASKS',
  useFactory: async (http: HttpService) => {
    const request = http.get('https://jsonplaceholder.typicode.com/todos');
    const tasks = await lastValueFrom(request);
    return tasks.data;
  },
  inject: [HttpService]
}
```

### 5. DTOs con Swagger

**Importante**: Usa `PartialType` de `@nestjs/swagger` (NO de `@nestjs/mapped-types`):

```typescript
import { PartialType } from '@nestjs/swagger';

export class UpdateProductDto extends PartialType(CreateProductDto) {}
```

## 🔍 Patrones y Convenciones

### Importaciones
- **Relativas** dentro del mismo módulo: `'../entities/product.entity'`
- **Absolutas** entre módulos: `'src/products/products.module'`

### Manejo de Errores
Todos los servicios lanzan `NotFoundException` de `@nestjs/common`:

```typescript
const product = this.products.find(item => item.id === id);
if (!product) {
  throw new NotFoundException(`Product #${id} not found`);
}
```

### Almacenamiento en Memoria
Cada servicio gestiona su propio array con auto-incremento:

```typescript
private counterId = 1;
private products: Product[] = [/* seed data */];
```

## 📦 Tecnologías Utilizadas

- **NestJS** v11 - Framework principal
- **TypeScript** v5.7 - Lenguaje de programación
- **class-validator** - Validación de DTOs
- **class-transformer** - Transformación de objetos
- **Swagger** - Documentación API
- **Joi** - Validación de variables de entorno
- **Axios** - Cliente HTTP (via @nestjs/axios)
- **Jest** - Framework de testing

## 📖 Recursos de Aprendizaje

- [Documentación oficial de NestJS](https://docs.nestjs.com/)
- [Curso de Platzi: NestJS Modular](https://platzi.com)
- [Módulos en NestJS](https://docs.nestjs.com/modules)
- [Providers y DI](https://docs.nestjs.com/providers)

## 🤝 Contribuir

Este es un proyecto educativo de Platzi. Si encuentras mejoras o errores:

1. Haz fork del proyecto
2. Crea una rama (`git checkout -b feature/mejora`)
3. Commit tus cambios (`git commit -m 'Agrega mejora'`)
4. Push a la rama (`git push origin feature/mejora`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto es de código abierto y está disponible bajo la licencia UNLICENSED.
