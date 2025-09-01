import { VersionService } from './version.service';
import { VersionResponseDto } from './dto/res/version-response.dto';
export declare class VersionController {
    private readonly versionService;
    constructor(versionService: VersionService);
    findOne(): Promise<import("../../../shared/dto/response.dto").ResponseDto<VersionResponseDto>>;
}
