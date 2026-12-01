export type ResponseMeta = {
  page: number;
  limit: number;
  totalPage: number;
  totalCount: number;
  [key: string]: unknown;
};

export class ResponseDto<T> {
  data?: T;
  meta?: ResponseMeta;

  constructor(data?: T, meta?: ResponseMeta) {
    this.data = data;
    this.meta = meta;
  }
}
