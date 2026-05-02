//Primitve
let userName: string = "Deepak";
let age: number = 10;
let isActive: boolean = false;

// console.log(typeof age)

//Arrays
let nums: number[] = [1,2,3,4,6]
let names: string[] = ["deepak", "codex", "suplex"]

// console.log(names, names.filter((val) => val!=="deepak"))

//Another way to initialize array

let newNums: Array<number> = [3,2,4,5,6,0,14,7,11]
let newNames: Array<string> = names;

// console.log(newNums, newNums.flatMap((val) => [val, val*2]))

//Tuples for having multiple data type in single array

let person: [number, string] = [10, "hello"]

//Enum
enum color {
    red,
    blue,
    green,
    black
}

enum Shape {
    circle = 10,
    square,
    triangle = 13,
    cube,
}

let shade: color = color.blue;
let shape1: Shape = Shape.square;
let shape2: Shape = Shape.cube;

// console.log(`shade: ${shade}, square: ${shape1}, cube: ${shape2}`);

/**
 * Any (avoid when possible)
 */

let randomValue: any = 10;
randomValue= false;
randomValue = "stringnd";
// console.log(randomValue.length)

//Unknown (safer than any)

let userInput: unknown = 10;
//userInput = "sajf";

if (typeof userInput === "string") {
    // console.log("sring")
}
else{
    // console.log("not a string");
}

//Void (for function that don't return)

function logMessage (message: string) {
    console.log(message)
}

//can be written as
function logMessage1 (message: string): void {
    console.log(message)
}

/**
 * null and undefined
 */

let nullValue: null = null;
let undefineValue: undefined = undefined;
