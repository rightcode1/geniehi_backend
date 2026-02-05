declare enum Environment {
    Local = "local",
    Development = "dev",
    Production = "prod"
}
declare class EnvironmentVariables {
    NODE_ENV: Environment | undefined;
    PROJECT_NAME: string | undefined;
    PROJECT_PORT: string | undefined;
    DATABASE_TYPE: string | undefined;
    DATABASE_HOST: string | undefined;
    DATABASE_NAME: string | undefined;
    DATABASE_USER: string | undefined;
    DATABASE_PASSWORD: string | undefined;
    DATABASE_PORT: number | undefined;
    DATABASE_SYNCHRONIZE: boolean | undefined;
    JWT_SECRET: string | undefined;
    COOKIE_SECRET: string | undefined;
    CIPHER_IV: string | undefined;
    CIPHER_SECRET: string | undefined;
    SOLAPI_API_KEY: string | undefined;
    SOLAPI_SECRET_KEY: string | undefined;
    SOLAPI_SENDER: string | undefined;
    TEST_TEL: string | undefined;
}
export declare function validate(config: Record<string, unknown>): EnvironmentVariables;
export {};
