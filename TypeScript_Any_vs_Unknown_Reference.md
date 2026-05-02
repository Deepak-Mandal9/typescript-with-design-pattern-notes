# TypeScript: Difference Between 'any' and 'unknown' Types

## Overview
In TypeScript, both `any` and `unknown` are top-level types that can hold values of any type, but they differ significantly in type safety and usage. `unknown` is generally safer and recommended over `any` for most scenarios.

## Key Differences

### 1. Type Safety and Flexibility
- **`any`**: Completely disables TypeScript's type checking. You can assign any value and access any properties/methods without restrictions. Highly flexible but risky.
- **`unknown`**: Accepts any value but enforces type checking before use. You must narrow the type before accessing properties or methods.

### 2. Usage Examples

#### With `any`:
```typescript
let randomValue: any = 10;
randomValue = false;  // Allowed
randomValue = "string";  // Allowed
console.log(randomValue.toUpperCase());  // Allowed at compile-time, but may crash at runtime if not a string
```

#### With `unknown`:
```typescript
let userInput: unknown = 10;
userInput = "sajf";  // Allowed
// console.log(userInput.toUpperCase());  // Error: Requires type checking first

// Safe usage with type narrowing:
if (typeof userInput === "string") {
  console.log(userInput.toUpperCase());  // Now safe
}
```

## Additional Examples

### Example 1: Handling API Responses

#### Using `any` (unsafe):
```typescript
function processApiData(data: any) {
  console.log(data.user.name);  // No compile-time check - could fail if 'user' doesn't exist
}
```

#### Using `unknown` (safe):
```typescript
function processApiData(data: unknown) {
  if (typeof data === "object" && data !== null && "user" in data) {
    const userData = data as { user: { name: string } };
    console.log(userData.user.name);  // Type-checked and safe
  }
}
```

### Example 2: User Input Validation

#### Using `any` (risky):
```typescript
function handleInput(input: any) {
  if (input.length > 5) {  // Assumes 'length' exists - runtime error if input is number
    console.log("Valid input");
  }
}
```

#### Using `unknown` (safe):
```typescript
function handleInput(input: unknown) {
  if (typeof input === "string" && input.length > 5) {
    console.log("Valid input");
  } else {
    console.log("Invalid input type or length");
  }
}
```

### Example 3: Array Operations

#### Using `any` (flexible but error-prone):
```typescript
let items: any[] = [1, "hello", { key: "value" }];
items.forEach(item => console.log(item.toString()));  // Works, but no type safety
```

#### Using `unknown` (requires type checking):
```typescript
let items: unknown[] = [1, "hello", { key: "value" }];
items.forEach(item => {
  if (typeof item === "string") {
    console.log(item.toUpperCase());
  } else if (typeof item === "number") {
    console.log(item * 2);
  } else {
    console.log("Unknown type");
  }
});
```

### Example 4: Function Parameters

#### Using `any` (no restrictions):
```typescript
function logValue(value: any) {
  console.log(value);  // Accepts anything, no type info
}
```

#### Using `unknown` (forces type awareness):
```typescript
function logValue(value: unknown) {
  if (value === null || value === undefined) {
    console.log("Null or undefined");
  } else if (typeof value === "object") {
    console.log("Object:", value);
  } else {
    console.log("Value:", value);
  }
}
```

## Best Practices
- Use `unknown` for external inputs, API responses, or when type is truly uncertain
- Use `any` sparingly, only for prototyping or integrating with untyped JavaScript
- Prefer specific types or union types (e.g., `string | number`) when possible
- Always narrow `unknown` types before use with type guards, assertions, or checks

## Safety Comparison
- **`any`**: Allows everything, hides potential bugs, can cause runtime errors
- **`unknown`**: Forces type checking, prevents accidental misuse, promotes safer code

## Conclusion
`unknown` is safer because it requires explicit type validation, reducing runtime errors. Use it instead of `any` whenever possible for better type safety in TypeScript applications.