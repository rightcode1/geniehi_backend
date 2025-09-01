import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Length,
  Max,
  Min,
} from 'class-validator';

export class UserAdminUpdateRequestDto {
  @ApiProperty({ description: '계정', required: false })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  username: string;

  @ApiProperty({ description: '비밀번호', required: false })
  @IsOptional()
  @IsString()
  @Min(8)
  @Max(20)
  password: string;

  @ApiProperty({ description: '이름', required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({ description: '연락처', required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  tel: string;

  @ApiProperty({ description: '일급여', required: false })
  @IsOptional()
  @IsNumber()
  pay: number;

  @ApiProperty({ description: '특이사항', required: false })
  @IsOptional()
  @IsString()
  memo: string;

  @ApiProperty({ description: '출고관리 권한', required: false })
  @IsOptional()
  @IsBoolean()
  isPermissionRelease: boolean;

  @ApiProperty({ description: '반품관리 권한', required: false })
  @IsOptional()
  @IsBoolean()
  isPermissionReturn: boolean;

  @ApiProperty({ description: '지출관리 권한', required: false })
  @IsOptional()
  @IsBoolean()
  isPermissionOutcome: boolean;

  @ApiProperty({ description: '전달사항 권한', required: false })
  @IsOptional()
  @IsBoolean()
  isPermissionReport: boolean;

  @ApiProperty({ description: '회사 지출관리 권한', required: false })
  @IsOptional()
  @IsBoolean()
  isPermissionCompanyOutcome: boolean;

  @ApiProperty({ description: '활성화', required: false })
  @IsBoolean()
  @IsOptional()
  isActive: boolean;
}
