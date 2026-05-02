/**
 * 
 * What problem does Singleton solve?
Some objects in your system should only ever exist once — shared across the entire app. Creating multiples causes bugs, resource exhaustion, or inconsistent state.
Real examples you'll encounter on day one:

Database connection pool
App configuration / env loader
Logger instance
Cache client (Redis)
Feature flag service
 */
// In real apps, flags come from a remote config server.
// The constructor is async — so we need an async factory method.

type FlagMap = Map<string, boolean>;

class FeatureFlagService {
/**
 * Holds the singleton instance of the FeatureFlagService class.
 * Initialized as null and populated only once when the service is first requested.
 * Ensures that only a single instance of FeatureFlagService exists throughout the application lifecycle.
 * @private
 * @static
 */
  private static instance: FeatureFlagService | null = null;
  private readonly flags: FlagMap;

  private constructor(flags: FlagMap) {
    this.flags = flags;
    // Constructor is now pure — no async work here
  }

  // Async factory method — loads flags once, then caches
  static async getInstance(): Promise<FeatureFlagService> {
    if (!FeatureFlagService.instance) {
      const flags = await FeatureFlagService.loadFromRemote();
      FeatureFlagService.instance = new FeatureFlagService(flags);
    }
    return FeatureFlagService.instance;
  }

  // Simulates a 500ms config server call
  private static async loadFromRemote(): Promise<FlagMap> {
    console.log('Loading feature flags from config server...');
    await new Promise(res => setTimeout(res, 500));
    return new Map([
      ['upi_v2_enabled',   true],
      ['new_checkout_ui',  false],
      ['dark_mode_beta',   true],
      ['instant_refund',   false],
    ]);
  }

  // Safe read — never throws, unknown flags return false
  isEnabled(flagName: string): boolean {
    return this.flags.get(flagName) ?? false;
  }

  // Useful for debugging in staging environments
  getAllFlags(): Record<string, boolean> {
    return Object.fromEntries(this.flags);
  }

  // Test helper — resets singleton between test runs
  static _resetForTesting(): void {
    FeatureFlagService.instance = null;
  }
}

// ── Usage at app startup ─────────────────────────────────
const flags = await FeatureFlagService.getInstance();
// "Loading feature flags..." — printed once

flags.isEnabled('upi_v2_enabled');   // true
flags.isEnabled('new_checkout_ui');  // false
flags.isEnabled('unknown_flag');     // false — safe default ✅

const flags2 = await FeatureFlagService.getInstance();
console.log(flags === flags2);          // true — same instance ✅
    



