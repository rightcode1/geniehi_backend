import { Injectable } from '@nestjs/common';
import * as admin from 'firebase-admin';
import { chunk } from '../../utils/common.utils';

type AppPushResult = {
  successCount: number;
  failureCount: number;
  errorCodes: string[];
};

@Injectable()
export class FirebaseAdminService {
  async appPush(
    message: string,
    registrationTokens: string[],
    data?: any,
    title?: string,
  ): Promise<AppPushResult> {
    try {
      let chunks;
      let successCount = 0;
      let failureCount = 0;
      const errorCodes: string[] = [];
      if (registrationTokens.length > 100) {
        chunks = chunk(100, registrationTokens);
      }
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      if (chunks?.length > 0) {
        for (const tokens of chunks) {
          const res = await this.appPush(message, tokens, data, title);
          successCount += res.successCount;
          failureCount += res.failureCount;
          errorCodes.push(...res.errorCodes);
        }
      } else {
        const msg: any = {
          notification: {
            ...(title ? { title } : {}),
            body: message,
          },
          tokens: registrationTokens,
          apns: {
            payload: {
              aps: {
                sound: 'default',
              },
            },
          },
        };
        if (data) {
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment,@typescript-eslint/no-unsafe-member-access
          msg.data = {
            ...data,
          };
        }
        console.log(msg);
        const response = await admin.messaging().sendEachForMulticast(msg);
        console.log(response);
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment,@typescript-eslint/no-unsafe-member-access
        successCount = response.successCount;
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment,@typescript-eslint/no-unsafe-member-access
        failureCount = response.failureCount;
        response.responses.forEach((r) => {
          if (!r.success && r.error) {
            // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment,@typescript-eslint/no-unsafe-member-access
            const code = (r.error as any).code ?? 'unknown';
            errorCodes.push(code);
            console.error('FCM send error:', code, r.error?.message);
          }
        });
      }
      return { successCount, failureCount, errorCodes };
    } catch (e) {
      console.error(e);
      return { successCount: 0, failureCount: registrationTokens.length, errorCodes: ['exception'] };
    }
  }
}
