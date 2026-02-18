import { EnedisAccessTokenResponse } from '@/server/routers/enedis/enedis.schema'
import { fetchWithRetry } from '../fetchWithRetry'
import { add } from 'date-fns'

/** This follows the Singleton pattern, to make sure we don't create many useless tokens.*/
export class EnedisAuthorizationToken {
  private static instance: EnedisAuthorizationToken
  private token: string
  private lastTokenCreation: Date

  private constructor(token: string, lastTokenCreation: Date) {
    this.token = token
    this.lastTokenCreation = lastTokenCreation
  }

  private isTokenExpired(): boolean {
    const now = new Date()
    const tokenExpirationTime = 60 * 60 * 3 + 60 * 30 // 3 hours + 30 minutes
    const tokenExpirationDate = add(this.lastTokenCreation, {
      seconds: tokenExpirationTime,
    })
    return now > tokenExpirationDate
  }

  private static getEnedisAuthorizationToken = async () => {
    const ENEDIS_AUTHORIZATION_HEADER =
      'Basic ' +
      btoa(
        process.env.NEXT_PUBLIC_ENEDIS_CLIENT_ID +
          ':' +
          process.env.ENEDIS_CLIENT_SECRET,
      )

    const { data } = await fetchWithRetry<EnedisAccessTokenResponse>(
      process.env.ENEDIS_BASE_URL + '/oauth2/v3/token',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Authorization: ENEDIS_AUTHORIZATION_HEADER,
        },
        body: new URLSearchParams({
          grant_type: 'client_credentials',
        }),
      },
    )

    return data.access_token
  }

  public static async getOrCreate(): Promise<string> {
    if (!EnedisAuthorizationToken.instance) {
      const token = await EnedisAuthorizationToken.getEnedisAuthorizationToken()
      EnedisAuthorizationToken.instance = new EnedisAuthorizationToken(
        token,
        new Date(),
      )
      return token
    }
    if (EnedisAuthorizationToken.instance.isTokenExpired()) {
      const token = await EnedisAuthorizationToken.getEnedisAuthorizationToken()
      EnedisAuthorizationToken.instance.token = token
      EnedisAuthorizationToken.instance.lastTokenCreation = new Date()
      return token
    }
    return EnedisAuthorizationToken.instance.token
  }
}
