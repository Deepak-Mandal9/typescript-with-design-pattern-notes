// ── Interfaces ────────────────────────────────────────────
interface Observer<T> {
  update(event: T): Promise<void>;
}

interface Observable<T> {
  subscribe(observer: Observer<T>): void;
  unsubscribe(observer: Observer<T>): void;
  notify(event: T): Promise<void>;            // ← fixed
}

// ── Event type ────────────────────────────────────────────
interface DeliveryCompletedEvent {
  deliveryId:       string;
  orderId:          string;
  partnerId:        string;
  customerId:       string;
  completedAt:      Date;
  timeTakenMinutes: number;
}

// ── Publisher ─────────────────────────────────────────────
class DeliveryService implements Observable<DeliveryCompletedEvent> {
  private observers: Observer<DeliveryCompletedEvent>[] = [];

  subscribe(observer: Observer<DeliveryCompletedEvent>): void {
    this.observers.push(observer);
  }
  unsubscribe(observer: Observer<DeliveryCompletedEvent>): void {
    this.observers = this.observers.filter(o => o !== observer);
  }
  async notify(event: DeliveryCompletedEvent): Promise<void> {
    await Promise.all(this.observers.map(o => o.update(event)));
  }

  // Domain method — sets status, builds full event, notifies
  async completeDelivery(
    deliveryId: string, orderId: string,
    partnerId:  string, customerId: string,
    timeTakenMinutes: number
  ): Promise<void> {
    console.log(`[Delivery] ${deliveryId} marked COMPLETED`);
    await this.notify({
      deliveryId, orderId, partnerId,
      customerId, timeTakenMinutes,
      completedAt: new Date(),
    });
  }
}

// ── Observers — each owns its own reaction ────────────────
class RatingObserver implements Observer<DeliveryCompletedEvent> {
  async update(e: DeliveryCompletedEvent): Promise<void> {
    console.log(`[Rating]    → Prompting ${e.customerId} to rate order ${e.orderId}`);
  }
}
class PayoutObserver implements Observer<DeliveryCompletedEvent> {
  async update(e: DeliveryCompletedEvent): Promise<void> {
    console.log(`[Payout]    → Triggering earnings for partner ${e.partnerId}`);
  }
}
class AnalyticsObserver implements Observer<DeliveryCompletedEvent> {
  async update(e: DeliveryCompletedEvent): Promise<void> {
    console.log(`[Analytics] → Delivery ${e.deliveryId} took ${e.timeTakenMinutes}min`);
  }
}

// ── Wiring + usage ────────────────────────────────────────
const deliveryService = new DeliveryService();
deliveryService.subscribe(new RatingObserver());
deliveryService.subscribe(new PayoutObserver());
deliveryService.subscribe(new AnalyticsObserver());

await deliveryService.completeDelivery(
  'DEL-001', 'ORD-001', 'partner_7', 'customer_42', 28
);

// Output (all parallel):
// [Delivery]  DEL-001 marked COMPLETED
// [Rating]    → Prompting customer_42 to rate order ORD-001
// [Payout]    → Triggering earnings for partner partner_7
// [Analytics] → Delivery DEL-001 took 28min
    
//The key separation to remember: notify() is the infrastructure concern — it knows how to broadcast to observers. completeDelivery() is the domain concern — it knows what a completed delivery means. They're two different responsibilities living in the same class, but clearly separated.
