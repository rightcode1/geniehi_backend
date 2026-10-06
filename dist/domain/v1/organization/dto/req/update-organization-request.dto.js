"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateOrganizationRequestDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const create_organization_request_dto_1 = require("./create-organization-request.dto");
class UpdateOrganizationRequestDto extends (0, swagger_1.PartialType)(create_organization_request_dto_1.CreateOrganizationRequestDto) {
}
exports.UpdateOrganizationRequestDto = UpdateOrganizationRequestDto;
//# sourceMappingURL=update-organization-request.dto.js.map