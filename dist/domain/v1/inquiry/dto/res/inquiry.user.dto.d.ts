import { User } from '../../../user/user.model';
export declare class InquiryUserDto {
    id: number;
    readonly loginId: string;
    readonly tel: string;
    readonly name: string;
    readonly role: string;
    readonly active: boolean;
    constructor(user: User);
}
