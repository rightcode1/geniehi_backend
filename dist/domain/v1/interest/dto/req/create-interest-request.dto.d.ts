import { Interest } from '../../entities/interest.entity';
export declare class CreateInterestRequestDto {
    readonly token: string;
    readonly isChoice: boolean;
    readonly region: string;
    readonly category: string;
    toEntity(userId?: number): Interest;
}
