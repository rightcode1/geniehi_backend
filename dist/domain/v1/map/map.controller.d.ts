import { MapService } from './map.service';
import { GeocodeResponseDto } from './dto/res/geocode-response.dto';
export declare class MapController {
    private readonly mapService;
    constructor(mapService: MapService);
    geocode(query: string): Promise<import("../../../shared/dto/response.dto").ResponseDto<GeocodeResponseDto>>;
}
