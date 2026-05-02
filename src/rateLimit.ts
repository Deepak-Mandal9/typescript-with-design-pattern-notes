// Step 1: What do we need to remember?
//   → How many times each user was notified
//   → When their current time window started
//
// Step 2: What data structure?
//   → Map<userId, { count: number, windowStart: number }>
//   → One entry per user, resets every 60 seconds
//
// Step 3: What is the logic on each send()?
//
//   a) Look up the user in the map
//   b) If no entry → first call, create entry { count: 1, windowStart: now }
//   c) If entry exists:
//      - Has 60s passed since windowStart? → reset count to 1, update window
//      - Still within window AND count >= maxPerMinute → throw Error
//      - Still within window AND count < maxPerMinute  → increment count
//   d) If we didn't throw → delegate to wrapped service

// Visualising the window for userId 'user_42':
//
// t=0s   send #1 → count=1  window=[0s,  60s]  ✅ allowed
// t=10s  send #2 → count=2  window=[0s,  60s]  ✅ allowed
// t=20s  send #3 → count=3  window=[0s,  60s]  ✅ allowed
// t=30s  send #4 → count=3  window=[0s,  60s]  ❌ Rate limit exceeded
// t=61s  send #5 → count=1  window=[61s,121s]  ✅ allowed (new window)

type UserWindow = { count: number; windowStart: number };

class RateLimitDecorator implements NotificationService {
  // Internal state — tracks per-user call history
  private readonly userWindows = new Map<string, UserWindow>();
  private readonly windowMs   = 60 * 1000; // 60 seconds

  constructor(
    private readonly notification:  NotificationService,
    private readonly maxPerMinute:  number = 3,
  ) {}

  async send(userID: string, message: string): Promise<void> {
    const now    = Date.now();
    const window = this.userWindows.get(userID);

    if (!window) {
      // First call for this user — initialise window
      this.userWindows.set(userID, { count: 1, windowStart: now });
    } else if (now - window.windowStart > this.windowMs) {
      // Window expired — reset for new minute
      this.userWindows.set(userID, { count: 1, windowStart: now });
    } else if (window.count >= this.maxPerMinute) {
      // Within window, limit reached — reject
      throw new Error(`Rate limit exceeded for user: ${userID}`);
    } else {
      // Within window, under limit — increment
      window.count++;
    }

    await this.notification.send(userID, message);
  }
}
    
//The sliding window counter is a standard rate-limiting algorithm used in real systems — Redis implements it natively with INCR + EXPIRE. 
//In production, you'd store this state in Redis (not in-memory) so it works across multiple server instances. But the logic is identical.
