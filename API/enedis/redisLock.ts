import { TRPCError } from '@trpc/server'
import { Redis } from '@upstash/redis'

/**
 * This function checks if the Enedis service is locked in Redis.
 * If it is locked, it throws a TRPCError with the code 'SERVICE_UNAVAILABLE'.
 * If it is not locked, it sets the enedis lock in Redis to 'true'.
 */
export const exitOrLockEnedis = async () => {
  const redis = Redis.fromEnv()
  const isLocked =
    (await redis.get(process.env.REDIS_ENEDIS_LOCK_NAME || 'allEnvsLock')) ==
    'true'
  if (isLocked) {
    throw new TRPCError({
      code: 'SERVICE_UNAVAILABLE',
      message:
        'The service is temporarily unavailable. Please try again in a few minutes.',
    })
  }
  // The lock expires in 3 minutes to avoid deadlocks
  await redis.set(process.env.REDIS_ENEDIS_LOCK_NAME || 'allEnvsLock', 'true', {
    ex: 180,
  })
}

/** This function unlocks Enedis by removing the lock in redis. */
export const unlockEnedis = async () => {
  const redis = Redis.fromEnv()
  await redis.del(process.env.REDIS_ENEDIS_LOCK_NAME || 'allEnvsLock')
}
