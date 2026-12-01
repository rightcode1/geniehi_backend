import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsOptional, Max, Min } from 'class-validator';
import { Transform } from 'class-transformer';
import { ResponseMeta } from './response.dto';

const DEFAULT_LIMIT = 20;

export abstract class PageRequestDto {
  @ApiProperty({ description: '페이지 (기본 1)', required: false })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Transform((params) => Number(params.value))
  page?: number;

  @ApiProperty({
    description: '조회 개수 (기본 20, 최대 100)',
    required: false,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  @Transform((params) => Number(params.value))
  limit?: number;

  getPage(): number {
    return this.page ?? 1;
  }

  getLimit(): number {
    return this.limit ?? DEFAULT_LIMIT;
  }

  getSkip(): number {
    return (this.getPage() - 1) * this.getLimit();
  }

  /**
   * 페이징 조회 시 필요한 take 와 skip 을 바로 반환한다.
   *
   * 사용 시, 조회 메소드 option 란에 스프레드 연산자를 사용하여 적용한다.
   */
  getPagingProps() {
    return {
      take: this.getLimit(),
      skip: this.getSkip(),
    };
  }

  /**
   * 응답전문에 필요한 메타 데이터를 반환한다.
   * @param totalCount 전체 조회 개수
   * @param extra 추가로 내려줄 값 (예: 미답변 수)
   */
  getMeta(totalCount: number, extra?: Record<string, unknown>): ResponseMeta {
    return {
      page: this.getPage(),
      limit: this.getLimit(),
      totalPage: Math.ceil(totalCount / this.getLimit()) || 1,
      totalCount,
      ...extra,
    };
  }
}
