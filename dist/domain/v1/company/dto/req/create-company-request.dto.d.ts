import { Company } from '../../entities/company.entity';
export declare class CreateCompanyRequestDto {
    readonly userId: number;
    readonly category: string;
    readonly name: string;
    readonly description: string;
    readonly address: string;
    readonly addressDetail: string;
    readonly ownerName?: string;
    readonly latitude: number;
    readonly longitude: number;
    readonly tel: string;
    readonly active?: boolean;
    readonly actionButtonType?: string;
    readonly actionButtonUrl?: string;
    toEntity(): Company;
}
