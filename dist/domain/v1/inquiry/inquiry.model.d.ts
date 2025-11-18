import { Model } from 'sequelize-typescript';
import { User } from '../user/user.model';
import { ListInquiryRequestDto } from './dto/req/list-inquiry-request.dto';
import { DetailInquiryRequestDto } from './dto/req/detail-inquiry-request.dto';
import InquiryImage from '../inquiryImage/inquiryImage.model';
export default class Inquiry extends Model {
    id: number;
    title: string;
    content: string;
    replyTitle: string;
    replyContent: string;
    replyDate: string;
    images: InquiryImage[];
    userId: number;
    user: User;
    memo: string;
    static findAllPage(values: {
        listDto: ListInquiryRequestDto;
        user?: User;
    }): Promise<{
        rows: Inquiry[];
        count: number;
    } | Inquiry[]>;
    static findOneScope(values: {
        detailDto: DetailInquiryRequestDto;
        user?: User;
    }): Promise<Inquiry>;
}
