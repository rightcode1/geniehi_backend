import { DynamicModule, Module } from '@nestjs/common';
import { FirebaseAdminService } from './firebase-admin.service';
import * as admin from 'firebase-admin';

@Module({
  imports: [],
})
export class FirebaseAdminModule {
  constructor() {
    admin.initializeApp({
      credential: admin.credential.applicationDefault(),
    });
  }
  static register(): DynamicModule {
    return {
      module: FirebaseAdminModule,
      providers: [FirebaseAdminService],
      exports: [FirebaseAdminService],
    };
  }
}
