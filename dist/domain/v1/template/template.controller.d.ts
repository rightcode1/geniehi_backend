import { CreateTemplateRequestDto } from './dto/req/create-template-request.dto';
import { UpdateTemplateRequestDto } from './dto/req/update-template-request.dto';
import { QueryFindAllTemplateRequestDto } from './dto/req/query-find-all-template-request.dto';
import { TemplateResponseDto } from './dto/res/template-response.dto';
import { ResponseDto } from '../../../shared/dto/response.dto';
import { TemplateService } from './template.service';
export declare class TemplateController {
    private readonly templateService;
    constructor(templateService: TemplateService);
    create(dto: CreateTemplateRequestDto): Promise<ResponseDto<TemplateResponseDto>>;
    findAll(queries: QueryFindAllTemplateRequestDto): Promise<ResponseDto<TemplateResponseDto[]>>;
    findOne(id: string): Promise<ResponseDto<TemplateResponseDto>>;
    update(id: string, dto: UpdateTemplateRequestDto): Promise<ResponseDto<TemplateResponseDto>>;
    remove(id: string): Promise<ResponseDto<TemplateResponseDto>>;
}
