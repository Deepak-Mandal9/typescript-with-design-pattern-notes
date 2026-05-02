//Basic function with types

function add (a:number, b: number): number {
    return  a+b;
}

//with optional parameters

function greet(name: string, greeting?: string): string {
    if (greeting) {
        return `${greeting}, ${name}`
    }
    
    return `Hello, ${name} how are you!`;
}

// console.log(greet("Deepak"));
// console.log(greet("Deepak", "Namaste"));


// Default parameters

function multiply( a: number, b: number = 1): number {
    return a*b;
}

// console.log(multiply(3,4));
// console.log(multiply(100));

//Rest parameters for multiple arguments
function sum(...nums: number[]): number{
    return nums.reduce((total, n) => total + n, 0);
}

let nums: number[] = [1,2,3,4,5];
// console.log(sum(3,45,9), " ", sum(...nums));
// console.log(...nums,"\n", nums)

//Arrow function
const divide = (a: number, b: number) => a/b;

// console.log(divide(10,5))


//Function types
//Declaring function variable
let calculate: (x: number, y: number) => number;
//console.log(typeof calculate); Variable 'calculate' is used before being assigned.
calculate = add;
console.log(typeof calculate, " \t", calculate(23,20));


