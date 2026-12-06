/** Workers needed to keep up, when each handles one message at a time. */
export function workersNeeded(perMinute: number, secondsEach: number): number {
  return Math.ceil((perMinute * secondsEach) / 60);
}

/** Messages left waiting after some minutes with a fixed number of workers. */
export function backlogAfter(
  minutes: number,
  perMinute: number,
  secondsEach: number,
  workers: number,
): number {
  const handledPerMinute = (workers * 60) / secondsEach;
  return Math.max(0, Math.round((perMinute - handledPerMinute) * minutes));
}

/** A job that outlasts the visibility timeout is handed to a second worker. */
export function isProcessedTwice(
  processingSeconds: number,
  visibilityTimeout: number,
): boolean {
  return processingSeconds > visibilityTimeout;
}
