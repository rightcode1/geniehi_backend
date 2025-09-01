import { SolapiMessageService } from 'solapi';

export class SolapiUtils {
  static async sendSMS(params: { text: string; to: string }) {
    const solapiMessageService: SolapiMessageService = new SolapiMessageService(
      process.env.SOLAPI_API_KEY!,
      process.env.SOLAPI_SECRET_KEY!,
    );
    return await solapiMessageService.send({
      ...params,
      from: process.env.SOLAPI_SENDER!,
    });
  }
}
