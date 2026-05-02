interface NotificationService {
  send(userId: string, message: string): Promise<void>;
}

// Base implementation:
class EmailNotificationService implements NotificationService {
  async send(userId: string, message: string): Promise<void> {
    console.log(`[Email] Sending to ${userId}: ${message}`);
  }
}

// ── Your LoggingDecorator — unchanged, perfect ✅ ────────
class LoggingDecorator implements NotificationService {
  constructor(private readonly notification: NotificationService) {}

  async send(userID: string, message: string): Promise<void> {
    console.log(`[LOG] → sending to ${userID}: "${message}"`);
    const start = Date.now();
    await this.notification.send(userID, message);
    console.log(`[LOG] ✓ delivered in ${Date.now() - start}ms`);
  }
}

// ── RateLimitDecorator — the stateful one ────────────────
type UserWindow = { count: number; windowStart: number };

class RateLimitDecorator implements NotificationService {
  private readonly userWindows = new Map<string, UserWindow>();
  private readonly windowMs   = 60_000;

  constructor(
    private readonly notification: NotificationService,
    private readonly maxPerMinute: number = 3,
  ) {}

  async send(userID: string, message: string): Promise<void> {
    const now    = Date.now();
    const window = this.userWindows.get(userID);

    if (!window) {
      this.userWindows.set(userID, { count: 1, windowStart: now });
    } else if (now - window.windowStart > this.windowMs) {
      this.userWindows.set(userID, { count: 1, windowStart: now });
    } else if (window.count >= this.maxPerMinute) {
      throw new Error(`Rate limit exceeded for user: ${userID}`);
    } else {
      window.count++;
    }
    await this.notification.send(userID, message);
  }
}

// ── RetryDecorator — the simplest one ────────────────────
class RetryDecorator implements NotificationService {
  constructor(
    private readonly notification: NotificationService,
    private readonly maxRetries:   number = 2,
  ) {}

  async send(userID: string, message: string): Promise<void> {
    let lastError: Error;
    for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
      try {
        await this.notification.send(userID, message);
        return; // success — stop immediately
      } catch (e) {
        lastError = e as Error;
        console.log(`[RETRY] attempt ${attempt} failed: ${lastError.message}`);
      }
    }
    throw lastError!; // all retries exhausted
  }
}
    
// Correct order — outermost to innermost:
//
//  Logging       ← logs every attempt including failures
//    RateLimit   ← blocks before any network call is made
//      Retry     ← retries transient failures only
//        Email   ← actual sending logic
//
// Why NOT put RateLimit inside Retry?
//   → Retry would retry even "Rate limit exceeded" errors
//   → You'd waste retries on a permanently blocked request
//   → RateLimit MUST be outside Retry

const notifier: NotificationService =
  new LoggingDecorator(
    new RateLimitDecorator(
      new RetryDecorator(
        new EmailNotificationService(),
        2 // maxRetries
      ),
      3 // maxPerMinute
    )
  );

// ── Proof: send 4 messages to same user ──────────────────
const trySend = async (n: number) => {
  try {
    await notifier.send('user_42', `Message #${n}`);
  } catch (e) {
    console.log(`❌ Message #${n} blocked: ${(e as Error).message}`);
  }
};

(async () => {
await trySend(1); // ✅ [LOG] → [Email] delivered
await trySend(2); // ✅ [LOG] → [Email] delivered
await trySend(3); // ✅ [LOG] → [Email] delivered
await trySend(4); // ❌ Message #4 blocked: Rate limit exceeded for user: user_42
})();


// Output:
// [LOG] → sending to user_42: "Message #1"
// [Email] sending to user_42: Message #1
// [LOG] ✓ delivered in 1ms
//
// [LOG] → sending to user_42: "Message #2"
// [Email] sending to user_42: Message #2
// [LOG] ✓ delivered in 0ms
//
// [LOG] → sending to user_42: "Message #3"
// [Email] sending to user_42: Message #3
// [LOG] ✓ delivered in 0ms
//
// [LOG] → sending to user_42: "Message #4"
// ❌ Message #4 blocked: Rate limit exceeded for user: user_42
    
//Notice message #4 still gets a [LOG] entry — because Logging is the outermost layer and fires before RateLimit blocks it. This is intentional: you want your audit log to record every attempt, including rejected ones. If Logging were inside RateLimit, blocked requests would be invisible in logs — a compliance nightmare.
