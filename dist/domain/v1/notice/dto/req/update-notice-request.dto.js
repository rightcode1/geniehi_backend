"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateNoticeRequestDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const create_notice_request_dto_1 = require("./create-notice-request.dto");
class UpdateNoticeRequestDto extends (0, swagger_1.PartialType)(create_notice_request_dto_1.CreateNoticeRequestDto) {
}
exports.UpdateNoticeRequestDto = UpdateNoticeRequestDto;
//# sourceMappingURL=update-notice-request.dto.js.map