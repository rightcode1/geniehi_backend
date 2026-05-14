import { NotificationTokenService } from './notification-token.service';

describe('NotificationTokenService', () => {
  const notificationTokenRepository = {
    find: jest.fn(),
  };
  const regionSettingRepository = {
    find: jest.fn(),
  };
  const interestRepository = {};
  const notificationLogRepository = {};
  const discountRepository = {};
  const areaQueryBuilder = {
    orWhere: jest.fn().mockReturnThis(),
    getMany: jest.fn(),
  };
  const areaRepository = {
    createQueryBuilder: jest.fn(() => areaQueryBuilder),
  };
  const pointRepository = {};
  const firebaseAdminService = {};

  const createService = () =>
    new NotificationTokenService(
      notificationTokenRepository as any,
      regionSettingRepository as any,
      interestRepository as any,
      notificationLogRepository as any,
      discountRepository as any,
      areaRepository as any,
      pointRepository as any,
      firebaseAdminService as any,
    );

  beforeEach(() => {
    jest.clearAllMocks();
    areaQueryBuilder.orWhere.mockReturnThis();
  });

  it('matches radius targets using an interest region stored as dong only', async () => {
    const service = createService();

    jest
      .spyOn(service as any, '_queryCategoryMatchedInterestRows')
      .mockResolvedValue([
        {
          interest_token: 'token-1',
          interest_region: '명암동',
          interest_category: '카페',
        },
      ]);

    notificationTokenRepository.find.mockResolvedValue([
      {
        token: 'token-1',
        allEnabled: true,
        serviceEnabled: true,
        lastLatitude: null,
        lastLongitude: null,
      },
    ]);
    regionSettingRepository.find.mockResolvedValue([]);
    areaQueryBuilder.getMany.mockResolvedValue([
      {
        si: '충청북도',
        gu: '청주시 상당구',
        dong: '명암동',
        address: '충청북도 청주시 상당구 명암동',
        latitude: 36.65,
        longitude: 127.51,
      },
    ]);

    const result = await (service as any)._buildRadiusRegionAdTargets(
      {
        centerLatitude: 36.651,
        centerLongitude: 127.512,
        distanceKm: 5,
      },
      {
        category1: ['카페'],
      },
    );

    expect(result.tokens).toEqual(['token-1']);
    expect(result.targetCount).toBe(1);
  });
});
