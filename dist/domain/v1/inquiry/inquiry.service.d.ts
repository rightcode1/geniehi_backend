import { CreateInquiryRequestDto } from './dto/req/create-inquiry-request.dto';
import { UpdateInquiryRequestDto } from './dto/req/update-inquiry-request.dto';
import { Repository } from 'typeorm';
import { User } from '../user/entities/user.entity';
import { ResponseDto } from '../../../shared/dto/response.dto';
import { InquiryResponseDto } from './dto/res/inquiry-response.dto';
import { QueryFindAllInquiryRequestDto } from './dto/req/query-find-all-inquiry-request.dto';
import { Inquiry } from './entities/inquiry.entity';
export declare class InquiryService {
    private readonly userRepository;
    private readonly inquiryRepository;
    constructor(userRepository: Repository<User>, inquiryRepository: Repository<Inquiry>);
    create(requestDto: CreateInquiryRequestDto): Promise<ResponseDto<InquiryResponseDto>>;
    findAll(queries: QueryFindAllInquiryRequestDto): Promise<ResponseDto<InquiryResponseDto[]>>;
    findOne(id: number): Promise<ResponseDto<InquiryResponseDto>>;
    update(id: number, requestDto: UpdateInquiryRequestDto): Promise<ResponseDto<InquiryResponseDto>>;
    remove(id: number): Promise<ResponseDto<InquiryResponseDto>>;
}
