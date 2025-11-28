# Copilot Instructions for MyDemoStore (NestJS Modular)

## Project Architecture

This is a **modular NestJS application** demonstrating feature-based organization. The app has two primary domain modules (`products/`, `users/`) plus a global `database/` module for shared providers.

### Module Structure Pattern
Every feature module follows this structure:
```
<feature>/
  ├── controllers/     # HTTP endpoints
  ├── services/        # Business logic (in-memory for this demo)
  ├── dtos/            # Validation DTOs using class-validator
  └── entities/        # TypeScript classes (NOT database entities - pure types)
```

**Key Example**: `src/products/products.module.ts` exports `ProductsService` so `UsersModule` can inject it (see cross-module dependency in `src/users/users.module.ts`).

## Critical Patterns

### 1. DTOs Use `@nestjs/swagger` PartialType
- Import `PartialType` from `@nestjs/swagger` (NOT `@nestjs/mapped-types`) for Swagger documentation
- Example: `src/products/dtos/products.dto.ts`

### 2. Custom Pipes in `common/`
- Custom `ParseIntPipe` in `src/common/parse-int.pipe.ts` replaces NestJS built-in for demo purposes
- Controllers explicitly import: `import { ParseIntPipe } from '../../common/parse-int.pipe';`

### 3. Global Validation
- `main.ts` enables global `ValidationPipe` with `whitelist: true` and `forbidNonWhitelisted: true`
- All request DTOs automatically reject unknown properties

### 4. Environment Configuration
- Uses `@nestjs/config` with **typed config** via `src/config.ts` (`registerAs`)
- Environment-specific files mapped in `src/enviroments.ts`: `.env` (dev), `.stag.env`, `.prod.env`
- `app.module.ts` validates env vars with Joi schema (see `validationSchema`)

### 5. Global Module Pattern
- `DatabaseModule` is marked `@Global()` to share `API_KEY_IDENTIFICADOR` provider across all modules without re-importing
- Demonstrates custom providers using `useValue` and environment-based values

### 6. Async Providers with HTTP
- `app.module.ts` shows `useFactory` pattern with async HTTP calls (e.g., `TASKS` provider fetching from JSONPlaceholder)
- Uses `HttpService` injection and `lastValueFrom(rxjs)` for promise conversion

## Development Workflows

### Generate Resources
```bash
# Generate module (updates app.module.ts automatically)
nest g mo <module-name>

# Generate controller
nest g co <controller-name> --no-spec

# Generate service  
nest g s <service-name> --no-spec
```

### Running the App
```bash
npm run start:dev        # Watch mode (default for development)
npm run start:debug      # Debug mode with --inspect
```

### Swagger Documentation
- **IMPORTANT**: Must delete `dist/` folder before running to regenerate Swagger metadata
  ```powershell
  Remove-Item -Recurse -Force dist; npm run start:dev
  ```
- Access docs at `http://localhost:3000/docs`
- Controllers use `@ApiTags()` and `@ApiOperation()` decorators

### Testing
```bash
npm run test            # Unit tests
npm run test:e2e        # E2E tests
npm run test:cov        # Coverage
```

## Data Storage

**All services use in-memory arrays** - no database connection. Example pattern:
```typescript
private counterId = 1;
private products: Product[] = [/* seed data */];
```
Each service manages its own auto-increment ID counter.

## Common Gotchas

1. **Import paths**: Use relative imports within modules (e.g., `'../entities/product.entity'`), absolute for cross-module (e.g., `'src/products/products.module'`)
2. **Service exports**: If a service needs to be used by another module, it MUST be listed in the module's `exports` array (see `ProductsModule`)
3. **Swagger plugin**: `nest-cli.json` has `@nestjs/swagger` plugin enabled - DTOs automatically get metadata
4. **Error handling**: Services throw `NotFoundException` from `@nestjs/common` (example: `findOne()` methods)

## Key Files

- `src/app.module.ts` - Root module showing ConfigModule setup, Joi validation, async providers
- `src/main.ts` - Bootstrap with global pipes and Swagger configuration
- `src/config.ts` - Typed environment variable configuration
- `src/database/database.module.ts` - Global module pattern example
