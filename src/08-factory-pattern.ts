/**
 * ---- Practice Problem — @Factory Pattern ---

Scenario: You're at a logistics startup (think Delhivery / Shiprocket). The platform supports multiple shipping carriers — BlueDart, FedEx, Delhivery, and India Post. Each carrier has a different API but the platform needs to call bookShipment() and trackShipment() on all of them uniformly.
A junior wrote this:
typescript
@function bookShipment(carrier: string, order: Order) {
  if (carrier === 'BLUEDART') {
    const api = new BlueDartAPI();
    api.createShipment(order);
  } else if (carrier === 'FEDEX') {
    const api = new FedExClient();
    api.schedulePickup(order);
  }
  // ... and so on
}

Your tasks — in TypeScript:

-- 1. Define the ShippingCarrier interface with bookShipment() and trackShipment()
-- 2. Write two concrete implementations — BlueDartCarrier and FedExCarrier
-- 3. Write a ShippingCarrierFactory using the Record<K, V> map pattern from the TS tips tab
-- 4. Write the LogisticsService that uses the factory — it should never import a concrete carrier class
 */



class Order {
    constructor(public id:string){}
}

// ---- 1. interface ------
interface ShippingCarrier {
    bookShipment(bookingID: string ): void;
    trackShipment(bookingID: string) : void;
}

// ---- 2. Concrete carriers ----
class BlueDartCarrier implements ShippingCarrier {
    bookShipment(bookingID: string): void {
        console.log(`[BlueDart] Booking shipment: ${bookingID}`);
    }
    trackShipment(bookingID: string): void {
        console.log(`[BlueDart] Tracking shipment: ${bookingID}`);
    }
}

class FedexCarrier implements ShippingCarrier {
    bookShipment(bookingID: string): void {
        console.log(`[Fedex] Booking shipment: ${bookingID}`);
    }
    trackShipment(bookingID: string): void {
        console.log(`[Fedex] Tracking shipment: ${bookingID}`);
    }
}

// ----- 3. Factory class -----
// type CarrierType = 'BLUEDART' | 'FEDEX'; // clean keys
//Add one line to the factory registry
type CarrierType = 'BLUEDART' | 'FEDEX' | 'DELHIVERY'; //+1 here

class ShippingCarrierFactory {
    private static readonly registry: Record<CarrierType, () => ShippingCarrier> = {
        BLUEDART: () => new BlueDartCarrier(),
        FEDEX: () => new FedexCarrier(),
        DELHIVERY: () => new DelhiveryCarrier(),
    };

    static create(type: CarrierType) : ShippingCarrier {
        const factory = this.registry[type];
        if (!factory) {
            throw new Error(`Unknown carrier type: ${type}`);
        }
        return factory();
    }
}

// ── 4. LogisticsService — the proof it works ─────────────
// Notice: no import of BlueDartCarrier or FedExCarrier here.
class LogisticsService {
  processOrder(order: Order, carrierType: CarrierType): void {
    const carrier = ShippingCarrierFactory.create(carrierType);

    carrier.bookShipment(order.id);
    console.log(`Order ${order.id} booked via ${carrierType}`);

    carrier.trackShipment(order.id);
    console.log(`Order ${order.id} tracking active`);
  }
}

// ── Usage ────────────────────────────────────────────────
const service = new LogisticsService();
service.processOrder({ id: 'ORD-001' }, 'BLUEDART');
service.processOrder({ id: 'ORD-002' }, 'FEDEX');

/**
 * Adding Delhivery carrier -- zero changes to existing code @OCP (open/close principle)
 */
class DelhiveryCarrier implements ShippingCarrier {
    bookShipment(bookingID: string): void {
        console.log(`[Delhivery] Creating waybill: ${bookingID}`);
    // Delhivery uses a "waybill" concept, not a "booking"
    // But the interface contract is still satisfied ✅
    }

    trackShipment(bookingID: string): void {
        console.log(`[Delhivery] Scanning AWB: ${bookingID}`);
    }
}
// Step 3: Nothing else changes.
// LogisticsService  — untouched ✅
// BlueDartCarrier   — untouched ✅
// FedExCarrier      — untouched ✅
// All existing tests — still pass ✅

// TypeScript enforces it: if CarrierType has DELHIVERY
// but the registry doesn't — compile error immediately.



/**Robust @error handling — what production factories look like */

/**
 * try standard
// Problem: CarrierType union only covers compile-time safety.
// At runtime, carrier strings often come from a DB or API
// where TypeScript can't protect you.

class ShippingCarrierFactory {
  private static readonly registry: Record<string, () => ShippingCarrier> = {
    BLUEDART:    () => new BlueDartCarrier(),
    FEDEX:       () => new FedExCarrier(),
    DELHIVERY:   () => new DelhiveryCarrier(),
    INDIA_POST:  () => new IndiaPostCarrier(),
  };

  static create(type: string): ShippingCarrier {
    const factory = this.registry[type.toUpperCase()]; // normalise case
    if (!factory) {
      throw new Error(
        `Unsupported carrier: "${type}". ` +
        `Supported: ${Object.keys(this.registry).join(', ')}`
      );
    }
    return factory();
  }

  // Runtime registration — plugins can add carriers dynamically
  static register(type: string, factory: () => ShippingCarrier): void {
    if (this.registry[type]) {
      throw new Error(`Carrier "${type}" is already registered`);
    }
    this.registry[type] = factory;
    console.log(`Carrier registered: ${type}`);
  }
}

// A 3rd-party plugin can register at startup:
ShippingCarrierFactory.register('ECOM_EXPRESS', () => new EcomExpressCarrier());

// Now works without touching the factory file at all ✅
ShippingCarrierFactory.create('ECOM_EXPRESS');
 */



/**
 * The one mental model to carry forward
Every pattern you'll learn from here follows this same three-layer structure — memorise it now:
Abstraction  (interface)        ← everyone depends on this
     ↑
Concrete classes                ← implement the abstraction
     ↑
Factory / Registry              ← decides which concrete to build
     ↑
Caller (Service)                ← only knows the abstraction
 */