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

  it('matches radius targets when the requested dong omits middle dots', async () => {
    const service = createService();

    jest
      .spyOn(service as any, '_queryCategoryMatchedInterestRows')
      .mockResolvedValue([
        {
          interest_token: 'token-1',
          interest_region: '충청북도 청주시 상당구 용담명암신성동',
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
        dong: '용담·명암·신성동',
        address: '충청북도 청주시 상당구 용담·명암·신성동',
        latitude: 36.635,
        longitude: 127.504,
      },
    ]);

    const result = await (service as any)._buildRadiusRegionAdTargets(
      {
        centerLatitude: 36.6351,
        centerLongitude: 127.5041,
        distanceKm: 3,
      },
      {
        category1: ['카페'],
      },
    );

    expect(result.tokens).toEqual(['token-1']);
    expect(result.targetCount).toBe(1);
  });

  it('matches nationwide radius targets without distance filtering', async () => {
    const service = createService();

    jest
      .spyOn(service as any, '_queryCategoryMatchedInterestRows')
      .mockResolvedValue([
        {
          interest_token: 'token-1',
          interest_region: '부산광역시 해운대구 우동',
          interest_category: '카페',
        },
        {
          interest_token: 'token-2',
          interest_region: '서울특별시 강남구 역삼동',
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
      {
        token: 'token-2',
        allEnabled: true,
        serviceEnabled: false,
        lastLatitude: null,
        lastLongitude: null,
      },
    ]);
    regionSettingRepository.find.mockResolvedValue([]);

    const result = await (service as any)._buildRadiusRegionAdTargets(
      {
        adType: 'radius',
        isNationwide: true,
      },
      {
        category1: ['카페'],
      },
    );

    expect(result.tokens).toEqual(['token-1']);
    expect(result.targetCount).toBe(1);
  });

  it('matches dong targets when selected regions and interests differ by middle dots', async () => {
    const service = createService();

    jest
      .spyOn(service as any, '_queryCategoryMatchedInterestRows')
      .mockResolvedValue([
        {
          interest_token: 'token-1',
          interest_region: '충청북도 청주시 상당구 용담·명암·신성동',
          interest_category: '카페',
        },
      ]);

    notificationTokenRepository.find.mockResolvedValue([
      {
        token: 'token-1',
        allEnabled: true,
        serviceEnabled: true,
      },
    ]);
    regionSettingRepository.find.mockResolvedValue([]);

    const result = await (service as any)._buildDongRegionAdTargets(
      {
        regions: ['충청북도 청주시 상당구 용담명암신성동'],
      },
      {
        category1: ['카페'],
      },
    );

    expect(result.tokens).toEqual(['token-1']);
    expect(result.targetCount).toBe(1);
  });
});
