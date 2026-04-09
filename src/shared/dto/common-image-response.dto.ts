import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

/**
 * 공통 이미지 응답 DTO
 *
 * 해당 DTO 는 상속의 형태로 사용되지 않는다.
 * 사용되는 응답전문의 프로퍼티에 대한 타입으로 사용된다.
 *
 * 해당 DTO 의 프로퍼티는 CustomBaseFileEntity 의 프로퍼티를 그대로 따른다.
 */
export class CommonImageResponseDto {
  @ApiProperty({ description: '파일 고유키' })
  @Expose()
  id: number;

  @ApiProperty({ description: '파일 경로' })
  @Expose()
  url: string;

  @ApiProperty({ description: '노출 순서', required: false })
  @Expose()
  displayOrder?: number;
}
