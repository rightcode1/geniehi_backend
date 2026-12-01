import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsInt,
  IsLatitude,
  IsLongitude,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';
import { PageRequestDto } from '../../../../../shared/dto/page-request.dto';
import { SignInRequestDto } from '../../../auth/dto/req/sign-in-request.dto';

/** 휴대폰 번호 변경 (CHANGE_TEL 인증번호) */
export class UpdateTelRequestDto extends SignInRequestDto {}

export class UpdateRegionRequestDto {
  @ApiProperty({ description: '지역 설정 사용 여부' })
  @IsBoolean()
  readonly enabled: boolean;

  @ApiProperty({ required: false, description: '표시용 주소' })
  @ValidateIf((o: UpdateRegionRequestDto) => o.enabled)
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  readonly address?: string;

  @ApiProperty({ required: false })
  @ValidateIf((o: UpdateRegionRequestDto) => o.enabled)
  @IsLatitude()
  readonly latitude?: number;

  @ApiProperty({ required: false })
  @ValidateIf((o: UpdateRegionRequestDto) => o.enabled)
  @IsLongitude()
  readonly longitude?: number;

  @ApiProperty({ required: false, description: '반경 km (1~20)' })
  @ValidateIf((o: UpdateRegionRequestDto) => o.enabled)
  @IsInt()
  @Min(1)
  @Max(20)
  readonly radiusKm?: number;
}

export class UpdateNotificationRequestDto {
  @ApiProperty({ required: false, description: '이용 알림' })
  @IsOptional()
  @IsBoolean()
  readonly service?: boolean;

  @ApiProperty({ required: false, description: '새 질문 알림' })
  @IsOptional()
  @IsBoolean()
  readonly newQuestion?: boolean;

  @ApiProperty({ required: false, description: '새 답변 알림' })
  @IsOptional()
  @IsBoolean()
  readonly newAnswer?: boolean;
}

export class QueryUserAdminRequestDto extends PageRequestDto {}

export class UpdateUserAdminRequestDto {
  @ApiProperty({ description: '활성화 여부' })
  @IsBoolean()
  readonly isActive: boolean;
}
