import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsOptional } from 'class-validator';
import { Transform } from 'class-transformer';

export abstract class PageRequestDto {
  @ApiProperty({ description: '페이지', required: false })
  @IsOptional()
  @IsNumber()
  @Transform((params) => Number(params.value))
  page: number;

  @ApiProperty({ description: '조회 개수', required: false })
  @IsOptional()
  @IsNumber()
  @Transform((params) => Number(params.value))
  limit: number;

  getSkip(): number | undefined {
    if (!this.page || !this.limit) return undefined;
    return (this.page - 1) * this.limit;
  }

  getLimit(): number | undefined {
    if (!this.page || !this.limit) return undefined;
    return this.limit;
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
   * @param totalCount 전체 조회 개수 (findCount 메소드 호출 시 두 번째 인자로 전달받을 수 있다.)
   */
  getMeta(totalCount: number): {
    page: number;
    limit: number;
    totalPage: number;
    totalCount: number;
  } {
    return {
      page: this.page ?? 1,
      limit: this.limit ?? totalCount,
      totalPage: Math.ceil(totalCount / this.limit) || 1,
      totalCount,
    };
  }
}
