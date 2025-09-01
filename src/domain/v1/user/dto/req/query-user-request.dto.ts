import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { PageRequestDto } from '../../../../../shared/dto/page-request.dto';

export class QueryUserRequestDto extends PageRequestDto {
  @ApiProperty({ description: '검색', required: false })
  @IsString()
  @IsOptional()
  search: string;
}
