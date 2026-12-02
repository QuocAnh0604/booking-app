import { Injectable } from '@nestjs/common';
import { createHash } from 'node:crypto';
import {
  AuthenticationStorage,
  type RefreshTokenRecord,
  type RefreshTokenStore as RefreshTokenStoreContract,
} from '@nestjs/authentication';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RefreshToken } from '../entities/refresh-token.entity';

/**
 * PostgreSQL storage for the refresh-token rotation managed by TokenService.
 * A detected token reuse signs the user out from every current token client.
 */
@Injectable()
export class RefreshTokenStore implements RefreshTokenStoreContract {
  constructor(
    @InjectRepository(RefreshToken)
    private readonly repository: Repository<RefreshToken>,
    storage: AuthenticationStorage,
  ) {
    storage.registerSource({ refreshTokens: this });
  }

  async getRefreshToken(
    tokenHash: string,
  ): Promise<RefreshTokenRecord | undefined> {
    const token = await this.repository.findOneBy({ tokenHash });
    if (!token) return undefined;

    return {
      id: token.tokenHash,
      familyId: token.familyId,
      userId: token.userId,
      createdAt: token.createdAt,
      expiresAt: token.expiresAt,
      familyExpiresAt: token.familyExpiresAt,
      ...(token.usedAt ? { usedAt: token.usedAt } : {}),
      ...(token.claims ? { claims: token.claims } : {}),
    };
  }

  async findUserId(refreshToken: string): Promise<string | undefined> {
    const tokenHash = createHash('sha256')
      .update(refreshToken)
      .digest('base64url');
    const token = await this.repository.findOneBy({ tokenHash });
    return token?.userId;
  }

  async saveRefreshToken(record: RefreshTokenRecord): Promise<void> {
    // If another request has already revoked this family, a concurrent token
    // rotation must not revive it by inserting a fresh, unrevoked row.
    const familyRevoked = await this.isRefreshTokenFamilyRevoked(
      record.familyId,
    );

    await this.repository.save(
      this.repository.create({
        userId: record.userId,
        tokenHash: record.id,
        familyId: record.familyId,
        createdAt: record.createdAt,
        expiresAt: record.expiresAt,
        familyExpiresAt: record.familyExpiresAt,
        usedAt: record.usedAt ?? null,
        revokedAt: familyRevoked ? new Date() : null,
        claims: record.claims ?? null,
      }),
    );
  }

  async markRefreshTokenUsed(id: string, at: Date): Promise<boolean> {
    const result = await this.repository
      .createQueryBuilder()
      .update(RefreshToken)
      .set({ usedAt: at })
      .where('"tokenHash" = :id', { id })
      .andWhere('"usedAt" IS NULL')
      .andWhere('"revokedAt" IS NULL')
      .execute();

    return (result.affected ?? 0) === 1;
  }

  async revokeRefreshTokenFamily(familyId: string): Promise<void> {
    await this.repository
      .createQueryBuilder()
      .update(RefreshToken)
      .set({ revokedAt: new Date() })
      .where('"familyId" = :familyId', { familyId })
      .andWhere('"revokedAt" IS NULL')
      .execute();
  }

  async isRefreshTokenFamilyRevoked(familyId: string): Promise<boolean> {
    const revokedCount = await this.repository
      .createQueryBuilder('refreshToken')
      .where('refreshToken."familyId" = :familyId', { familyId })
      .andWhere('refreshToken."revokedAt" IS NOT NULL')
      .getCount();

    return revokedCount > 0;
  }

  async revokeUserRefreshTokens(userId: string): Promise<void> {
    await this.repository
      .createQueryBuilder()
      .update(RefreshToken)
      .set({ revokedAt: new Date() })
      .where('"userId" = :userId', { userId })
      .andWhere('"revokedAt" IS NULL')
      .execute();
  }
}
