import { Point } from '../../entities/point.entity';
export declare class CreatePointRequestDto {
    readonly userId: number;
    readonly title: string;
    readonly heartCount: number;
    readonly price: number;
    readonly status: string;
    toEntity(): Point;
}
