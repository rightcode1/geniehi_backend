import { NoticeService } from './notice.service';
import { CreateNoticeRequestDto } from './dto/req/create-notice-request.dto';
import { UpdateNoticeRequestDto } from './dto/req/update-notice-request.dto';
import { NoticeResponseDto } from './dto/res/notice-response.dto';
import { QueryNoticeRequestDto } from './dto/req/query-notice-request.dto';
export declare class NoticeController {
    private readonly noticeService;
    constructor(noticeService: NoticeService);
    create(requestDto: CreateNoticeRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<NoticeResponseDto>>;
    findAll(queries: QueryNoticeRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<NoticeResponseDto[]>>;
    findOne(id: string): Promise<import("../../../shared/dto/response.dto").ResponseDto<NoticeResponseDto>>;
    update(id: string, requestDto: UpdateNoticeRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<NoticeResponseDto>>;
    remove(id: string): Promise<import("../../../shared/dto/response.dto").ResponseDto<NoticeResponseDto>>;
}
