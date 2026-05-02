type Priority    = 'STANDARD' | 'EXPRESS';
type VehicleType = 'BIKE' | 'CAR';

class DeliverJob {
    readonly orderId: string;
    readonly pickupAddress: string;
    readonly dropAddress: string;
    readonly priority: Priority;
    readonly maxRetries: number;
    readonly vehicleType: VehicleType;
    readonly scheduledAt?: Date;
    readonly specialInstructions?: string;

    constructor (builder : DeliverJobBuilder) {
        this.orderId = builder.orderId;
        this.pickupAddress = builder.pickupAddress;
        this.dropAddress = builder.dropAddress;
        this.priority = builder.priority;
        this.maxRetries = builder.maxRetries;
        this.vehicleType = builder.vehicleType;
        this.scheduledAt = builder.scheduledAt;
        this.specialInstructions = builder.specialInstructions;
    }

}

class DeliverJobBuilder { 
    readonly orderId: string;
    readonly pickupAddress: string;
    readonly dropAddress: string;

    priority: Priority = 'STANDARD';
    maxRetries: number = 3;
    vehicleType: VehicleType = 'BIKE';
    scheduledAt?: Date;
    specialInstructions?: string;

    constructor (orderId : string, pickupAddress: string, dropAddress: string) {
        this.orderId = orderId;
        this.pickupAddress = pickupAddress;
        this.dropAddress = dropAddress;
    }

    withPriority(priority: 'STANDARD' | 'EXPRESS'): this {
        this.priority = priority;
        return this;
    }

    withMaxRetries(maxRetries :number): this {
        this.maxRetries = maxRetries;
        return this;
    }

    withVehicleType(vehicleType: 'BIKE'| 'CAR'): this {
        this.vehicleType = vehicleType;
        return this;
    }

    withScheduleAt(scheduledAt: Date): this {
        this.scheduledAt = scheduledAt;
        return this;
    }

    withSpecialInstructions(specialInstructions: string): this {
        this.specialInstructions = specialInstructions;
        return this
    }

    build(): DeliverJob {
        if (this.orderId.length <= 0) {
            throw new Error("Order id cannot be empty")
        }

        if (this.dropAddress.length <= 0) {
            throw new Error("Drop address cannot be empty");
        }

        if (this.pickupAddress.length <=0) {
            throw new Error("Pick up address cannot be empty");
        }

        if (this.pickupAddress === this.dropAddress) {
            throw new Error("pickupAddress and dropAddress cannot be the same")
        }

        if (this.priority === 'EXPRESS' && this.vehicleType === 'BIKE') {
            throw new Error("EXPRESS priority requires vehicleType 'CAR' ");
        }

        return new DeliverJob(this);
    }

}

let bikeDelivery =  new DeliverJobBuilder("123xyz", "line of road", "seas of lake")
                        .withPriority('STANDARD')
                        .withVehicleType('BIKE')
                        .build()

let carDelivery =  new DeliverJobBuilder("123abc", "straight road", "line of lake")
                        .withPriority('EXPRESS')
                        .withVehicleType('CAR')
                        .withSpecialInstructions('Handle with care')
                        .build()

console.log(bikeDelivery.specialInstructions); // undefined — not "none" ✅
console.log(carDelivery.specialInstructions);  // "Handle with care"    ✅

