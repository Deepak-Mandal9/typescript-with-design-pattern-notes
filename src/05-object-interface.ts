//Object type annotation

let product: { id: number, name: string} = {
    id : 1,
    name: "book",
};

//Interface 

interface Product {
    id : string,
    name: string,
    quantity: number,
    ssn?: string, //optional property
    readonly seq: number; //reaonly property
}

let newProduct: Product = {
    id: "a1",
    name: "car",
    quantity: 20,
    seq: 123,
    price: 210,
    getDiscount(percentage: number): number {
        return this.price * (percentage/100);
    },
    finalPrice(): number {
        return this.price - this.getDiscount(10);
    }

}

// newProduct.seq = 54

//newProduct.seq = 456 // Error: cannot assign to 'seq'beaccuase it is a read-only property.


interface Product {
    name: string,
    price: number,
    getDiscount(percentage: number): number,
    finalPrice():number,

}

let laptop: Product = {
    name: "MacBook Pro",
    price: 2000,
    seq:781,
    id: "101",
    quantity: 12,
    getDiscount(percentage: number): number {
        return this.price * (percentage/100);
    },
    finalPrice(): number {
        return this.price - this.getDiscount(10);
    },
}

console.log( laptop.getDiscount(10), 
    "\nFinal price after discount ", laptop.finalPrice())
