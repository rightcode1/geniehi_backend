import { CreateNoticeRequestDto } from './dto/req/create-notice-request.dto';
import { UpdateNoticeRequestDto } from './dto/req/update-notice-request.dto';
import { Notice } from './entities/notice.entity';
import { Repository } from 'typeorm';
import { ResponseDto } from '../../../shared/dto/response.dto';
import { NoticeResponseDto } from './dto/res/notice-response.dto';
import { QueryNoticeRequestDto } from './dto/req/query-notice-request.dto';
export declare class NoticeService {
    private readonly noticeRepository;
    constructor(noticeRepository: Repository<Notice>);
    create(requestDto: CreateNoticeRequestDto): Promise<ResponseDto<NoticeResponseDto>>;
    findAll(queries: QueryNoticeRequestDto): Promise<ResponseDto<NoticeResponseDto[]>>;
    findOne(id: number): Promise<ResponseDto<NoticeResponseDto>>;
    update(id: number, requestDto: UpdateNoticeRequestDto): Promise<ResponseDto<NoticeResponseDto>>;
    remove(id: number): Promise<ResponseDto<NoticeResponseDto>>;
}
