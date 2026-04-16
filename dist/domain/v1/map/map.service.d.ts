import { GeocodeResponseDto } from './dto/res/geocode-response.dto';
import { ResponseDto } from '../../../shared/dto/response.dto';
export declare class MapService {
    resolveGeocode(query: string): Promise<GeocodeResponseDto>;
    geocode(query: string): Promise<ResponseDto<GeocodeResponseDto>>;
}
