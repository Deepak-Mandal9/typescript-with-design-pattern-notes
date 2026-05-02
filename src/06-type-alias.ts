// type alias
type Point = {
    x: number,
    y: number,
}

let point: Point = {x: 10, y: 20};

//Type alias for primitives

type ID = number | string;

let userId: ID = 234;
let userName: ID = "Ronnie";

// type ID = boolean | number;

// Type alias vs Interface
// Interfaces can be extended, type aliases cannot
// Interfaces can be declared multiple times and will merge
// Use interfaces for object shapes, type aliases for unions/intersections

