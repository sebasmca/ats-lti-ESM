import { INestApplication, Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  async onModuleInit(): Promise<void> {
    await this.$connect();
  }

  async enableShutdownHooks(app: INestApplication): Promise<void> {
    // Prisma Client typings omiten 'beforeExit' en algunas versiones; existe en runtime
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (this as any).$on('beforeExit', async () => {
      await app.close();
    });
  }
}

