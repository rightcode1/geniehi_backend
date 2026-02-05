import { Notice } from '../../entities/notice.entity';
export declare class CreateNoticeRequestDto {
    title: string;
    content: string;
    toEntity(): Notice;
}
