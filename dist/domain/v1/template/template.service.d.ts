import { Repository } from 'typeorm';
import { CreateTemplateRequestDto } from './dto/req/create-template-request.dto';
import { UpdateTemplateRequestDto } from './dto/req/update-template-request.dto';
import { QueryFindAllTemplateRequestDto } from './dto/req/query-find-all-template-request.dto';
import { Template } from './entities/template.entity';
import { TemplateResponseDto } from './dto/res/template-response.dto';
import { ResponseDto } from '../../../shared/dto/response.dto';
export declare class TemplateService {
    private readonly templateRepository;
    constructor(templateRepository: Repository<Template>);
    private applyLocationFilter;
    private applyRegionFilter;
    create(dto: CreateTemplateRequestDto): Promise<ResponseDto<TemplateResponseDto>>;
    findAll(queries: QueryFindAllTemplateRequestDto): Promise<ResponseDto<TemplateResponseDto[]>>;
    findOne(id: number): Promise<ResponseDto<TemplateResponseDto>>;
    update(id: number, dto: UpdateTemplateRequestDto): Promise<ResponseDto<TemplateResponseDto>>;
    remove(id: number): Promise<ResponseDto<TemplateResponseDto>>;
}
