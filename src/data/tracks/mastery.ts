import type { Lesson } from '../types';

export const masteryLessons: Lesson[] = [
  {
    slug: 'ch19-1-patterns-refutability',
    chapterNumber: 19,
    chapterTitle: 'Patterns and Matching',
    sectionCode: '19.1',
    trackId: 'mastery',
    title: 'Refutability & Every Place Patterns Appear',
    subtitle: 'Understanding why `let`, `for`, and function parameters require irrefutable patterns—while `if let` & `while let` embrace refutable ones.',
    readMinutes: 4,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch19-02-refutability.html',
    bigIdea:
      'Every `let` binding, `for` loop variable, and function parameter in Rust is actually a **pattern**! Knowing whether a pattern is **irrefutable** (always matches) or **refutable** (might fail to match) makes pattern errors crystal clear.',
    underTheHood:
      'When you write `let (x, y) = (1, 2);` or `fn dist(&(x, y): &(i32, i32))`, `rustc` compiles destructuring directly into register moves—zero runtime branching! Because `let`, `for`, and function parameters have no `else` path if matching fails, `rustc` strictly requires **irrefutable** patterns there. Conversely, `if let`, `while let`, `let...else`, and `match` arms exist specifically to branch on **refutable** patterns like `Some(x)` or `Ok(val)`.',
    sections: [
      {
        heading: 'All 6 Places Patterns Live in Rust',
        body: 'Once you notice patterns everywhere, your Rust code becomes dramatically cleaner:',
        bullets: [
          '`match` arms — refutable (except final catch-all arm).',
          '`if let` & `while let` — refutable (`while let Some(top) = stack.pop() { ... }`!).',
          '`let...else` — refutable with diverging `else`.',
          '`let PATTERN = expr;` — strictly irrefutable (`let (a, b, _) = tuple;`).',
          '`for PATTERN in iter` — strictly irrefutable (`for (idx, val) in v.iter().enumerate()`).',
          'Function & closure parameters — strictly irrefutable (`fn print_pt(&(x, y): &(i32, i32))`).',
        ],
      },
    ],
    comparison: {
      title: 'Using a Refutable Pattern in Plain `let` (`E0005`)',
      errorCode: 'E0005',
      brokenCode: `let maybe = Some(10);
let Some(x) = maybe; // ERROR: what if maybe were None?!`,
      compilerMessage: `error[E0005]: refutable pattern in local binding: pattern 'None' not covered`,
      fixedCode: `let maybe = Some(10);
let Some(x) = maybe else { return; }; // handles None cleanly!`,
      whyItWorks:
        'Using `let...else` (or `if let`) gives the compiler a concrete path when the refutable pattern does not match.',
    },
    watchOut: {
      title: '`while let Some(x) = stack.pop()` is an awesome idiomatic loop',
      body: 'Instead of `while !stack.is_empty() { let x = stack.pop().unwrap(); }`, write `while let Some(x) = stack.pop()`—zero `.unwrap()`, shorter, and impossible to panic!',
    },
    playground: {
      title: 'Destructuring in `for`, `while let` & Function Parameters',
      code: `fn manhattan(&(x, y): &(i32, i32)) -> i32 {
    x.abs() + y.abs()
}

fn main() {
    let mut stack = vec!["first", "second", "third"];
    print!("Popping stack via while let: ");
    while let Some(top) = stack.pop() {
        print!("{top} ");
    }
    println!();

    let points = [(3, -4), (-1, 5), (0, 2)];
    for (idx, pt) in points.iter().enumerate() {
        println!("Point #{idx} {pt:?} -> Manhattan distance = {}", manhattan(pt));
    }
}`,
      tryItPrompt:
        'Change the `for` loop pattern directly to `for (idx, &(x, y)) in points.iter().enumerate()` and print `x` and `y` without calling `pt`!',
    },
    challenge: {
      title: 'Fix the Refutable `let` Binding & Stack Drain',
      goal: 'Replace the invalid `let Some(...)` with `while let` and `let...else` so the code compiles and sums the popped stack to `60`.',
      brokenCode: `fn first_item(items: &[i32]) -> i32 {
    let Some(&val) = items.first();
    val
}

fn main() {
    let mut stack = vec![10, 20, 30];
    let mut sum = 0;
    while !stack.is_empty() {
        let Some(top) = stack.pop();
        sum += top;
    }
    assert_eq!(sum, 60);
    assert_eq!(first_item(&[]), 0);
    println!("Sum = {sum}");
}`,
      hint: 'Use `let Some(&val) = items.first() else { return 0; };` and `while let Some(top) = stack.pop() { sum += top; }`.',
      solutionCode: `fn first_item(items: &[i32]) -> i32 {
    let Some(&val) = items.first() else {
        return 0;
    };
    val
}

fn main() {
    let mut stack = vec![10, 20, 30];
    let mut sum = 0;
    while let Some(top) = stack.pop() {
        sum += top;
    }
    assert_eq!(sum, 60);
    assert_eq!(first_item(&[]), 0);
    println!("Sum = {sum}");
}`,
    },
    quiz: [
      {
        id: 'ch19-1-q1',
        prompt: 'Which of the following is an **irrefutable** pattern?',
        options: ['`Some(x)`', '`1..=5`', '`(a, b)` for a tuple `(i32, &str)`', '`Ok(val)`'],
        correctIndex: 2,
        explanation:
          '`(a, b)` always matches any 2-tuple of `(i32, &str)`—it can never fail to match.',
      },
      {
        id: 'ch19-1-q2',
        prompt: 'Why does Rust warn if you write `if let x = 5 { ... }`?',
        options: [
          '`5` cannot be matched in `if let`',
          '`x` is an irrefutable pattern, so `if let` will ALWAYS succeed and a plain `let x = 5;` is clearer',
          'It is a syntax error',
          'It leaks memory',
        ],
        correctIndex: 1,
        explanation:
          'Using an irrefutable pattern in a refutable position like `if let` is almost always a typo for `==` or an enum variant.',
      },
      {
        id: 'ch19-1-q3',
        prompt: 'Can function parameters destructure tuples or structs directly in the signature (e.g. `fn f((x, y): (i32, i32))`)?',
        options: [
          'No, destructuring only works inside function bodies',
          'Yes—function parameters accept any irrefutable pattern',
          'Only inside closures',
          'Only for `Copy` types',
        ],
        correctIndex: 1,
        explanation:
          'Parameter lists are irrefutable pattern positions, making tuple and struct destructuring concise and zero-cost.',
      },
      {
        id: 'ch19-1-q4',
        prompt: 'When does `while let Some(item) = iter.next()` stop looping?',
        options: [
          'After 1 iteration',
          'The instant `iter.next()` returns `None` (no longer matching `Some(item)`)',
          'Never—it loops infinitely',
          'Only when `break` is called explicitly',
        ],
        correctIndex: 1,
        explanation:
          '`while let` runs its body repeatedly as long as the expression continues to match the pattern.',
      },
    ],
  },
  {
    slug: 'ch19-2-advanced-pattern-syntax',
    chapterNumber: 19,
    chapterTitle: 'Patterns and Matching',
    sectionCode: '19.2',
    trackId: 'mastery',
    title: 'Advanced Pattern Syntax: Destructuring, Guards & `@` Bindings',
    subtitle: 'Unpacking nested structs/enums, ignoring with `_` vs `_x`, match guards, and `@` range captures.',
    readMinutes: 5,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch19-03-pattern-syntax.html',
    bigIdea:
      'Rust’s pattern grammar lets you express complex multi-condition business rules—unpacking nested structs, checking ranges, adding extra boolean guards, and capturing matched values with `@`—in one flat, readable `match`.',
    underTheHood:
      'Notice the subtle ownership difference between `_` and `_name`: `let _ = s;` does **NOT** bind or move `s` at all, whereas `let _s = s;` DOES move ownership into `_s` (suppressing unused-variable warnings while still taking ownership)! Also remember how match guards interact with OR patterns: `4 | 5 | 6 if y` applies the `if y` guard to ALL three alternatives (`(4 | 5 | 6) if y`), not just `6`!',
    sections: [
      {
        heading: 'The Pattern Power-User Toolkit',
        body: 'Combine these building blocks freely inside any `match` arm:',
        bullets: [
          'Multiple patterns & inclusive ranges: `1 | 2` or `1..=5` or `\'a\'..=\'z\'`.',
          'Nested destructuring + `..`: `Message::Move { x, .. }` grabs `x` and skips every other field.',
          'Match guards: `Some(x) if x % 2 == 0 => ...` adds arbitrary runtime conditions (including comparing against outer variables!).',
          '`@` bindings: `code @ 200..=299 => format!("OK ({code})")` tests a range AND binds the matched value simultaneously!',
        ],
      },
    ],
    comparison: {
      title: 'Shadowing an Outer Variable Inside `match` Instead of Comparing It',
      errorCode: 'Logic Bug',
      brokenCode: `let target = 10;
match Some(5) {
    Some(target) => println!("Matched {target}!"), // BUG: shadows outer target, ALWAYS matches!
    _ => println!("Different"),
}`,
      compilerMessage: `Silent logic bug: prints "Matched 5!" because 'target' is a brand-new pattern binding!`,
      fixedCode: `let target = 10;
match Some(5) {
    Some(n) if n == target => println!("Matched {n}!"),
    _ => println!("Different"),
}`,
      whyItWorks:
        'Using a match guard (`Some(n) if n == target`) compares the inner value against the outer `target` without shadowing it.',
    },
    watchOut: {
      title: 'Match guards cannot be proven exhaustive by the compiler',
      body: 'Even if your `if x < 0` and `if x >= 0` guards logically cover every integer, `rustc` doesn’t evaluate arbitrary guard expressions for exhaustiveness—you’ll still need an unguarded final arm.',
    },
    playground: {
      title: 'HTTP Status Triage with Ranges, Guards, `..` & `@` Bindings',
      code: `struct Response {
    status: u16,
    retries: u8,
    body: &'static str,
}

fn classify(res: &Response) -> String {
    match res {
        Response { status: code @ 200..=299, body, .. } => {
            format!("Success ({code}): {body}")
        }
        Response { status: code @ 500..=599, retries, .. } if *retries < 3 => {
            format!("Server error {code} -> retry #{}", retries + 1)
        }
        Response { status: code @ 500..=599, .. } => {
            format!("Server error {code} -> max retries reached")
        }
        Response { status: 404 | 410, .. } => String::from("Resource permanently missing"),
        Response { status, .. } => format!("Other status: {status}"),
    }
}

fn main() {
    let samples = [
        Response { status: 201, retries: 0, body: "Created" },
        Response { status: 503, retries: 1, body: "Busy" },
        Response { status: 503, retries: 3, body: "Busy" },
        Response { status: 404, retries: 0, body: "Not Found" },
    ];
    for r in &samples {
        println!("{}", classify(r));
    }
}`,
      tryItPrompt:
        'Add a match arm for `status: code @ 400..=499` AFTER `404 | 410` and test it with status `429`!',
    },
    challenge: {
      title: 'Fix the Variable-Shadowing Match Bug & Add `@` Capture',
      goal: 'Fix the match so `Some(5)` does NOT falsely match `expected = 10`, and capture `100..=199` via `@` so all assertions pass.',
      brokenCode: `fn check(val: Option<i32>, expected: i32) -> String {
    match val {
        Some(expected) => format!("exact:{expected}"),
        Some(100..=199) => format!("century"),
        _ => String::from("other"),
    }
}

fn main() {
    assert_eq!(check(Some(10), 10), "exact:10");
    assert_eq!(check(Some(5), 10), "other");
    assert_eq!(check(Some(142), 10), "century:142");
    println!("All pattern checks passed!");
}`,
      hint: 'Use a match guard `Some(n) if n == expected => format!("exact:{n}")`, and bind the range with `Some(c @ 100..=199) => format!("century:{c}")`.',
      solutionCode: `fn check(val: Option<i32>, expected: i32) -> String {
    match val {
        Some(n) if n == expected => format!("exact:{n}"),
        Some(c @ 100..=199) => format!("century:{c}"),
        _ => String::from("other"),
    }
}

fn main() {
    assert_eq!(check(Some(10), 10), "exact:10");
    assert_eq!(check(Some(5), 10), "other");
    assert_eq!(check(Some(142), 10), "century:142");
    println!("All pattern checks passed!");
}`,
    },
    quiz: [
      {
        id: 'ch19-2-q1',
        prompt: 'What is the ownership difference between `let _ = s;` and `let _x = s;` when `s` is a `String`?',
        options: [
          'They are identical',
          '`let _ = s;` does NOT move `s` (leaving `s` usable!), whereas `let _x = s;` moves `s` into `_x`',
          '`let _ = s;` moves `s` and drops it; `let _x = s;` borrows `s`',
          'Both fail to compile',
        ],
        correctIndex: 1,
        explanation:
          'A bare `_` never binds or moves ownership—super handy inside `if let Some(_) = opt` when you don’t want to consume `opt`!',
      },
      {
        id: 'ch19-2-q2',
        prompt: 'In `match x { 4 | 5 | 6 if is_ok => ..., _ => ... }`, which numbers does `if is_ok` apply to?',
        options: ['Only `6`', 'All three (`4`, `5`, and `6`)', 'Only `4`', 'Syntax error'],
        correctIndex: 1,
        explanation:
          'Match guards apply to the entire preceding OR pattern `(4 | 5 | 6) if is_ok`.',
      },
      {
        id: 'ch19-2-q3',
        prompt: 'What does `id @ 1..=10` let you do in a single pattern?',
        options: [
          'Create an iterator from 1 to 10',
          'Test whether the value falls in `1..=10` AND capture that value into variable `id`',
          'Skip values 1 through 10',
          'Borrow `id` mutably',
        ],
        correctIndex: 1,
        explanation:
          '`@` bindings combine pattern matching (like a range or enum structure) with binding a variable name.',
      },
      {
        id: 'ch19-2-q4',
        prompt: 'Why did `let y = 10; match Some(5) { Some(y) => ..., _ => ... }` match `Some(5)`?',
        options: [
          'Because `5 == 10` in Rust',
          'Because `y` inside `Some(y)` introduces a fresh local binding that shadows the outer `y`, matching ANY `Some` value',
          'Because `Option` ignores inner values',
          'Only in debug mode',
        ],
        correctIndex: 1,
        explanation:
          'To compare against an outer variable inside `match`, always use a match guard: `Some(n) if n == y`.',
      },
    ],
  },
  {
    slug: 'ch20-1-unsafe-rust',
    chapterNumber: 20,
    chapterTitle: 'Advanced Features',
    sectionCode: '20.1',
    trackId: 'mastery',
    title: 'Unsafe Rust: The 5 Superpowers & Safe Wrapper Abstractions',
    subtitle: 'Raw pointers, C FFI, why `unsafe` does NOT disable the borrow checker, and documenting `// SAFETY:` invariants.',
    readMinutes: 5,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch20-01-unsafe-rust.html',
    bigIdea:
      '`unsafe` is not a "disable safety" switch—the borrow checker stays ON! It strictly unlocks 5 low-level operations (like dereferencing raw pointers or calling C FFI) so you can build rock-solid **safe abstractions** on top of hardware or OS APIs.',
    underTheHood:
      'Think of `slice::split_at_mut(mid)`: splitting one `&mut [i32]` into TWO disjoint mutable slices `(&mut [i32], &mut [i32])` is 100% memory-safe because the two halves never overlap—yet the borrow checker only sees "borrowing the same slice mutably twice"! Inside `std`, `split_at_mut` uses a tiny 4-line `unsafe` block with raw pointers, verifies `mid <= len`, and exposes a **100% safe public function** so callers never write `unsafe` themselves. Notice Rust 2024 also introduces `&raw const x` / `&raw mut x` to create raw pointers safely without creating intermediate references!',
    sections: [
      {
        heading: 'The Exact 5 Unsafe Superpowers',
        body: 'Entering `unsafe { ... }` ONLY lets you do these 5 things—nothing else changes:',
        bullets: [
          'Dereference a raw pointer (`*const T` or `*mut T`). Note: *creating* raw pointers is safe!',
          'Call an `unsafe fn` or `extern "C"` FFI function (Rust 2024 requires `unsafe extern "C"` blocks too!).',
          'Access or modify a `static mut` variable.',
          'Implement an `unsafe trait` (such as manually promising `Send` or `Sync`).',
          'Access fields of a C-style `union`.',
        ],
      },
      {
        heading: 'The Golden Rule of `unsafe`',
        body: 'Keep every `unsafe` block as tiny as possible, verify all preconditions beforehand (`assert!(mid <= len)`), write an explicit `// SAFETY: ...` comment explaining WHY undefined behavior is impossible, and expose a completely safe outer function.',
      },
    ],
    comparison: {
      title: 'Dereferencing a Raw Pointer Outside `unsafe` (`E0133`)',
      errorCode: 'E0133',
      brokenCode: `let mut x = 10;
let ptr = &raw mut x; // Safe to create!
*ptr += 5;            // ERROR: dereferencing raw pointer requires unsafe!`,
      compilerMessage: `error[E0133]: dereference of raw pointer is unsafe and requires unsafe function or block`,
      fixedCode: `let mut x = 10;
let ptr = &raw mut x;
// SAFETY: ptr points to valid, aligned, exclusively-owned local variable x.
unsafe { *ptr += 5; }`,
      whyItWorks:
        'Wrapping only the dereference inside a documented `unsafe` block isolates the exact spot a human auditor must verify.',
    },
    watchOut: {
      title: 'Rust 2024 makes `unsafe fn` bodies require explicit `unsafe { ... }` blocks!',
      body: 'In Rust 2024 Edition (`unsafe_op_in_unsafe_fn`), calling an unsafe operation inside an `unsafe fn` STILL requires an explicit inner `unsafe { ... }` block so unsafe lines stand out clearly during code review.',
    },
    playground: {
      title: 'Safe Wrapper Over Raw Pointers (`split_at_mut_custom`)',
      code: `use std::slice;

fn split_at_mut_custom(values: &mut [i32], mid: usize) -> (&mut [i32], &mut [i32]) {
    let len = values.len();
    assert!(mid <= len, "mid ({mid}) out of bounds for len ({len})");

    let ptr = values.as_mut_ptr();
    // SAFETY:
    // 1. mid <= len is asserted above, so both ranges stay in bounds of values.
    // 2. [0..mid) and [mid..len) are completely disjoint -> zero aliasing!
    unsafe {
        (
            slice::from_raw_parts_mut(ptr, mid),
            slice::from_raw_parts_mut(ptr.add(mid), len - mid),
        )
    }
}

fn main() {
    let mut data = [1, 2, 3, 4, 5, 6];
    let (left, right) = split_at_mut_custom(&mut data, 3);
    left[0] = 100;
    right[2] = 600;
    println!("Safely split & mutated: {data:?}");
}`,
      tryItPrompt:
        'Notice that `main()` calls `split_at_mut_custom` with ZERO `unsafe` keywords—that is the essence of Rust’s safe abstraction design!',
    },
    challenge: {
      title: 'Write a Safe `swap_raw` Wrapper Using `unsafe` Correctly',
      goal: 'Fix the missing `unsafe` block inside `swap_values` so the two integers swap via raw pointers and pass `assert_eq!`.',
      brokenCode: `fn swap_values(a: &mut i32, b: &mut i32) {
    let pa = &raw mut *a;
    let pb = &raw mut *b;
    // SAFETY: a and b are distinct valid mutable references.
    let tmp = *pa;
    *pa = *pb;
    *pb = tmp;
}

fn main() {
    let mut x = 10;
    let mut y = 99;
    swap_values(&mut x, &mut y);
    assert_eq!((x, y), (99, 10));
    println!("Swapped: x={x}, y={y}");
}`,
      hint: 'Wrap the three raw pointer dereference lines (`let tmp = *pa; *pa = *pb; *pb = tmp;`) inside an `unsafe { ... }` block.',
      solutionCode: `fn swap_values(a: &mut i32, b: &mut i32) {
    let pa = &raw mut *a;
    let pb = &raw mut *b;
    // SAFETY: a and b are distinct valid mutable references.
    unsafe {
        let tmp = *pa;
        *pa = *pb;
        *pb = tmp;
    }
}

fn main() {
    let mut x = 10;
    let mut y = 99;
    swap_values(&mut x, &mut y);
    assert_eq!((x, y), (99, 10));
    println!("Swapped: x={x}, y={y}");
}`,
    },
    quiz: [
      {
        id: 'ch20-1-q1',
        prompt: 'What happens to the borrow checker inside an `unsafe { ... }` block?',
        options: [
          'It is completely disabled',
          'It stays fully active for all normal references (`&T`, `&mut T`); `unsafe` ONLY unlocks the 5 specific low-level operations',
          'It runs at runtime instead of compile time',
          'It disables type checking too',
        ],
        correctIndex: 1,
        explanation:
          'You still get full borrow-checker protection on regular references inside `unsafe` blocks.',
      },
      {
        id: 'ch20-1-q2',
        prompt: 'Is CREATING a raw pointer (`let p = &raw const x;`) an unsafe operation?',
        options: [
          'Yes, creating any raw pointer requires `unsafe`',
          'No—creating raw pointers is safe; only DEREFERENCING them requires `unsafe`',
          'Only `*mut T` is unsafe to create',
          'Raw pointers cannot be created from stack variables',
        ],
        correctIndex: 1,
        explanation:
          'Holding an address causes zero harm until you dereference it, so only dereferencing requires `unsafe`.',
      },
      {
        id: 'ch20-1-q3',
        prompt: 'Why is `slice::split_at_mut` exposed as a SAFE function even though its implementation uses `unsafe`?',
        options: [
          'Because `std` is exempt from `unsafe` rules',
          'Because it verifies all safety invariants (`mid <= len` and disjoint memory halves) internally, making it impossible for callers to trigger UB',
          'Because slices don’t use pointers',
          'Because `unsafe` is only checked in user crates',
        ],
        correctIndex: 1,
        explanation:
          'Wrapping audited `unsafe` code inside a sound safe API is how Rust achieves both C-level power and memory safety.',
      },
      {
        id: 'ch20-1-q4',
        prompt: 'Which of the following is NOT one of the 5 `unsafe` superpowers?',
        options: [
          'Dereferencing a raw pointer',
          'Calling an `unsafe fn` or C FFI function',
          'Implementing an `unsafe trait`',
          'Disabling Rust’s static type system to cast arbitrary structs silently',
        ],
        correctIndex: 3,
        explanation:
          'Rust’s static type system and borrow checker remain active even in `unsafe` code.',
      },
    ],
  },
  {
    slug: 'ch20-2-advanced-traits-newtype',
    chapterNumber: 20,
    chapterTitle: 'Advanced Features',
    sectionCode: '20.2',
    trackId: 'mastery',
    title: 'Advanced Traits, Associated Types, Operator Overloading & Newtypes',
    subtitle: 'Associated types vs generics, `Add` overloading, supertraits, and beating the Orphan Rule with Newtypes.',
    readMinutes: 5,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch20-02-advanced-traits.html',
    bigIdea:
      'Use **associated types** (`type Item;`) when a trait should have only ONE implementation per type, use **generic trait parameters** (`trait Add<Rhs = Self>`) when multiple implementations make sense, and use **Newtypes** (`struct Meters(f64);`) for zero-cost domain safety and Orphan Rule wrappers.',
    underTheHood:
      'Why does `Iterator` use `type Item;` instead of `trait Iterator<T>`? If `Iterator` were generic over `<T>`, a single struct could implement `Iterator<i32>` AND `Iterator<String>`—forcing you to annotate the type on every single `.next()` call! With an associated type (`type Item;`), each type implements `Iterator` at most ONCE, so `.next()` always knows its exact `Item` type cleanly! Meanwhile, `std::ops::Add<Rhs = Self>` uses a **default generic type parameter** so `Point + Point` works by default while `Millimeters + Meters` can also be implemented cleanly.',
    sections: [
      {
        heading: 'Supertraits & Operator Overloading',
        body: 'Writing `trait OutlinePrint: fmt::Display` declares `Display` as a **supertrait**—guaranteeing any type implementing `OutlinePrint` also implements `Display`, so default methods inside `OutlinePrint` can call `self.to_string()`!',
      },
      {
        heading: 'Newtype Pattern (`struct Wrapper(Vec<String>);`)',
        body: 'Want to implement `fmt::Display` (external trait) for `Vec<String>` (external type)? The Orphan Rule forbids it directly, so wrap it in a local tuple struct `struct Wrapper(Vec<String>);`! At compile time, the wrapper completely disappears—zero bytes, zero runtime overhead, and strong domain type safety (`Meters` vs `Feet`).',
        code: `use std::ops::Add;

#[derive(Debug, PartialEq)]
struct Meters(u32);
struct Millimeters(u32);

impl Add<Meters> for Millimeters {
    type Output = Millimeters;
    fn add(self, other: Meters) -> Millimeters {
        Millimeters(self.0 + other.0 * 1000)
    }
}`,
      },
    ],
    comparison: {
      title: 'Violating the Orphan Rule (`E0117`) vs. Newtype Wrapper',
      errorCode: 'E0117',
      brokenCode: `use std::fmt;
// ERROR: neither Display nor Vec is defined in our crate!
impl fmt::Display for Vec<String> { ... }`,
      compilerMessage: `error[E0117]: only traits defined in the current crate can be implemented for types defined outside of the crate`,
      fixedCode: `use std::fmt;
struct CsvList(Vec<String>); // Local Newtype!
impl fmt::Display for CsvList {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "{}", self.0.join(", "))
    }
}`,
      whyItWorks:
        'Wrapping `Vec<String>` in local struct `CsvList` satisfies the Orphan Rule with zero runtime overhead.',
    },
    watchOut: {
      title: 'Type aliases (`type Km = i32;`) do NOT create a distinct type!',
      body: 'A `type` alias is purely a synonym (you can still accidentally add `Km` and `Miles`!). Use a **Newtype struct** (`struct Km(i32);`) whenever you want the compiler to enforce unit/domain separation.',
    },
    playground: {
      title: 'Operator Overloading (`Add`), Supertrait & Zero-Cost Newtype',
      code: `use std::fmt;
use std::ops::Add;

#[derive(Debug, Clone, Copy, PartialEq)]
struct Vec2 { x: i32, y: i32 }

impl Add for Vec2 {
    type Output = Self;
    fn add(self, rhs: Self) -> Self {
        Self { x: self.x + rhs.x, y: self.y + rhs.y }
    }
}

impl fmt::Display for Vec2 {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "({}, {})", self.x, self.y)
    }
}

// Supertrait: anything implementing BoxedPrint MUST implement Display
trait BoxedPrint: fmt::Display {
    fn print_boxed(&self) {
        let s = self.to_string();
        let line = "-".repeat(s.len() + 4);
        println!("{line}\\n| {s} |\\n{line}");
    }
}

impl BoxedPrint for Vec2 {}

fn main() {
    let sum = Vec2 { x: 2, y: 5 } + Vec2 { x: 8, y: -1 };
    sum.print_boxed();
}`,
      tryItPrompt:
        'Implement `std::ops::Sub` for `Vec2` and test `Vec2 { x: 10, y: 4 } - Vec2 { x: 3, y: 1 }`!',
    },
    challenge: {
      title: 'Implement `Add` for `Cents` & Fix the Newtype Display',
      goal: 'Implement `Add` for `Cents` and `fmt::Display` for `Cents` so `Cents(150) + Cents(75)` prints `"$2.25"`.',
      brokenCode: `use std::fmt;
use std::ops::Add;

#[derive(Debug, PartialEq)]
struct Cents(u32);

// TODO: implement Add for Cents so Cents(150) + Cents(75) == Cents(225)

impl fmt::Display for Cents {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "\${:.2}", self.0 as f64 / 100.0)
    }
}

fn main() {
    let total = Cents(150) + Cents(75);
    assert_eq!(total, Cents(225));
    assert_eq!(format!("{total}"), "\$2.25");
    println!("Total = {total}");
}`,
      hint: 'Add `impl Add for Cents { type Output = Cents; fn add(self, rhs: Cents) -> Cents { Cents(self.0 + rhs.0) } }`.',
      solutionCode: `use std::fmt;
use std::ops::Add;

#[derive(Debug, PartialEq)]
struct Cents(u32);

impl Add for Cents {
    type Output = Cents;
    fn add(self, rhs: Cents) -> Cents {
        Cents(self.0 + rhs.0)
    }
}

impl fmt::Display for Cents {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "\${:.2}", self.0 as f64 / 100.0)
    }
}

fn main() {
    let total = Cents(150) + Cents(75);
    assert_eq!(total, Cents(225));
    assert_eq!(format!("{total}"), "\$2.25");
    println!("Total = {total}");
}`,
    },
    quiz: [
      {
        id: 'ch20-2-q1',
        prompt: 'Why does `Iterator` use an associated type (`type Item;`) instead of a generic parameter (`Iterator<T>`)?',
        options: [
          'Generics cannot be used on traits',
          'Because a type should only implement `Iterator` ONCE, eliminating redundant type annotations on every `.next()` call',
          'Associated types are allocated on the heap',
          'Only `std` traits can use associated types',
        ],
        correctIndex: 1,
        explanation:
          'Associated types enforce a unique output type per `impl`, keeping caller code ergonomic without turbofish noise.',
      },
      {
        id: 'ch20-2-q2',
        prompt: 'What is the difference between `type UserId = u64;` and `struct UserId(u64);`?',
        options: [
          'They both prevent passing a raw `u64` where `UserId` is expected',
          '`type UserId = u64;` is just a synonym (interchangeable with `u64`), whereas `struct UserId(u64);` is a distinct compile-time type',
          '`struct UserId(u64);` adds 8 bytes of runtime overhead',
          '`type` aliases cannot be used in function signatures',
        ],
        correctIndex: 1,
        explanation:
          'Newtype structs give you zero-cost strong typing; type aliases simply shorten verbose type names.',
      },
      {
        id: 'ch20-2-q3',
        prompt: 'What does `trait OutlinePrint: fmt::Display` declare?',
        options: [
          '`OutlinePrint` inherits all fields of `Display`',
          '`Display` is a supertrait requirement: any type implementing `OutlinePrint` MUST also implement `Display`',
          '`OutlinePrint` overrides `Display` globally',
          'Syntax error in Rust 2024',
        ],
        correctIndex: 1,
        explanation:
          'Supertraits express "to implement trait B, a type must already implement trait A," letting B’s methods call A’s methods safely.',
      },
      {
        id: 'ch20-2-q4',
        prompt: 'In `trait Add<Rhs = Self>`, what does `= Self` mean?',
        options: [
          '`Rhs` can ONLY ever be `Self`',
          'It is a default generic type parameter: if you write `impl Add for Point`, `Rhs` defaults to `Point`, but you can still override it with `impl Add<Meters> for Millimeters`',
          'It compares `Rhs` to `Self` at runtime',
          'It copies `Self` automatically',
        ],
        correctIndex: 1,
        explanation:
          'Default type parameters handle the 95% common case concisely while staying extensible for cross-type math.',
      },
    ],
  },
  {
    slug: 'ch20-3-fn-pointers-macros',
    chapterNumber: 20,
    chapterTitle: 'Advanced Features',
    sectionCode: '20.3',
    trackId: 'mastery',
    title: 'Function Pointers & Declarative Macros (`macro_rules!`)',
    subtitle: 'Passing `fn` pointers vs closures, returning closures, and writing compile-time `macro_rules!` metaprogramming.',
    readMinutes: 5,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch20-05-macros.html',
    bigIdea:
      'Lowercase `fn(i32) -> i32` is a concrete function pointer type (implementing all 3 `Fn` traits!), while `macro_rules!` matches Rust syntax tokens at compile time to eliminate repetitive boilerplate like `vec![1, 2, 3]` or `hashmap!{...}`.',
    underTheHood:
      'Unlike C preprocessor `#define` macros (which perform blind text substitution and cause infamous precedence bugs), Rust’s `macro_rules!` operates on structured **token trees** (`$x:expr`, `$t:ty`, `$i:ident`) and enforces **hygiene**—variables declared inside a macro won’t accidentally collide with variables in the caller’s scope! And `#[derive(Debug)]` is an example of a **procedural macro** that reads your struct’s AST tokens and emits trait implementations automatically.',
    sections: [
      {
        heading: 'Function Pointers (`fn`) vs. Closure Traits (`Fn`)',
        body: 'Accept `F: Fn(i32) -> i32` in your APIs so callers can pass BOTH closures AND plain functions (`fn add_one`)! Only use concrete `fn(i32) -> i32` when interfacing with C FFI or storing non-capturing function tables.',
      },
      {
        heading: 'Anatomy of `macro_rules!` Repetition',
        body: 'Pattern `$( $key:expr => $val:expr ),* $(,)?` matches zero or more `key => val` pairs separated by commas (plus an optional trailing comma!), and expands `$( map.insert($key, $val); )*` once per pair at compile time!',
        code: `macro_rules! map {
    ( $( $k:expr => $v:expr ),* $(,)? ) => {{
        let mut m = std::collections::HashMap::new();
        $( m.insert($k, $v); )*
        m
    }};
}`,
      },
    ],
    comparison: {
      title: 'Passing a Capturing Closure Where a Concrete `fn` Pointer Is Expected (`E0308`)',
      errorCode: 'E0308',
      brokenCode: `fn run(f: fn(i32) -> i32) -> i32 { f(5) }
let offset = 10;
run(|x| x + offset); // ERROR: capturing closure cannot coerce to bare fn pointer!`,
      compilerMessage: `error[E0308]: mismatched types — closures can only be coerced to 'fn' if they do not capture any variables`,
      fixedCode: `fn run(f: impl Fn(i32) -> i32) -> i32 { f(5) }
let offset = 10;
assert_eq!(run(|x| x + offset), 15);`,
      whyItWorks:
        'Accepting `impl Fn(...)` accepts both non-capturing `fn` items AND closures that capture local state.',
    },
    watchOut: {
      title: 'Macros must be defined (or brought into scope) BEFORE they are called',
      body: 'Unlike functions, which can be declared anywhere in a file, `macro_rules!` expands top-to-bottom—so define your macro above the functions that invoke it.',
    },
    playground: {
      title: 'Custom `hashmap!` Macro + Passing Functions as Closures',
      code: `use std::collections::HashMap;

macro_rules! hashmap {
    ( $( $k:expr => $v:expr ),* $(,)? ) => {{
        let mut m = HashMap::new();
        $( m.insert($k, $v); )*
        m
    }};
}

fn add_ten(x: i32) -> i32 { x + 10 }

fn apply_twice(f: impl Fn(i32) -> i32, arg: i32) -> i32 {
    f(f(arg))
}

fn main() {
    let editions = hashmap! {
        "first" => 2015,
        "modern" => 2021,
        "latest" => 2024,
    };
    println!("Editions map: {editions:?}");

    // Works with plain fn pointer AND capturing closure!
    println!("add_ten twice on 5: {}", apply_twice(add_ten, 5));
    let factor = 3;
    println!("*3 twice on 2:      {}", apply_twice(|x| x * factor, 2));
}`,
      tryItPrompt:
        'Add a 4th entry `"edition2018" => 2018` inside `hashmap! { ... }` and inspect how cleanly the macro expands.',
    },
    challenge: {
      title: 'Fix the Capturing Closure Parameter & `sum_all!` Macro',
      goal: 'Fix `transform` to accept capturing closures and complete the `sum_all!` macro repetition so all assertions pass.',
      brokenCode: `macro_rules! sum_all {
    ( $( $x:expr ),* ) => {{
        let mut total = 0;
        // TODO: repeat total += $x; for each expression
        total
    }};
}

fn transform(f: fn(i32) -> i32, val: i32) -> i32 {
    f(val)
}

fn main() {
    let bonus = 7;
    assert_eq!(transform(|x| x + bonus, 5), 12);
    assert_eq!(sum_all!(10, 20, 12), 42);
    println!("Macros & closures passed!");
}`,
      hint: 'Add `$( total += $x; )*` inside `sum_all!` and change `f: fn(i32) -> i32` to `f: impl Fn(i32) -> i32`.',
      solutionCode: `macro_rules! sum_all {
    ( $( $x:expr ),* ) => {{
        let mut total = 0;
        $( total += $x; )*
        total
    }};
}

fn transform(f: impl Fn(i32) -> i32, val: i32) -> i32 {
    f(val)
}

fn main() {
    let bonus = 7;
    assert_eq!(transform(|x| x + bonus, 5), 12);
    assert_eq!(sum_all!(10, 20, 12), 42);
    println!("Macros & closures passed!");
}`,
    },
    quiz: [
      {
        id: 'ch20-3-q1',
        prompt: 'When can a closure coerce to a concrete function pointer `fn(i32) -> i32`?',
        options: [
          'Always',
          'Only when the closure captures ZERO variables from its surrounding environment',
          'Only when annotated with `move`',
          'Never',
        ],
        correctIndex: 1,
        explanation:
          'A bare `fn` pointer has no struct storage for captured state, so only non-capturing closures coerce to `fn`.',
      },
      {
        id: 'ch20-3-q2',
        prompt: 'Why is `macro_rules!` safer than C’s `#define` preprocessor macros?',
        options: [
          'It runs at runtime inside a sandbox',
          'It matches structured Rust syntax tokens (`expr`, `ty`, `ident`), enforces hygiene, and is fully type-checked after expansion',
          'It cannot accept arguments',
          'It only expands in debug builds',
        ],
        correctIndex: 1,
        explanation:
          'Token-tree matching + hygiene eliminate C macro pitfalls like double-evaluation surprises and accidental variable shadowing.',
      },
      {
        id: 'ch20-3-q3',
        prompt: 'What does `$(,)?` at the end of a `macro_rules!` pattern match?',
        options: [
          'A required comma',
          'An optional trailing comma (0 or 1 comma) so callers can write tidy multi-line invocations',
          'Zero or more commas',
          'A question-mark operator',
        ],
        correctIndex: 1,
        explanation:
          '`$(...)?` is optional repetition (0 or 1), a standard idiom in Rust macros for ergonomic trailing commas.',
      },
      {
        id: 'ch20-3-q4',
        prompt: 'What are the 3 kinds of procedural macros in Rust?',
        options: [
          '`if`, `match`, and `loop` macros',
          'Custom `#[derive]`, attribute-like (`#[route(...)]`), and function-like (`sql!(...)`) macros',
          'Static, dynamic, and async macros',
          'Public, private, and crate macros',
        ],
        correctIndex: 1,
        explanation:
          'Procedural macros receive a `TokenStream` and emit a transformed `TokenStream` in all three forms.',
      },
    ],
  },
  {
    slug: 'ch21-1-http-parsing',
    chapterNumber: 21,
    chapterTitle: 'Final Project: Multithreaded Web Server',
    sectionCode: '21.1',
    trackId: 'mastery',
    title: 'Single-Threaded HTTP Request Parsing & Response Framing',
    subtitle: 'Reading TCP streams with `BufReader`, parsing HTTP/1.1 request lines, and building valid HTTP responses.',
    readMinutes: 4,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch21-01-single-threaded.html',
    bigIdea:
      'An HTTP/1.1 request is just structured UTF-8 text terminated by an empty line (`\\r\\n\\r\\n`), and a response is `Status-Line\\r\\nContent-Length: N\\r\\n\\r\\nBody`. Cleanly separating HTTP parsing from `TcpStream` makes your server easy to test without even opening a socket!',
    underTheHood:
      'In Chapter 21.1, wrapping `&mut TcpStream` in `BufReader` buffers socket reads so `.lines()` doesn’t make a syscall per byte! Notice `.take_while(|line| !line.is_empty())`: HTTP/1.1 ends headers with a blank line, so stopping at the first empty line prevents blocking forever waiting for the browser to close the keep-alive TCP connection. Always include an accurate `Content-Length: {}` (byte length `.len()`!) so clients know exactly when the response body ends.',
    sections: [
      {
        heading: 'Anatomy of an HTTP/1.1 Exchange',
        body: 'Every HTTP response your server writes follows this exact wire format:',
        code: `// Request line:  GET /hello HTTP/1.1
// Response wire:
// HTTP/1.1 200 OK\\r\\n
// Content-Length: 13\\r\\n
// \\r\\n
// Hello, World!`,
      },
      {
        heading: 'Why Single-Threaded Servers Stall Under Load',
        body: 'In a single-threaded `for stream in listener.incoming()` loop, if `/sleep` takes 5 seconds, every other visitor requesting `/` sits completely frozen behind it! That real-world bottleneck motivates our bounded `ThreadPool` in Lesson 21.2.',
      },
    ],
    comparison: {
      title: 'Wrong `Content-Length` Using Char Count Instead of UTF-8 Byte Length',
      errorCode: 'HTTP Truncation Bug',
      brokenCode: `let body = "Hello 🦀!";
let len = body.chars().count(); // 8 chars, but UTF-8 is 11 bytes!
let resp = format!("HTTP/1.1 200 OK\\r\\nContent-Length: {len}\\r\\n\\r\\n{body}");`,
      compilerMessage: `Browser bug: Client stops reading after 8 bytes, cutting off the emoji and '!'!`,
      fixedCode: `let body = "Hello 🦀!";
let len = body.len(); // 11 exact UTF-8 bytes!
let resp = format!("HTTP/1.1 200 OK\\r\\nContent-Length: {len}\\r\\n\\r\\n{body}");`,
      whyItWorks:
        'HTTP `Content-Length` is strictly defined in octets (bytes), which matches Rust’s `str::len()` directly!',
    },
    watchOut: {
      title: 'Always pass `&str` slices to route matching cleanly',
      body: 'Matching `&request_line[..]` (or `request_line.as_str()`) lets you pattern-match string literals like `"GET / HTTP/1.1"` cleanly without allocating extra `String`s.',
    },
    playground: {
      title: 'Testable HTTP/1.1 Parser & Wire Response Builder',
      code: `use std::io::{BufRead, BufReader};

fn handle_request(raw_http: &[u8]) -> String {
    let mut reader = BufReader::new(raw_http);
    let mut request_line = String::new();
    reader.read_line(&mut request_line).unwrap();

    let (status_line, body) = match request_line.trim() {
        "GET / HTTP/1.1" => ("HTTP/1.1 200 OK", "<h1>Hello from Rust!</h1>"),
        "GET /health HTTP/1.1" => ("HTTP/1.1 200 OK", "status: ok 🦀"),
        _ => ("HTTP/1.1 404 NOT FOUND", "<h1>404 Not Found</h1>"),
    };

    let length = body.len();
    format!("{status_line}\\r\\nContent-Length: {length}\\r\\n\\r\\n{body}")
}

fn main() {
    let req1 = b"GET /health HTTP/1.1\\r\\nHost: localhost\\r\\n\\r\\n";
    let req2 = b"GET /nope HTTP/1.1\\r\\nHost: localhost\\r\\n\\r\\n";

    println!("--- Response 1 ---\\n{}", handle_request(req1));
    println!("--- Response 2 ---\\n{}", handle_request(req2));
}`,
      tryItPrompt:
        'Add a `"GET /about HTTP/1.1"` route returning a short HTML paragraph and test it with a byte literal `b"GET /about HTTP/1.1\\r\\n\\r\\n"`!',
    },
    challenge: {
      title: 'Fix the HTTP `Content-Length` & Route Matching Bug',
      goal: 'Fix the byte-length calculation and handle `"GET /rust HTTP/1.1"` so both assertions pass.',
      brokenCode: `fn build_response(request_line: &str) -> String {
    let (status, body) = match request_line.trim() {
        "GET / HTTP/1.1" => ("HTTP/1.1 200 OK", "Home"),
        _ => ("HTTP/1.1 404 NOT FOUND", "Missing"),
    };
    let len = body.chars().count();
    format!("{status}\\r\\nContent-Length: {len}\\r\\n\\r\\n{body}")
}

fn main() {
    let resp = build_response("GET /rust HTTP/1.1");
    assert!(resp.starts_with("HTTP/1.1 200 OK"));
    assert!(resp.contains("Content-Length: 9")); // "Rust 🦀" = 9 UTF-8 bytes!
    println!("{resp}");
}`,
      hint: 'Add `"GET /rust HTTP/1.1" => ("HTTP/1.1 200 OK", "Rust 🦀"),` and use `body.len()` instead of `body.chars().count()`.',
      solutionCode: `fn build_response(request_line: &str) -> String {
    let (status, body) = match request_line.trim() {
        "GET / HTTP/1.1" => ("HTTP/1.1 200 OK", "Home"),
        "GET /rust HTTP/1.1" => ("HTTP/1.1 200 OK", "Rust 🦀"),
        _ => ("HTTP/1.1 404 NOT FOUND", "Missing"),
    };
    let len = body.len();
    format!("{status}\\r\\nContent-Length: {len}\\r\\n\\r\\n{body}")
}

fn main() {
    let resp = build_response("GET /rust HTTP/1.1");
    assert!(resp.starts_with("HTTP/1.1 200 OK"));
    assert!(resp.contains("Content-Length: 9"));
    println!("{resp}");
}`,
    },
    quiz: [
      {
        id: 'ch21-1-q1',
        prompt: 'Why should an HTTP/1.1 response header set `Content-Length` to `body.len()` rather than `body.chars().count()`?',
        options: [
          '`chars().count()` is slower only',
          'HTTP `Content-Length` is measured in raw bytes (octets); multi-byte UTF-8 characters would be truncated if you sent char count',
          'Rust strings cannot contain non-ASCII characters in HTTP',
          'They always return the same number',
        ],
        correctIndex: 1,
        explanation:
          'Clients read exactly `Content-Length` bytes from the TCP socket, which matches `body.len()`.',
      },
      {
        id: 'ch21-1-q2',
        prompt: 'Why does Chapter 21 wrap `TcpStream` in `BufReader` and read `.take_while(|line| !line.is_empty())`?',
        options: [
          'To compress the response with gzip',
          'To buffer socket reads efficiently and stop right at HTTP’s blank header-terminator line instead of blocking forever on a keep-alive connection',
          'Because `TcpStream` does not implement `Read`',
          'To enable HTTPS automatically',
        ],
        correctIndex: 1,
        explanation:
          'HTTP/1.1 requests end headers with `\\r\\n\\r\\n` (an empty line) while keeping the TCP connection open.',
      },
      {
        id: 'ch21-1-q3',
        prompt: 'Why can `handle_request` be tested using a `&[u8]` byte slice instead of a live TCP socket?',
        options: [
          'Because `&[u8]` implements `std::io::Read`, just like `TcpStream`!',
          'Because `BufReader` ignores its input',
          'Only in `unsafe` tests',
          'Because `TcpStream` is a type alias for `&[u8]`',
        ],
        correctIndex: 0,
        explanation:
          'Designing around `std::io::Read` / `Write` traits makes network code trivially unit-testable in memory!',
      },
      {
        id: 'ch21-1-q4',
        prompt: 'What happens if a single-threaded server serves a slow 5-second `/sleep` route?',
        options: [
          'Other requests automatically jump ahead',
          'All incoming requests block behind `/sleep` until it finishes',
          'Rust automatically spawns a thread after 1 second',
          'The TCP listener closes',
        ],
        correctIndex: 1,
        explanation:
          'Handling connections sequentially on one thread causes head-of-line blocking—solved next with a `ThreadPool`!',
      },
    ],
  },
  {
    slug: 'ch21-2-threadpool-graceful-drop',
    chapterNumber: 21,
    chapterTitle: 'Final Project: Multithreaded Web Server',
    sectionCode: '21.2',
    trackId: 'mastery',
    title: 'Bounded `ThreadPool`, Mutex Lifetime Traps & Graceful `Drop`',
    subtitle: 'Combining structs, trait objects, `Arc<Mutex<mpsc::Receiver>>`, and deterministic shutdown into one capstone.',
    readMinutes: 6,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch21-03-graceful-shutdown-and-cleanup.html',
    bigIdea:
      'A bounded `ThreadPool` defends your server against thread-exhaustion DoS attacks while keeping concurrency high—and implementing `Drop` closes the job channel first so every worker finishes its active request and exits cleanly.',
    underTheHood:
      'Chapter 21 culminates in one of the most illuminating Rust lessons in the entire book: why `while let Ok(job) = rx.lock().unwrap().recv() { job(); }` **accidentally serializes ALL workers**! Because temporaries inside a `while let` header stay alive until the closing `}` of the loop body, the `MutexGuard` stays locked during `job()`—preventing any other worker from pulling a job! Simply splitting it into `let message = rx.lock().unwrap().recv();` drops the temporary `MutexGuard` right at the semicolon BEFORE `job()` executes!',
    diagram: 'threadpool-arch',
    sections: [
      {
        heading: 'Why `type Job = Box<dyn FnOnce() + Send + \'static>;`',
        body: 'Every part of that signature reflects everything you learned across Chapters 1–20:',
        bullets: [
          '`Box<dyn ...>` — different request closures have different anonymous types, so we box them into one uniform trait object.',
          '`FnOnce()` — each request job runs once (matches `thread::spawn`).',
          '`Send` — safely moves the closure from the main listener thread to a worker thread.',
          '`\'static` — guarantees the closure doesn’t borrow dying stack variables.',
        ],
      },
      {
        heading: 'Two-Step Graceful Shutdown in `Drop`',
        body: 'In `impl Drop for ThreadPool`: (1) call `drop(self.sender.take());` FIRST to close the channel (causing every idle worker’s `.recv()` to wake up with `Err`), and (2) `join()` every worker’s `JoinHandle` so in-flight requests finish before the process exits!',
      },
    ],
    comparison: {
      title: 'Holding `MutexGuard` Across `job()` in `while let` (Concurrency Bug!)',
      errorCode: 'Lock-Scope Trap',
      brokenCode: `// BUG: MutexGuard temporary stays locked for the ENTIRE while-let body!
while let Ok(job) = rx.lock().unwrap().recv() {
    job(); // All other workers are blocked waiting on rx.lock()!
}`,
      compilerMessage: `Silent performance bug: Your 4-thread pool degrades to 1-at-a-time single-threaded execution!`,
      fixedCode: `loop {
    let message = rx.lock().unwrap().recv(); // MutexGuard drops right at ';'!
    match message {
        Ok(job) => job(), // Runs in FULL parallel with other workers!
        Err(_) => break,
    }
}`,
      whyItWorks:
        'In a `let` statement, temporaries on the right-hand side drop immediately at the semicolon, releasing the lock before `job()` runs.',
    },
    watchOut: {
      title: 'Why `Worker` stores `thread: Option<JoinHandle<()>>` (or drains `workers`)',
      body: '`JoinHandle::join(self)` consumes `self` by value, while `Drop::drop(&mut self)` only gets `&mut self`. Using `worker.thread.take()` or `self.workers.drain(..)` moves each handle out cleanly so you can `.join()` it!',
    },
    playground: {
      title: 'Full Capstone `ThreadPool` Running Concurrent Jobs + Graceful Shutdown',
      code: `use std::sync::{mpsc, Arc, Mutex};
use std::thread;

type Job = Box<dyn FnOnce() + Send + 'static>;

struct ThreadPool {
    workers: Vec<thread::JoinHandle<()>>,
    sender: Option<mpsc::Sender<Job>>,
}

impl ThreadPool {
    fn new(size: usize) -> Self {
        assert!(size > 0);
        let (sender, receiver) = mpsc::channel::<Job>();
        let receiver = Arc::new(Mutex::new(receiver));
        let mut workers = Vec::with_capacity(size);

        for id in 0..size {
            let rx = Arc::clone(&receiver);
            workers.push(thread::spawn(move || loop {
                // Separate let drops MutexGuard BEFORE running job()!
                let message = rx.lock().unwrap().recv();
                match message {
                    Ok(job) => {
                        println!("Worker {id} picked up a job");
                        job();
                    }
                    Err(_) => {
                        println!("Worker {id} channel closed -> exiting cleanly");
                        break;
                    }
                }
            }));
        }

        Self { workers, sender: Some(sender) }
    }

    fn execute<F: FnOnce() + Send + 'static>(&self, f: F) {
        if let Some(tx) = &self.sender {
            tx.send(Box::new(f)).unwrap();
        }
    }
}

impl Drop for ThreadPool {
    fn drop(&mut self) {
        drop(self.sender.take()); // Step 1: close channel
        for handle in self.workers.drain(..) {
            handle.join().unwrap(); // Step 2: wait for workers
        }
        println!("ThreadPool shut down cleanly!");
    }
}

fn main() {
    let completed = Arc::new(Mutex::new(0u32));
    {
        let pool = ThreadPool::new(3);
        for req_id in 1..=6 {
            let counter = Arc::clone(&completed);
            pool.execute(move || {
                println!("  Handling HTTP request #{req_id}");
                *counter.lock().unwrap() += 1;
            });
        }
    } // pool drops here -> waits for all 6 jobs!
    assert_eq!(*completed.lock().unwrap(), 6);
    println!("All {} requests finished before shutdown!", *completed.lock().unwrap());
}`,
      tryItPrompt:
        'Congratulations on reaching Chapter 21! Try changing the pool size to `4` and submitting `10` requests—every single request finishes cleanly before `main` prints the summary.',
    },
    challenge: {
      title: 'Fix the Shutdown Order & Missing `Send` Bound on `ThreadPool::execute`',
      goal: 'Add the required `+ Send + \'static` bounds on `execute` and drop `self.sender` BEFORE joining workers so the pool shuts down without deadlocking!',
      brokenCode: `use std::sync::{mpsc, Arc, Mutex};
use std::thread;

type Job = Box<dyn FnOnce() + Send + 'static>;

struct MiniPool {
    workers: Vec<thread::JoinHandle<()>>,
    sender: Option<mpsc::Sender<Job>>,
}

impl MiniPool {
    fn new(size: usize) -> Self {
        let (tx, rx) = mpsc::channel::<Job>();
        let rx = Arc::new(Mutex::new(rx));
        let mut workers = vec![];
        for _ in 0..size {
            let r = Arc::clone(&rx);
            workers.push(thread::spawn(move || loop {
                let msg = r.lock().unwrap().recv();
                match msg {
                    Ok(job) => job(),
                    Err(_) => break,
                }
            }));
        }
        Self { workers, sender: Some(tx) }
    }

    fn execute<F: FnOnce()>(&self, f: F) {
        self.sender.as_ref().unwrap().send(Box::new(f)).unwrap();
    }
}

impl Drop for MiniPool {
    fn drop(&mut self) {
        for w in self.workers.drain(..) {
            w.join().unwrap();
        }
        drop(self.sender.take());
    }
}

fn main() {
    let count = Arc::new(Mutex::new(0));
    {
        let pool = MiniPool::new(2);
        for _ in 0..4 {
            let c = Arc::clone(&count);
            pool.execute(move || *c.lock().unwrap() += 1);
        }
    }
    assert_eq!(*count.lock().unwrap(), 4);
    println!("Capstone MiniPool succeeded: 4/4 jobs!");
}`,
      hint: 'Change `F: FnOnce()` to `F: FnOnce() + Send + \'static`, and move `drop(self.sender.take());` ABOVE the `for w in self.workers.drain(..)` loop in `Drop`!',
      solutionCode: `use std::sync::{mpsc, Arc, Mutex};
use std::thread;

type Job = Box<dyn FnOnce() + Send + 'static>;

struct MiniPool {
    workers: Vec<thread::JoinHandle<()>>,
    sender: Option<mpsc::Sender<Job>>,
}

impl MiniPool {
    fn new(size: usize) -> Self {
        let (tx, rx) = mpsc::channel::<Job>();
        let rx = Arc::new(Mutex::new(rx));
        let mut workers = vec![];
        for _ in 0..size {
            let r = Arc::clone(&rx);
            workers.push(thread::spawn(move || loop {
                let msg = r.lock().unwrap().recv();
                match msg {
                    Ok(job) => job(),
                    Err(_) => break,
                }
            }));
        }
        Self { workers, sender: Some(tx) }
    }

    fn execute<F: FnOnce() + Send + 'static>(&self, f: F) {
        self.sender.as_ref().unwrap().send(Box::new(f)).unwrap();
    }
}

impl Drop for MiniPool {
    fn drop(&mut self) {
        drop(self.sender.take());
        for w in self.workers.drain(..) {
            w.join().unwrap();
        }
    }
}

fn main() {
    let count = Arc::new(Mutex::new(0));
    {
        let pool = MiniPool::new(2);
        for _ in 0..4 {
            let c = Arc::clone(&count);
            pool.execute(move || *c.lock().unwrap() += 1);
        }
    }
    assert_eq!(*count.lock().unwrap(), 4);
    println!("Capstone MiniPool succeeded: 4/4 jobs!");
}`,
    },
    quiz: [
      {
        id: 'ch21-2-q1',
        prompt: 'Why does `while let Ok(job) = rx.lock().unwrap().recv() { job(); }` break parallelism in the `ThreadPool`?',
        options: [
          '`while let` only runs on thread 0',
          'The temporary `MutexGuard` lives until the end of the `while let` body, holding the receiver lock during `job()` so no other worker can receive jobs',
          '`recv()` drops the channel immediately',
          'It fails to compile in Rust 2024',
        ],
        correctIndex: 1,
        explanation:
          'Using a separate `let message = rx.lock().unwrap().recv();` drops the `MutexGuard` at the semicolon so workers run jobs truly concurrently.',
      },
      {
        id: 'ch21-2-q2',
        prompt: 'What happens in `Drop for ThreadPool` if you call `worker.join()` BEFORE dropping `self.sender`?',
        options: [
          'It shuts down faster',
          'It deadlocks forever—workers remain blocked inside `rx.recv()` because the channel is still open',
          'The compiler catches it as a borrow error',
          'Workers automatically exit after 1 second',
        ],
        correctIndex: 1,
        explanation:
          'Dropping the `Sender` first closes the channel, waking every idle worker with `Err` so their loops break cleanly.',
      },
      {
        id: 'ch21-2-q3',
        prompt: 'Why is `mpsc::Receiver<Job>` wrapped in `Arc<Mutex<...>>` inside `ThreadPool`?',
        options: [
          'Because `mpsc` stands for multi-producer, SINGLE-consumer: sharing one receiver safely across multiple worker threads requires shared ownership (`Arc`) + exclusive `.recv()` access (`Mutex`)',
          'Because `Receiver` is not `Sized`',
          'To clone every job to all workers simultaneously',
          'Because channels don’t work across threads without `Mutex`',
        ],
        correctIndex: 0,
        explanation:
          '`Arc<Mutex<Receiver<Job>>>` turns a single-consumer channel into a safe shared work queue where each job goes to exactly one worker.',
      },
      {
        id: 'ch21-2-q4',
        prompt: 'Why is a bounded `ThreadPool::new(4)` safer for a public web server than calling `thread::spawn` on every incoming connection?',
        options: [
          'Spawning threads is impossible inside a `for` loop',
          'An attacker sending 100,000 requests would exhaust OS memory/threads under unbounded spawning, whereas a bounded pool caps resource usage cleanly',
          '`thread::spawn` cannot read `TcpStream`',
          'A `ThreadPool` skips TLS handshakes',
        ],
        correctIndex: 1,
        explanation:
          'Bounding concurrency protects the server against Denial-of-Service resource exhaustion.',
      },
    ],
  },
];
