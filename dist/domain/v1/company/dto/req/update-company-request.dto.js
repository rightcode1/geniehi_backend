"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateCompanyRequestDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const create_company_request_dto_1 = require("./create-company-request.dto");
class UpdateCompanyRequestDto extends (0, swagger_1.PartialType)(create_company_request_dto_1.CreateCompanyRequestDto) {
}
exports.UpdateCompanyRequestDto = UpdateCompanyRequestDto;
//# sourceMappingURL=update-company-request.dto.js.map