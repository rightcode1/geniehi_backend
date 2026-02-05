export declare class NotificationRegionSettingResponseDto {
    region: string;
    enabled: boolean;
}
export declare class NotificationSettingsResponseDto {
    token: string;
    allEnabled: boolean;
    serviceEnabled: boolean;
    regions: NotificationRegionSettingResponseDto[];
}
