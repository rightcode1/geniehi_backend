export declare class NotificationRegionSettingItemDto {
    region: string;
    enabled: boolean;
}
export declare class UpdateNotificationRegionSettingsRequestDto {
    token: string;
    regions: NotificationRegionSettingItemDto[];
}
