"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const app_module_1 = require("./app.module");
const swagger_1 = require("@nestjs/swagger");
const response_interceptor_1 = require("./core/interceptor/response.interceptor");
const global_exception_filter_1 = require("./core/filter/global-exception.filter");
const logging_interceptor_1 = require("./core/interceptor/logging.interceptor");
const common_1 = require("@nestjs/common");
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const helmet_1 = __importDefault(require("helmet"));
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule, {});
    const config = new swagger_1.DocumentBuilder()
        .setTitle(process.env.PROJECT_NAME ?? 'Unknwon Project')
        .setDescription(`NestJS ${process.env.PROJECT_NAME ?? 'Unknown Project'} API 문서입니다.`)
        .setVersion('1.0')
        .build();
    const documentFactory = () => swagger_1.SwaggerModule.createDocument(app, config);
    swagger_1.SwaggerModule.setup('apidoc', app, documentFactory, {
        swaggerOptions: {
            docExpansion: 'none',
        },
    });
    app.enableVersioning({
        type: common_1.VersioningType.URI,
        defaultVersion: '1',
    });
    app.use((0, helmet_1.default)({
        crossOriginEmbedderPolicy: false,
    }));
    app.enableCors({ origin: true, credentials: true });
    app.enableShutdownHooks();
    app.useGlobalInterceptors(new response_interceptor_1.ResponseInterceptor());
    app.useGlobalInterceptors(new logging_interceptor_1.LoggingInterceptor());
    app.useGlobalFilters(new global_exception_filter_1.GlobalExceptionFilter());
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
    }));
    app.use((0, cookie_parser_1.default)(process.env.COOKIE_SECRET));
    await app.listen(process.env.PROJECT_PORT ?? 3000);
}
bootstrap();
//# sourceMappingURL=main.js.map