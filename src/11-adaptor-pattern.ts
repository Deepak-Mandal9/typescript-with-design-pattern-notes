// ── Target interface — sync version (SDKs fire-and-forget) ─
interface AnalyticsTracker {
  trackEvent(event: string, properties: Record<string, unknown>): void;
  identifyUser(userId: string, traits: Record<string, unknown>): void;
}

// ── Mixpanel SDK — people is a nested object ─────────────
class MixpanelSDK {
  track(eventName: string, props: object): void {
    console.log(`[Mixpanel] track: ${eventName}`, props);
  }
  people = {                                          // ← fixed
    set: (distinctId: string, attributes: object): void => {
      console.log(`[Mixpanel] people.set: ${distinctId}`, attributes);
    }
  };
}

// ── Amplitude SDK — flat methods ─────────────────────────
class AmplitudeSDK {
  logEvent(name: string, eventProperties: object): void {
    console.log(`[Amplitude] logEvent: ${name}`, eventProperties);
  }
  setUserProperties(id: string, userProps: object): void {
    console.log(`[Amplitude] setUserProperties: ${id}`, userProps);
  }
}

// ── MixpanelAdapter ───────────────────────────────────────
class MixpanelAdapter implements AnalyticsTracker {
  constructor(private readonly sdk: MixpanelSDK) {}

  trackEvent(event: string, properties: Record<string, unknown>): void {
    this.sdk.track(event, properties);              // ← no async needed
  }
  identifyUser(userId: string, traits: Record<string, unknown>): void {
    this.sdk.people.set(userId, traits);            // ← fixed nested call
  }
}

// ── AmplitudeAdapter ──────────────────────────────────────
class AmplitudeAdapter implements AnalyticsTracker {
  constructor(private readonly sdk: AmplitudeSDK) {}

  trackEvent(event: string, properties: Record<string, unknown>): void {
    this.sdk.logEvent(event, properties);
  }
  identifyUser(userId: string, traits: Record<string, unknown>): void {
    this.sdk.setUserProperties(userId, traits);
  }
}

// ── AnalyticsService — delegates both capabilities ────────
class AnalyticsService {
  constructor(private readonly tracker: AnalyticsTracker) {}

  trackEvent(name: string, props: Record<string, unknown>): void {
    this.tracker.trackEvent(name, props);
  }
  identifyUser(userId: string, traits: Record<string, unknown>): void {
    this.tracker.identifyUser(userId, traits);      // ← added
  }
}

// ── Wiring — one line to switch provider ──────────────────
const analytics = new AnalyticsService(
  new AmplitudeAdapter(new AmplitudeSDK())        // ← () added
);

// Switch to Mixpanel — AnalyticsService untouched ✅
const analytics2 = new AnalyticsService(
  new MixpanelAdapter(new MixpanelSDK())
);

// Usage
analytics.trackEvent('purchase', { item: 'Burger', price: 150 });
analytics.identifyUser('user_42', { plan: 'premium', city: 'Chennai' });
    
//The one rule that ties all four fixes together: interface and implementations must be identical in return type and async-ness. If the interface says void, every implementation returns void. If the interface says Promise<void>, every implementation is async. TypeScript enforces this at compile time — so the error appears immediately, not at runtime.
