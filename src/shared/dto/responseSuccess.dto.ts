import { ApiProperty } from '@nestjs/swagger';

interface ISuccess<T> {
  readonly message?: string;
  readonly meta?: IMeta;
  readonly data?: T;
}

interface IMeta {
  readonly limit: number;
  readonly page: number;
  readonly totalCount: number;
  readonly totalPage: number;
}

export class baseResponse {
  @ApiProperty({ description: '상태코드', default: 200 })
  statusCode: number;

  @ApiProperty({ description: '서버메시지', default: 'success' })
  message: string;
}

export class Meta implements IMeta {
  @ApiProperty({ description: '현재 데이터 갯수' })
  readonly limit: number;

  @ApiProperty({ description: '현재 페이지' })
  readonly page: number;

  @ApiProperty({ description: '총 데이터 갯수' })
  readonly totalCount: number;

  @ApiProperty({ description: '총 페이지 수' })
  readonly totalPage: number;

  constructor(props: IMeta) {
    this.limit = props.limit;
    this.page = props.page;
    this.totalCount = props.totalCount;
    this.totalPage = props.totalPage;
  }
}

export class ResponseSuccessDto<T> extends baseResponse {
  readonly data?: Array<T> | T;
  readonly meta?: Meta;

  constructor(data?: ISuccess<T>) {
    super();
    this.statusCode = 200;
    this.message = data?.message ?? 'success';
    this.meta = data?.meta;
    this.data = data?.data;
  }
}
