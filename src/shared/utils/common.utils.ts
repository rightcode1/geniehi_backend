export const chunk = (size: number, xs: string[]) => {
  return xs.reduce(
    (segments, _, index) =>
      index % size === 0
        ? [...segments, xs.slice(index, index + size)]
        : segments,
    [],
  );
};

export class CommonUtils {
  static calcDistance = (
    lat1: number,
    lng1: number,
    lat2: number,
    lng2: number,
  ): number => {
    const R = 6371; // 지구 반경 (km)
    const dLat = this.deg2rad(lat2 - lat1);
    const dLon = this.deg2rad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.deg2rad(lat1)) *
        Math.cos(this.deg2rad(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  static deg2rad = (deg: number): number => {
    return deg * (Math.PI / 180);
  };
}
