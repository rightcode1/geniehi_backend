import { Transform } from 'class-transformer';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';

dayjs.extend(utc);
dayjs.extend(timezone);

export function LocalTimeTransform() {
  return Transform(({ value }) => {
    if (!value) return null;
    return dayjs(value).tz('Asia/Seoul').format('YYYY-MM-DD HH:mm:ss');
  });
}