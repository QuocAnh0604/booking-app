interface ApiErrorPayload {
  readonly message?: string | readonly string[];
}

interface AxiosLikeError {
  readonly response?: {
    readonly data?: ApiErrorPayload;
  };
}

export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (typeof error === 'object' && error !== null && 'response' in error) {
    const message = (error as AxiosLikeError).response?.data?.message;
    if (Array.isArray(message)) return message.join(', ');
    if (typeof message === 'string' && message.length > 0) return message;
  }
  return fallback;
}

/** Awaits `action` and toasts the real outcome, so a failed request never reads as saved. */
export async function
  toastOutcome(
    action: Promise<unknown>,
    toast: (message: string) => void,
    success: string,
    failure: string,
  ): Promise<boolean> {
  try {
    await action;
    toast(success);
    return true;
  } catch (error: unknown) {
    toast(getApiErrorMessage(error, failure));
    return false;
  }
}
