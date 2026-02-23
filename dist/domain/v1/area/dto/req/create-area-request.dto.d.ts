import { Area } from '../../entities/area.entity';
export declare class CreateAreaRequestDto {
    readonly si: string;
    readonly gu: string;
    readonly dong?: string;
    readonly address: string;
    readonly latitude: number;
    readonly longitude: number;
    toEntity(): Area;
}
