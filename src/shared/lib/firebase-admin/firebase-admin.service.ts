import { Injectable } from '@nestjs/common';
import * as admin from 'firebase-admin';
import { chunk } from '../../utils/common.utils';

@Injectable()
export class FirebaseAdminService {
  async appPush(message: string, registrationTokens: string[], data?: any) {
    try {
      let chunks;
      let successCount = 0;
      if (registrationTokens.length > 100) {
        chunks = chunk(100, registrationTokens);
      }
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      if (chunks?.length > 0) {
        for (const tokens of chunks) {
          successCount += await this.appPush(message, tokens, data);
        }
      } else {
        const msg: any = {
          notification: {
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
      }
      return successCount;
    } catch (e) {
      console.error(e);
      return 0;
    }
  }
}
