// cspell: word retryable
import { AllRetriesFailedError, StatusCodeError } from '@/server/errors'

// Fetch wrapper with retry and timeout functionality
interface FetchWithRetryOptions extends RequestInit {
  timeout?: number
  retries?: number
  retryDelay?: number
  retryableStatusCodes?: number[]
}

export const fetchWithRetry = async <T>(
  url: string,
  options: FetchWithRetryOptions = {},
): Promise<{ data: T }> => {
  const {
    timeout = 2500,
    retries = 5,
    retryDelay = 1200,
    retryableStatusCodes = [500, 502, 503, 504, 429],
    ...fetchOptions
  } = options

  for (let retry = 0; retry <= retries; retry++) {
    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), timeout)

      const response = await fetch(url, {
        ...fetchOptions,
        signal: controller.signal,
      })

      clearTimeout(timeoutId)

      if (!response.ok) {
        throw new StatusCodeError({
          message: `HTTP error! status: ${response.status}`,
          statusCode: response.status,
          originalErrorMessage: await response.text(),
        })
      }
      const data = (await response.json()) as T
      return { data }
    } catch (error) {
      if (
        error instanceof StatusCodeError &&
        !retryableStatusCodes.includes(error.statusCode)
      ) {
        // If we did get a response with a non-retryable status code, we don't retry
        console.error(
          `Non-retryable HTTP error for ${url}:`,
          error.statusCode,
          error.originalErrorMessage,
        )
        throw new AllRetriesFailedError(
          `Non-retryable HTTP error for ${url}: ${error.statusCode} - ${error.originalErrorMessage}`,
        )
      }

      const lastError =
        error instanceof Error ? error : new Error(String(error))

      console.error(`Attempt ${retry + 1} failed:`, lastError.message)

      if (retry < retries) {
        await new Promise((resolve) => setTimeout(resolve, retryDelay))
      }
    }
  }

  throw new AllRetriesFailedError(`All retries failed for ${url}`)
}
