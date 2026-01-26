import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { PageRequestDto } from '../../../../../shared/dto/page-request.dto';

export class QueryAreaRequestDto extends PageRequestDto {
  @ApiProperty({ description: '시', required: false })
  @IsOptional()
  @IsString()
  readonly si?: string;
}
