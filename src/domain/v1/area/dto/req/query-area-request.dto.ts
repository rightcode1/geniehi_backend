import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { PageRequestDto } from '../../../../../shared/dto/page-request.dto';

export class QueryAreaRequestDto extends PageRequestDto {
  @ApiProperty({ description: '검색어', required: false })
  @IsOptional()
  @IsString()
  readonly search?: string;

  @ApiProperty({ description: '시', required: false })
  @IsOptional()
  @IsString()
  readonly si?: string;

  @ApiProperty({ description: '구', required: false })
  @IsOptional()
  @IsString()
  readonly gu?: string;

  @ApiProperty({ description: '동', required: false })
  @IsOptional()
  @IsString()
  readonly dong?: string;
}
