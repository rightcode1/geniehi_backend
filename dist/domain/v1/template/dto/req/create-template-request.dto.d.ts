import { Template } from '../../entities/template.entity';
export declare class CreateTemplateRequestDto {
    readonly priority?: number;
    readonly title: string;
    readonly diff: string;
    readonly latitude: number;
    readonly longitude: number;
    readonly distance: number;
    readonly active?: boolean;
    readonly discountIds?: number[];
    toEntity(): Template;
}
