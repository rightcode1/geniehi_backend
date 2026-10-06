import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { PageRequestDto } from '../../../../../shared/dto/page-request.dto';

export class QueryOrganizationRequestDto extends PageRequestDto {
  @ApiProperty({ description: '검색어 (단체명/단체 코드)', required: false })
  @IsOptional()
  @IsString()
  readonly search?: string;
}
