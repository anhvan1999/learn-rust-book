import type { Lesson } from '../types';

export const realWorldALessons: Lesson[] = [
  {
    slug: 'ch07-1-modules-privacy',
    chapterNumber: 7,
    chapterTitle: 'Packages, Crates, and Modules',
    sectionCode: '7.1',
    trackId: 'real-world',
    title: 'Packages, Crates, Modules & Privacy Boundaries',
    subtitle: 'How Rust’s module tree works, why everything is private by default, and struct vs enum visibility.',
    readMinutes: 4,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch07-02-defining-modules-to-control-scope-and-privacy.html',
    bigIdea:
      'In Rust, privacy is the default safety boundary: parents cannot peek inside a child module’s private details, while children CAN see private items in their ancestor modules.',
    underTheHood:
      'Rust compiles one **crate** at a time starting from its crate root (`src/main.rs` or `src/lib.rs`). Unlike Python or JavaScript where creating a `.rs` file automatically imports it, Rust only includes a file when an ancestor explicitly declares `mod foo;` (which loads `src/foo.rs` or `src/foo/mod.rs`). That makes the entire module tree explicit, tree-shakable, and impossible to accidentally pollute.',
    sections: [
      {
        heading: 'Packages, Crates & Modules',
        body: 'Keep these three terms straight when structuring larger projects:',
        bullets: [
          'Package — one `Cargo.toml` holding at most 1 library crate and any number of binary crates.',
          'Crate — a tree of modules compiled together into one library or executable.',
          'Module (`mod`) — namespaces code and defines the exact privacy walls.',
        ],
      },
      {
        heading: 'The Struct vs. Enum Visibility Rule',
        body: 'Marking `pub struct Dish` exposes the type name, NOT its fields—you opt in field-by-field so you can preserve invariants! Conversely, `pub enum Status` exposes ALL variants automatically because an enum is useless if callers cannot match its variants.',
        code: `mod vault {
    pub struct Account {
        pub owner: String,
        balance: u64, // stays private!
    }
    impl Account {
        pub fn open(owner: &str, deposit: u64) -> Self {
            Self { owner: owner.into(), balance: deposit }
        }
        pub fn balance(&self) -> u64 { self.balance }
    }
}`,
      },
    ],
    comparison: {
      title: 'Constructing a Struct with Private Fields Outside Its Module (`E0451`)',
      errorCode: 'E0451',
      brokenCode: `mod shop {
    pub struct Item { pub name: String, cost: u32 }
}
fn main() {
    let x = shop::Item { name: "Pen".into(), cost: 2 }; // ERROR!
}`,
      compilerMessage: `error[E0451]: field 'cost' of struct 'Item' is private`,
      fixedCode: `mod shop {
    pub struct Item { pub name: String, cost: u32 }
    impl Item {
        pub fn new(name: &str, cost: u32) -> Self {
            Self { name: name.into(), cost }
        }
    }
}
fn main() { let _x = shop::Item::new("Pen", 2); }`,
      whyItWorks:
        'Exposing a `pub fn new(...)` constructor protects invariants (e.g. enforcing `cost > 0`) while keeping internal fields encapsulated.',
    },
    watchOut: {
      title: 'Making a module `pub` doesn’t make its inner functions `pub`',
      body: 'Both the module (`pub mod math`) AND the function inside it (`pub fn add`) must be marked `pub` for external callers to reach `math::add`.',
    },
    playground: {
      title: 'Encapsulation with Private Fields & Public Enums',
      code: `mod bakery {
    #[derive(Debug)]
    pub enum Bread {
        Sourdough,
        Baguette,
    }

    pub struct Order {
        pub bread: Bread,
        secret_batch_id: u32,
    }

    impl Order {
        pub fn fresh(bread: Bread) -> Self {
            Self { bread, secret_batch_id: 704 }
        }

        pub fn label(&self) -> String {
            format!("{:?} (batch #{})", self.bread, self.secret_batch_id)
        }
    }
}

fn main() {
    let order = bakery::Order::fresh(bakery::Bread::Sourdough);
    println!("Picked up: {}", order.label());
}`,
      tryItPrompt:
        'Try reading `order.secret_batch_id` inside `main()` and watch `rustc` enforce module privacy.',
    },
    challenge: {
      title: 'Fix the Privacy Wall in `mod metrics`',
      goal: 'Add the minimal `pub` modifiers so `main()` can create a `Counter`, increment it, and read `.value()` without making `count` directly writable from outside.',
      brokenCode: `mod metrics {
    struct Counter {
        count: u32,
    }

    impl Counter {
        fn new() -> Self { Self { count: 0 } }
        fn inc(&mut self) { self.count += 1; }
        fn value(&self) -> u32 { self.count }
    }
}

fn main() {
    let mut c = metrics::Counter::new();
    c.inc();
    c.inc();
    assert_eq!(c.value(), 2);
    println!("Counter = {}", c.value());
}`,
      hint: 'Mark `pub struct Counter` and `pub fn` on `new`, `inc`, and `value` while keeping `count: u32` private.',
      solutionCode: `mod metrics {
    pub struct Counter {
        count: u32,
    }

    impl Counter {
        pub fn new() -> Self { Self { count: 0 } }
        pub fn inc(&mut self) { self.count += 1; }
        pub fn value(&self) -> u32 { self.count }
    }
}

fn main() {
    let mut c = metrics::Counter::new();
    c.inc();
    c.inc();
    assert_eq!(c.value(), 2);
    println!("Counter = {}", c.value());
}`,
    },
    quiz: [
      {
        id: 'ch07-1-q1',
        prompt: 'Can a child module access private functions defined in its parent module?',
        options: [
          'No, parents must mark everything `pub` for children too',
          'Yes—child modules can see private items in their ancestor modules, but parents cannot see private items inside children',
          'Only if the parent uses `pub(crate)`',
          'Only for structs, not functions',
        ],
        correctIndex: 1,
        explanation:
          'Privacy wraps implementation details inside child modules; children exist inside their parent’s context and can see ancestor items (just like `mod tests` calling private functions via `use super::*;`).',
      },
      {
        id: 'ch07-1-q2',
        prompt: 'What happens if you declare `pub struct Config { pub host: String, port: u16 }`?',
        options: [
          'Both `host` and `port` are public',
          '`host` is public, `port` is private, and outside modules cannot construct `Config { ... }` literally',
          'The code fails to compile because all fields must match the struct visibility',
          '`port` becomes read-only from outside',
        ],
        correctIndex: 1,
        explanation:
          'Struct fields default to private individually; any private field forces external callers to use a public constructor.',
      },
      {
        id: 'ch07-1-q3',
        prompt: 'How does Rust discover a new file `src/parser.rs`?',
        options: [
          'Cargo automatically compiles every `.rs` file found in `src/`',
          'You must declare `mod parser;` in the crate root (or parent module)',
          'You add `parser.rs` to `Cargo.toml`',
          'You write `use parser;` at the top of `main.rs`',
        ],
        correctIndex: 1,
        explanation:
          '`mod parser;` tells `rustc` to load `src/parser.rs` into the module tree; `use` only creates shortcuts to already-declared modules.',
      },
      {
        id: 'ch07-1-q4',
        prompt: 'How many library crates (`src/lib.rs`) can a single Cargo package contain?',
        options: ['Unlimited', 'At most one library crate (plus any number of binary crates)', 'Exactly two', 'Zero—only binary crates'],
        correctIndex: 1,
        explanation:
          'A Cargo package can contain 0 or 1 library crate and as many binary crates as needed (in `src/bin/`).',
      },
    ],
  },
  {
    slug: 'ch07-2-paths-use-reexports',
    chapterNumber: 7,
    chapterTitle: 'Packages, Crates, and Modules',
    sectionCode: '7.2',
    trackId: 'real-world',
    title: 'Module Paths (`crate::`, `super::`), `use` & `pub use`',
    subtitle: 'Designing ergonomic public APIs with nested imports, aliases, and re-exports.',
    readMinutes: 4,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch07-04-bringing-paths-into-scope-with-the-use-keyword.html',
    bigIdea:
      'Navigate your module tree cleanly with absolute (`crate::`) or relative (`super::`) paths, import idiomatic shortcuts with `use`, and flatten deep internal folders into a clean public API with `pub use`.',
    underTheHood:
      'A `use` statement creates a lexical alias inside the current module scope only—submodules do NOT automatically inherit parent `use` imports! When you design a library crate, your internal folder hierarchy (for maintainers) doesn’t have to match the API paths users import: `pub use internal::engine::Client;` lets users simply write `use my_crate::Client;` while you reorganize internals freely.',
    sections: [
      {
        heading: 'Idiomatic `use` Conventions',
        body: 'The Rust community follows two crisp conventions so readers immediately recognize where every identifier lives:',
        bullets: [
          'For **functions**, import the parent module (`use crate::math; math::add(1, 2);`) so it’s obvious `add` isn’t defined locally.',
          'For **structs, enums, and traits**, import the full path (`use std::collections::HashMap;`).',
          'Resolve name collisions with `as` (`use std::io::Result as IoResult;`), and combine imports with nested braces (`use std::io::{self, Write};`).',
        ],
      },
      {
        heading: 'Navigating with `super::` and `crate::`',
        body: '`crate::` starts from the crate root (like `/` in a filesystem), while `super::` moves one module up (like `..`). Use `super::` when sibling modules are tightly coupled and might be moved together.',
      },
    ],
    comparison: {
      title: 'Expecting a Child Module to Inherit a Parent’s `use` (`E0433`)',
      errorCode: 'E0433',
      brokenCode: `use std::collections::HashMap;

mod inner {
    pub fn make() -> HashMap<&'static str, i32> { // ERROR: HashMap not in scope here!
        HashMap::new()
    }
}`,
      compilerMessage: `error[E0433]: failed to resolve: use of undeclared type 'HashMap'`,
      fixedCode: `use std::collections::HashMap;

mod inner {
    use super::HashMap; // or use std::collections::HashMap;
    pub fn make() -> HashMap<&'static str, i32> {
        HashMap::new()
    }
}`,
      whyItWorks:
        'Each `mod { ... }` block starts a fresh scope; bringing `HashMap` in via `use super::HashMap;` or the full path resolves it cleanly.',
    },
    watchOut: {
      title: 'Avoid glob imports (`use foo::*;`) in normal application code',
      body: 'Glob imports make it hard to tell where a symbol came from and can break when upstream crates add new names. Reserve `*` for `prelude` modules and `use super::*;` inside `#[cfg(test)] mod tests`.',
    },
    playground: {
      title: 'Clean Public API Facade with `pub use` & `super::`',
      code: `mod engine {
    fn base_multiplier() -> u32 { 2 }

    pub mod scoring {
        pub fn compute(points: u32) -> u32 {
            // super:: reaches private helper in parent module!
            points * super::base_multiplier()
        }
    }

    // Re-export under a flatter, ergonomic path
    pub use scoring::compute as score;
}

fn main() {
    let final_score = engine::score(21);
    println!("Final score via re-export: {final_score}");
}`,
      tryItPrompt:
        'Add a `pub mod bonus { pub fn add(x: u32) -> u32 { x + 5 } }` inside `engine` and re-export it via `pub use`.',
    },
    challenge: {
      title: 'Fix the Scope & Add a `pub use` Re-export',
      goal: 'Use `super::` inside `sub` and re-export `Formatter` from `text` so `main()` compiles and passes the assertion.',
      brokenCode: `mod text {
    fn prefix() -> &'static str { "[LOG] " }

    pub mod detail {
        pub struct Formatter;
        impl Formatter {
            pub fn format(msg: &str) -> String {
                format!("{}{}", prefix(), msg)
            }
        }
    }
}

use text::Formatter;

fn main() {
    let line = Formatter::format("ready");
    assert_eq!(line, "[LOG] ready");
    println!("{line}");
}`,
      hint: 'Call `super::prefix()` inside `detail`, and add `pub use detail::Formatter;` inside `mod text`.',
      solutionCode: `mod text {
    fn prefix() -> &'static str { "[LOG] " }

    pub mod detail {
        pub struct Formatter;
        impl Formatter {
            pub fn format(msg: &str) -> String {
                format!("{}{}", super::prefix(), msg)
            }
        }
    }

    pub use detail::Formatter;
}

use text::Formatter;

fn main() {
    let line = Formatter::format("ready");
    assert_eq!(line, "[LOG] ready");
    println!("{line}");
}`,
    },
    quiz: [
      {
        id: 'ch07-2-q1',
        prompt: 'What does `use std::io::{self, Write};` import into scope?',
        options: [
          'Only `std::io::Write`',
          'Both `std::io` (the module itself) AND `std::io::Write`',
          'Everything in `std::io` like a glob `*`',
          'It is a syntax error',
        ],
        correctIndex: 1,
        explanation:
          'Using `self` inside nested `use` braces imports the parent path (`std::io`) alongside specific child items (`Write`).',
      },
      {
        id: 'ch07-2-q2',
        prompt: 'What is the practical purpose of `pub use internal::Widget;`?',
        options: [
          'It copies `Widget`’s source file into the parent directory',
          'It re-exports `Widget` as part of the current module’s public API, decoupling public paths from internal folder layout',
          'It makes private fields of `Widget` public',
          'It forces `Widget` to be static',
        ],
        correctIndex: 1,
        explanation:
          'Re-exporting lets library authors organize internals cleanly while offering users short, intuitive import paths.',
      },
      {
        id: 'ch07-2-q3',
        prompt: 'Why is `use crate::network::connect;` followed by `connect()` less idiomatic than `use crate::network; network::connect()`?',
        options: [
          'Importing functions directly doesn’t compile in Rust 2024',
          'Keeping the parent module qualifier clarifies that `connect` is defined in another module rather than locally',
          'Qualified function calls run faster',
          'Functions cannot be imported with `use`',
        ],
        correctIndex: 1,
        explanation:
          'Qualifying function calls with their parent module improves readability without tedious full paths.',
      },
      {
        id: 'ch07-2-q4',
        prompt: 'What does `super::` represent in a Rust module path?',
        options: [
          'The standard library `std::`',
          'The parent module immediately enclosing the current module',
          'The superclass of a struct',
          'The root of the workspace',
        ],
        correctIndex: 1,
        explanation:
          '`super::` steps up one level in the module tree, analogous to `..` in filesystem paths.',
      },
    ],
  },
  {
    slug: 'ch08-1-vectors-reallocation',
    chapterNumber: 8,
    chapterTitle: 'Common Collections',
    sectionCode: '8.1',
    trackId: 'real-world',
    title: '`Vec<T>`: Heap Growth, Safe Access & Reallocation Borrowing',
    subtitle: 'How `Vec<T>` grows in memory and why Rust prevents iterator invalidation at compile time.',
    readMinutes: 5,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch08-01-vectors.html',
    bigIdea:
      '`Vec<T>` stores a contiguous, growable array on the heap. Because pushing beyond capacity reallocates the entire buffer to a new address, Rust’s borrow checker forbids holding element references across a `.push()`.',
    underTheHood:
      'On the stack, `Vec<T>` is just 3 words: `(ptr, len, capacity)`. When `len == capacity` and you call `.push()`, the allocator reserves a larger contiguous block (typically 2× capacity), copies the old bytes over, and frees the old address. In C++, holding a pointer/reference to `v[0]` across `v.push_back()` causes **use-after-free**! In Rust, `let first = &v[0];` holds an immutable borrow on the entire `v`, so `v.push()` (which needs `&mut v`) is cleanly rejected at compile time.',
    diagram: 'vec-reallocation',
    sections: [
      {
        heading: 'Safe Reading (`get`) vs. Panicking Indexing (`[]`)',
        body: 'Choose `v.get(idx)` whenever an index comes from user input or runtime math (returns `Option<&T>`). Use `v[idx]` only when an out-of-bounds index represents a true programmer bug that should panic immediately.',
        code: `let mut v = Vec::with_capacity(4); // pre-allocate to avoid reallocs!
v.extend([10, 20, 30]);
for item in &mut v {
    *item += 5; // dereference &mut i32 to mutate in place
}`,
      },
      {
        heading: 'Storing Multiple Types in One `Vec` with an Enum',
        body: 'Because `Vec<T>` stores elements contiguously, all elements must share one concrete type `T`. To store heterogeneous spreadsheet cells (integers, floats, text), define a single `enum Cell { Int(i32), Float(f64), Text(String) }` and store `Vec<Cell>`!',
      },
    ],
    comparison: {
      title: 'Borrowing an Element Across `.push()` (`E0502`)',
      errorCode: 'E0502',
      brokenCode: `let mut v = vec![1, 2, 3];
let first = &v[0];
v.push(4);              // ERROR: may reallocate heap buffer!
println!("first = {first}");`,
      compilerMessage: `error[E0502]: cannot borrow 'v' as mutable because it is also borrowed as immutable`,
      fixedCode: `let mut v = vec![1, 2, 3];
let first = v[0]; // Copy i32 by value (no active borrow on v!)
v.push(4);
println!("first = {first}, len = {}", v.len());`,
      whyItWorks:
        'Copying the `i32` value (or finishing reads of `first` before calling `v.push(4)`) releases the borrow so reallocation is 100% safe.',
    },
    watchOut: {
      title: 'Dropping a `Vec<T>` drops every element inside it',
      body: 'When a `Vec<String>` goes out of scope, Rust runs `Drop` on every `String` inside and then frees the vector’s backing buffer—so references to elements can never outlive the vector.',
    },
    playground: {
      title: 'Inspecting `Vec` Capacity Growth & Enum Heterogeneous Rows',
      code: `#[derive(Debug)]
enum Cell {
    Int(i32),
    Text(String),
}

fn main() {
    let mut nums = Vec::new();
    for i in 0..6 {
        nums.push(i * 10);
        println!("pushed {:>2} -> len={}, cap={}", i * 10, nums.len(), nums.capacity());
    }

    // Mutate every element in place
    for n in &mut nums {
        *n += 1;
    }
    println!("After +1: {nums:?}");

    let row = vec![Cell::Text("Rust".into()), Cell::Int(2024)];
    println!("Mixed row: {row:?}");
}`,
      tryItPrompt:
        'Replace `Vec::new()` with `Vec::with_capacity(6)` and run again—watch `cap` stay at `6` with zero reallocations!',
    },
    challenge: {
      title: 'Fix the Vector Reallocation Borrow & Safe Lookup',
      goal: 'Fix the borrow conflict across `push` and safely handle an out-of-bounds lookup using `.get()`.',
      brokenCode: `fn main() {
    let mut scores = vec![10, 20, 30];
    let head = &scores[0];
    scores.push(40);
    println!("Head was {head}");

    let missing = scores[99];
    assert_eq!(missing, 0);
}`,
      hint: 'Copy `let head = scores[0];` (or print `head` before pushing), and replace `scores[99]` with `scores.get(99).copied().unwrap_or(0)`.',
      solutionCode: `fn main() {
    let mut scores = vec![10, 20, 30];
    let head = scores[0];
    scores.push(40);
    println!("Head was {head}");

    let missing = scores.get(99).copied().unwrap_or(0);
    assert_eq!(missing, 0);
    println!("Safely defaulted missing index to {missing}");
}`,
    },
    quiz: [
      {
        id: 'ch08-1-q1',
        prompt: 'Why does Rust forbid `let first = &v[0]; v.push(9); println!("{first}");` even though `push` only adds to the END of `v`?',
        options: [
          'Because `v.push` always inserts at index 0',
          'Because adding an element can reallocate the entire vector to a new heap address, leaving `first` dangling',
          'Because vectors cannot be read before being pushed to',
          'Because `println!` needs `&mut` access',
        ],
        correctIndex: 1,
        explanation:
          'When a `Vec` runs out of capacity, it moves all elements to a newly allocated buffer and frees the old one—any existing reference into the old buffer would dangle!',
      },
      {
        id: 'ch08-1-q2',
        prompt: 'Inside `for x in &mut v { ... }`, why must you write `*x += 1;` instead of `x += 1;`?',
        options: [
          'Because `x` has type `&mut i32`, so `*x` dereferences it to modify the underlying integer',
          'Because `*` means multiply in loops',
          'Because `for` loops only work on raw pointers',
          'You don’t need `*` in Rust 2024',
        ],
        correctIndex: 0,
        explanation:
          'Iterating `&mut v` yields mutable references (`&mut T`), which must be dereferenced with `*` to assign to the element.',
      },
      {
        id: 'ch08-1-q3',
        prompt: 'What is the idiomatic way to store values of 3 known different types inside a single `Vec`?',
        options: [
          'Use `Vec<any>`',
          'Define an `enum` with a variant for each type and store `Vec<MyEnum>`',
          'Cast everything to `usize`',
          'Store them as raw byte pointers',
        ],
        correctIndex: 1,
        explanation:
          'An enum gives you a single compile-time type with exhaustive `match` handling and contiguous cache-friendly storage.',
      },
      {
        id: 'ch08-1-q4',
        prompt: 'What does `Vec::with_capacity(100)` do?',
        options: [
          'Creates a vector containing 100 zeros (`len() == 100`)',
          'Pre-allocates heap space for 100 elements while keeping `len() == 0` so pushes don’t reallocate',
          'Sets a hard maximum cap of 100 elements',
          'Allocates the vector on the stack',
        ],
        correctIndex: 1,
        explanation:
          '`with_capacity` reserves memory up front (`len == 0, capacity >= 100`), avoiding repeated reallocations when you know the approximate size.',
      },
    ],
  },
  {
    slug: 'ch08-2-utf8-strings',
    chapterNumber: 8,
    chapterTitle: 'Common Collections',
    sectionCode: '8.2',
    trackId: 'real-world',
    title: '`String` vs. `&str`: UTF-8 Bytes, Scalars & Concatenation',
    subtitle: 'Why `s[0]` is forbidden, how `+` and `format!` handle ownership, and safe Unicode iteration.',
    readMinutes: 5,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch08-02-strings.html',
    bigIdea:
      'A Rust `String` is simply a `Vec<u8>` guaranteed to hold valid UTF-8. Because Unicode characters take 1 to 4 bytes, Rust refuses ambiguous `s[0]` indexing and asks you to explicitly pick `.bytes()` or `.chars()`.',
    underTheHood:
      'UTF-8 represents ASCII (`\'A\'`) in 1 byte, Latin accents (`\'é\'`) in 2 bytes, Vietnamese/CJK in 3 bytes, and emoji (`\'🦀\'`) in 4 bytes. Because byte offsets don’t equal character indices, `s[i]` could neither run in O(1) for characters nor safely return a valid character for bytes! Meanwhile, look closely at `s1 + &s2`: its signature is `fn add(self, s: &str) -> String`—it **moves** `s1` (reusing its heap buffer!) and borrows `s2` via deref coercion (`&String` -> `&str`).',
    diagram: 'utf8-string',
    sections: [
      {
        heading: 'Three Views of Any UTF-8 String',
        body: 'Depending on your problem, inspect a Rust string through the exact lens you need:',
        bullets: [
          '`s.bytes()` — raw `u8` UTF-8 bytes (`s.len()` returns byte length!).',
          '`s.chars()` — Unicode scalar values (`char`), ideal for text processing.',
          'Grapheme clusters (visual user-perceived letters like accented flags) — handled by crates like `unicode-segmentation`.',
        ],
      },
      {
        heading: 'Concatenating Without Ownership Headaches',
        body: 'Use `.push_str(&str)` to append in place, or `format!("{s1}-{s2}-{s3}")` when combining several strings—`format!` borrows ALL arguments and never takes ownership of any of them!',
        code: `let a = String::from("hello");
let b = String::from("world");
let combined = format!("{a}, {b}!"); // a and b are BOTH still usable!`,
      },
    ],
    comparison: {
      title: 'Using `s1` After `s1 + &s2` (`E0382`)',
      errorCode: 'E0382',
      brokenCode: `let s1 = String::from("Hello, ");
let s2 = String::from("Rust!");
let s3 = s1 + &s2; // moves s1!
println!("{s1} + {s2} = {s3}"); // ERROR: s1 was moved`,
      compilerMessage: `error[E0382]: borrow of moved value: 's1'`,
      fixedCode: `let s1 = String::from("Hello, ");
let s2 = String::from("Rust!");
let s3 = format!("{s1}{s2}"); // borrows both!
println!("'{s1}' + '{s2}' = '{s3}'");`,
      whyItWorks:
        '`format!` only borrows its inputs and allocates the combined `String`, keeping both `s1` and `s2` valid.',
    },
    watchOut: {
      title: '`.len()` is BYTES, not character count!',
      body: '`"Xin chào".len()` is `9` bytes (because `à` is 2 bytes in UTF-8), whereas `"Xin chào".chars().count()` is `8` characters!',
    },
    playground: {
      title: 'Inspecting UTF-8 Bytes vs. Chars & Safe Concatenation',
      code: `fn main() {
    let phrase = String::from("Aé🦀");
    println!("Text: {phrase}");
    println!("Byte length (.len()): {}", phrase.len());
    println!("Char count:           {}", phrase.chars().count());

    print!("Chars with byte offsets: ");
    for (byte_idx, ch) in phrase.char_indices() {
        print!("[{byte_idx}:{ch}] ");
    }
    println!();

    let first = String::from("Rust");
    let second = String::from("UTF-8");
    let joined = format!("{first} loves {second}");
    println!("{joined} (still own '{first}' and '{second}')");
}`,
      tryItPrompt:
        'Try changing `phrase` to `"Xin chào Việt Nam"` and inspect each character’s starting byte offset via `.char_indices()`.',
    },
    challenge: {
      title: 'Fix the String Indexing & Ownership Move',
      goal: 'Extract the first character safely without `s[0]` and combine `a` and `b` without invalidating `a`.',
      brokenCode: `fn main() {
    let word = String::from("🦀Rust");
    let first_char = word[0];

    let a = String::from("Safe");
    let b = String::from("UTF-8");
    let msg = a + " " + &b;

    assert_eq!(first_char, '🦀');
    assert_eq!(a, "Safe");
    assert_eq!(msg, "Safe UTF-8");
    println!("{first_char} -> {msg}");
}`,
      hint: 'Use `word.chars().next().unwrap()` to get the first `char`, and `format!("{a} {b}")` so `a` is not moved.',
      solutionCode: `fn main() {
    let word = String::from("🦀Rust");
    let first_char = word.chars().next().unwrap();

    let a = String::from("Safe");
    let b = String::from("UTF-8");
    let msg = format!("{a} {b}");

    assert_eq!(first_char, '🦀');
    assert_eq!(a, "Safe");
    assert_eq!(msg, "Safe UTF-8");
    println!("{first_char} -> {msg}");
}`,
    },
    quiz: [
      {
        id: 'ch08-2-q1',
        prompt: 'What does `"🦀".len()` return in Rust?',
        options: ['1', '2', '4', '8'],
        correctIndex: 2,
        explanation:
          '`.len()` returns the UTF-8 byte count, and the crab emoji `🦀` encodes into 4 UTF-8 bytes.',
      },
      {
        id: 'ch08-2-q2',
        prompt: 'After `let s3 = s1 + &s2;`, which variables remain valid to use?',
        options: [
          'All three (`s1`, `s2`, `s3`)',
          '`s2` and `s3` only (`s1` was moved into `+`)',
          '`s1` and `s3` only',
          'Only `s3`',
        ],
        correctIndex: 1,
        explanation:
          '`Add::add(self, rhs: &str)` takes `s1` by value (moving it) and borrows `s2`.',
      },
      {
        id: 'ch08-2-q3',
        prompt: 'Why can you pass `&String` to `+` when `Add::add` expects `&str`?',
        options: [
          'Rust clones the String into a `&str`',
          'Deref coercion automatically turns `&String` into `&str` (like `&s2[..]`)',
          '`String` and `&str` are the exact same type',
          'Only in debug builds',
        ],
        correctIndex: 1,
        explanation:
          'Because `String` implements `Deref<Target = str>`, `&String` coerces seamlessly to `&str`.',
      },
      {
        id: 'ch08-2-q4',
        prompt: 'What happens if you run `let slice = &"é"[0..1];`?',
        options: [
          'Returns `"e"`',
          'Fails to compile',
          'Panics at runtime because byte index 1 is NOT a valid UTF-8 character boundary',
          'Returns `None`',
        ],
        correctIndex: 2,
        explanation:
          '`"é"` takes 2 UTF-8 bytes; slicing in the middle of a multi-byte character panics to preserve UTF-8 validity.',
      },
    ],
  },
  {
    slug: 'ch08-3-hashmaps-entry-api',
    chapterNumber: 8,
    chapterTitle: 'Common Collections',
    sectionCode: '8.3',
    trackId: 'real-world',
    title: '`HashMap<K, V>`, Ownership & the Entry API',
    subtitle: 'Key/value ownership, SipHash DoS safety, and updating values cleanly without double lookups.',
    readMinutes: 4,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch08-03-hash-maps.html',
    bigIdea:
      '`HashMap<K, V>` maps hashed keys to values on the heap. Its `.entry(key).or_insert(val)` API computes the hash **once** and hands back a `&mut V` so updating or inserting is both fast and ergonomic.',
    underTheHood:
      'Inserting owned values like `String` into a `HashMap` **moves** them into the map (whereas `Copy` types like `i32` are copied). By default, Rust’s `HashMap` uses **SipHash 1-3**, a cryptographically strong hash function that prevents HashDoS attacks out of the box—if you ever need raw speed on trusted keys, you can swap in a custom `BuildHasher` like `FxHash` without changing any map logic.',
    sections: [
      {
        heading: 'Reading Safely with `.get().copied().unwrap_or()`',
        body: '`map.get(&key)` returns `Option<&V>`. Chaining `.copied().unwrap_or(0)` cleanly turns `Option<&i32>` into a plain `i32` without nested `match` blocks.',
      },
      {
        heading: 'The Three Ways to Insert/Update',
        body: 'Pick the exact insertion behavior you want:',
        bullets: [
          'Overwrite unconditionally: `scores.insert(key, new_val);`',
          'Insert ONLY if missing: `scores.entry(key).or_insert(50);`',
          'Modify existing OR initialize & modify: `*counts.entry(word).or_insert(0) += 1;`',
        ],
        code: `use std::collections::HashMap;
let mut counts = HashMap::new();
for word in "a b a c a".split_whitespace() {
    *counts.entry(word).or_insert(0) += 1;
}`,
      },
    ],
    comparison: {
      title: 'Using a Key After Moving It Into `HashMap::insert` (`E0382`)',
      errorCode: 'E0382',
      brokenCode: `use std::collections::HashMap;
let mut map = HashMap::new();
let key = String::from("Blue");
map.insert(key, 10);
println!("Inserted {key}"); // ERROR: key moved into map!`,
      compilerMessage: `error[E0382]: borrow of moved value: 'key'`,
      fixedCode: `use std::collections::HashMap;
let mut map = HashMap::new();
let key = String::from("Blue");
map.insert(key.clone(), 10);
println!("Inserted {key}: {:?}", map.get(&key));`,
      whyItWorks:
        'Cloning `key` (or using `&str` keys borrowed from an outer owner) keeps `key` available after insertion.',
    },
    watchOut: {
      title: 'HashMap iteration order is intentionally randomized',
      body: 'Every run of your program uses a fresh random SipHash seed, so iterating `for (k, v) in &map` prints keys in unpredictable order. Use `BTreeMap` if you need deterministic sorted keys!',
    },
    playground: {
      title: 'Grouping Items with `HashMap::entry().or_default()`',
      code: `use std::collections::HashMap;

fn main() {
    let entries = [
        ("Foundations", "Ownership"),
        ("Foundations", "Borrowing"),
        ("Systems", "Smart Pointers"),
        ("Systems", "Async/Await"),
    ];

    let mut by_track: HashMap<&str, Vec<&str>> = HashMap::new();
    for (track, topic) in entries {
        by_track.entry(track).or_default().push(topic);
    }

    let foundations_count = by_track.get("Foundations").map_or(0, Vec::len);
    println!("Foundations topics ({foundations_count}): {:?}", by_track.get("Foundations"));
    println!("All groups: {by_track:?}");
}`,
      tryItPrompt:
        'Use `by_track.entry("Mastery").or_default().push("Macros");` and print the updated map.',
    },
    challenge: {
      title: 'Fix the Word Frequency Counter Using the Entry API',
      goal: 'Fix the ownership move and increment word counts cleanly using `.entry().or_insert(0)` so `"rust"` has count `3`.',
      brokenCode: `use std::collections::HashMap;

fn main() {
    let mut counts: HashMap<String, u32> = HashMap::new();
    for word in ["rust", "book", "rust", "quiz", "rust"] {
        let key = word.to_string();
        counts.insert(key, 1);
        println!("Saw {key}");
    }
    assert_eq!(counts.get("rust"), Some(&3));
}`,
      hint: 'Use `*counts.entry(word.to_string()).or_insert(0) += 1;` instead of overwriting with `.insert(..., 1)`, and print `word` instead of the moved `key`.',
      solutionCode: `use std::collections::HashMap;

fn main() {
    let mut counts: HashMap<String, u32> = HashMap::new();
    for word in ["rust", "book", "rust", "quiz", "rust"] {
        *counts.entry(word.to_string()).or_insert(0) += 1;
        println!("Saw {word}");
    }
    assert_eq!(counts.get("rust"), Some(&3));
    println!("rust count = {}", counts["rust"]);
}`,
    },
    quiz: [
      {
        id: 'ch08-3-q1',
        prompt: 'What does `scores.entry("Blue").or_insert(50)` do if `"Blue"` is ALREADY in `scores` with value `10`?',
        options: [
          'Overwrites `10` with `50`',
          'Leaves `10` untouched and returns `&mut 10`',
          'Panics on duplicate key',
          'Returns `None`',
        ],
        correctIndex: 1,
        explanation:
          '`.or_insert(default)` only inserts when the entry is `Vacant`; if `Occupied`, it leaves the existing value intact and returns a mutable reference to it.',
      },
      {
        id: 'ch08-3-q2',
        prompt: 'Why can you call `map.get("Blue")` with a `&str` even when `map` has type `HashMap<String, i32>`?',
        options: [
          '`get` clones `"Blue"` into a new `String`',
          'Because `String` implements `Borrow<str>`, so `HashMap::get` accepts `&str` without allocating a `String`!',
          'Rust automatically converts all `HashMap<String, _>` into `HashMap<&str, _>`',
          'It actually fails to compile unless you pass `&String::from("Blue")`',
        ],
        correctIndex: 1,
        explanation:
          'The `Borrow` trait lets `HashMap<String, V>::get` look up `&str` keys with zero heap allocation!',
      },
      {
        id: 'ch08-3-q3',
        prompt: 'Which standard collection should you choose instead of `HashMap` if you always need keys iterated in sorted order?',
        options: ['`Vec<(K, V)>`', '`BTreeMap<K, V>`', '`HashSet<K>`', '`LinkedList<K>`'],
        correctIndex: 1,
        explanation:
          '`std::collections::BTreeMap` keeps keys sorted in a cache-friendly B-tree with deterministic iteration order.',
      },
      {
        id: 'ch08-3-q4',
        prompt: 'Why does Rust’s `HashMap` use SipHash by default instead of the fastest possible non-cryptographic hash?',
        options: [
          'SipHash is the only hash function that works on `String`',
          'SipHash resists Denial-of-Service hash-collision attacks on untrusted inputs',
          'SipHash guarantees sorted key order',
          'SipHash uses zero memory',
        ],
        correctIndex: 1,
        explanation:
          'Security by default: SipHash prevents attackers from crafting colliding keys to degrade O(1) lookups into O(n²).',
      },
    ],
  },
  {
    slug: 'ch09-1-panic-vs-result',
    chapterNumber: 9,
    chapterTitle: 'Error Handling',
    sectionCode: '9.1',
    trackId: 'real-world',
    title: '`panic!` Unwinding vs. Recoverable `Result<T, E>`',
    subtitle: 'Deciding when to crash fast vs. return `Result`, plus `unwrap_or_else` and `expect`.',
    readMinutes: 4,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch09-01-unrecoverable-errors-with-panic.html',
    bigIdea:
      'Rust treats **bugs** (`panic!`) and **expected failures** (`Result<T, E>`) as completely different categories. Libraries almost always return `Result` so callers decide whether to retry, fallback, or abort.',
    underTheHood:
      'When a `panic!` occurs, Rust defaults to **unwinding**: walking back up the stack and running `Drop` destructors on every local variable so files and locks clean up cleanly. For tiny embedded binaries, setting `panic = "abort"` in `Cargo.toml` under `[profile.release]` skips unwinding tables completely, shrinking binary size and terminating immediately via the OS.',
    sections: [
      {
        heading: 'When Is `panic!` / `.expect()` Actually Right?',
        body: 'Don’t blindly fear `.expect()`—the Rust Book gives clear guidelines on when panicking is idiomatic:',
        bullets: [
          'Examples, prototypes, and automated tests (`assert_eq!`, `.unwrap()`).',
          'When YOU know a condition can never fail even if the compiler doesn’t (e.g., `"127.0.0.1".parse::<IpAddr>().expect("hardcoded valid IP")`).',
          'When a contract/invariant is broken and continuing could corrupt data or cause security bugs.',
        ],
      },
      {
        heading: 'Lazy Fallbacks: `unwrap_or` vs. `unwrap_or_else`',
        body: '`.unwrap_or(compute())` ALWAYS evaluates `compute()` even when the `Result` is `Ok`! Use `.unwrap_or_else(|err| compute(err))` when building the fallback is expensive or needs to inspect the error.',
      },
    ],
    comparison: {
      title: 'Blind `.unwrap()` vs. Recoverable `Result` Handling',
      errorCode: 'Runtime Panic',
      brokenCode: `fn parse_age(s: &str) -> u8 {
    s.parse().unwrap() // Crashes entire server if user sends "abc"!
}`,
      compilerMessage: `thread 'main' panicked: called 'Result::unwrap()' on an 'Err' value`,
      fixedCode: `fn parse_age(s: &str) -> Result<u8, String> {
    let age: u8 = s.trim().parse().map_err(|e| format!("invalid age: {e}"))?;
    if age == 0 || age > 130 {
        return Err(format!("age {age} out of realistic range"));
    }
    Ok(age)
}`,
      whyItWorks:
        'Returning `Result` makes failure part of the function’s type signature so callers must handle bad input gracefully.',
    },
    watchOut: {
      title: 'Set `RUST_BACKTRACE=1` to pinpoint panics',
      body: 'Whenever a program panics during development, re-running with `RUST_BACKTRACE=1 cargo run` prints the exact call stack leading to the panic.',
    },
    playground: {
      title: 'Recovering from `Result` with `match` & `unwrap_or_else`',
      code: `#[derive(Debug)]
enum MathError {
    DivisionByZero,
    NegativeInput,
}

fn safe_sqrt_ratio(num: f64, den: f64) -> Result<f64, MathError> {
    if den == 0.0 {
        return Err(MathError::DivisionByZero);
    }
    let ratio = num / den;
    if ratio < 0.0 {
        return Err(MathError::NegativeInput);
    }
    Ok(ratio.sqrt())
}

fn main() {
    for (a, b) in [(36.0, 4.0), (10.0, 0.0), (-9.0, 1.0)] {
        let value = safe_sqrt_ratio(a, b).unwrap_or_else(|err| {
            println!("  Fallback triggered for ({a}, {b}) due to {err:?}");
            0.0
        });
        println!("sqrt({a}/{b}) => {value:.2}");
    }
}`,
      tryItPrompt:
        'Replace `.unwrap_or_else(...)` with a `match` that handles `MathError::DivisionByZero` and `MathError::NegativeInput` with custom user messages.',
    },
    challenge: {
      title: 'Replace Panicking `.unwrap()` with Recoverable `Result`',
      goal: 'Make `parse_port` return `Result<u16, String>` rejecting port `0` and non-numeric inputs so all 3 assertions pass.',
      brokenCode: `fn parse_port(raw: &str) -> u16 {
    let p: u16 = raw.trim().parse().unwrap();
    p
}

fn main() {
    assert_eq!(parse_port("8080"), Ok(8080));
    assert!(parse_port("0").is_err());
    assert!(parse_port("abc").is_err());
    println!("All port validations passed!");
}`,
      hint: 'Change return type to `Result<u16, String>`, use `.parse::<u16>().map_err(|e| e.to_string())?`, and check `if p == 0 { return Err("port cannot be 0".into()); }`.',
      solutionCode: `fn parse_port(raw: &str) -> Result<u16, String> {
    let p = raw.trim().parse::<u16>().map_err(|e| e.to_string())?;
    if p == 0 {
        return Err(String::from("port cannot be 0"));
    }
    Ok(p)
}

fn main() {
    assert_eq!(parse_port("8080"), Ok(8080));
    assert!(parse_port("0").is_err());
    assert!(parse_port("abc").is_err());
    println!("All port validations passed!");
}`,
    },
    quiz: [
      {
        id: 'ch09-1-q1',
        prompt: 'What is the difference between `panic = "unwind"` and `panic = "abort"` in `Cargo.toml`?',
        options: [
          '`unwind` catches panics like Java `try/catch`; `abort` is a compile error',
          '`unwind` walks up the stack running `Drop` cleanup; `abort` exits immediately for smaller binaries',
          '`abort` runs destructors twice',
          'They behave identically',
        ],
        correctIndex: 1,
        explanation:
          'Unwinding cleans up each stack frame; `panic = "abort"` omits unwinding metadata to produce smaller release executables.',
      },
      {
        id: 'ch09-1-q2',
        prompt: 'Why prefer `res.unwrap_or_else(|_| build_default())` over `res.unwrap_or(build_default())` when `build_default()` allocates?',
        options: [
          '`unwrap_or` doesn’t work on `Result`',
          '`unwrap_or` eagerly runs `build_default()` even when `res` is `Ok`, whereas `unwrap_or_else` only calls the closure on `Err`',
          '`unwrap_or_else` skips error checking',
          '`unwrap_or` panics on `Err`',
        ],
        correctIndex: 1,
        explanation:
          'Function arguments are always evaluated eagerly before calling `.unwrap_or`; closures make `.unwrap_or_else` lazy.',
      },
      {
        id: 'ch09-1-q3',
        prompt: 'When is calling `.expect("hardcoded IP is valid")` on `"127.0.0.1".parse::<IpAddr>()` idiomatic?',
        options: [
          'Never—`.expect()` is forbidden in production Rust',
          'When you have more domain knowledge than the compiler proving the input cannot fail, and you document that assumption in the message',
          'Only inside `unsafe` blocks',
          'Only when compiling with `--release`',
        ],
        correctIndex: 1,
        explanation:
          'The compiler cannot inspect string contents for `.parse()`, so `.expect("why this invariant holds")` is clean and self-documenting.',
      },
      {
        id: 'ch09-1-q4',
        prompt: 'Should a library function parsing untrusted user input `panic!` or return `Result`?',
        options: [
          '`panic!` so the application crashes right away',
          'Return `Result<T, E>` so the caller controls how to report or recover from invalid input',
          'Return `0` silently',
          'Write to `stdout` and return `()`',
        ],
        correctIndex: 1,
        explanation:
          'Returning `Result` gives calling applications the choice to display an error, retry, or abort.',
      },
    ],
  },
  {
    slug: 'ch09-2-question-mark-custom-types',
    chapterNumber: 9,
    chapterTitle: 'Error Handling',
    sectionCode: '9.2',
    trackId: 'real-world',
    title: 'Error Propagation (`?`), `From` Conversions & Validation Types',
    subtitle: 'Chaining fallible operations cleanly with `?` and making invalid values unrepresentable.',
    readMinutes: 5,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch09-02-recoverable-errors-with-result.html',
    bigIdea:
      'The `?` operator creates a clean "railway" flow: `Ok` values keep rolling forward while any `Err` automatically converts via the `From` trait and exits early. Pair this with custom validated types (like `Guess`) so invalid states can’t even exist.',
    underTheHood:
      'When you write `let x = fallible()?;`, `rustc` expands `?` into a match where `Err(e)` executes `return Err(From::from(e))`. That automatic `From::from` call is the secret sauce: if your function returns `Result<T, AppError>` and you implement `From<ParseIntError> for AppError`, then `?` seamlessly converts `ParseIntError` into `AppError` without manual `.map_err()` noise! Even `fn main() -> Result<(), Box<dyn std::error::Error>>` supports `?`!',
    diagram: 'result-railway',
    sections: [
      {
        heading: 'Composing Errors with `From` + `?`',
        body: 'Define a clean domain error enum (`AppError`) and implement `From` for each underlying error type so every step in your business logic stays one-line crisp:',
        code: `#[derive(Debug)]
enum AppError {
    MissingField,
    BadNumber(std::num::ParseIntError),
}
impl From<std::num::ParseIntError> for AppError {
    fn from(e: std::num::ParseIntError) -> Self { AppError::BadNumber(e) }
}`,
      },
      {
        heading: 'Parse, Don’t Validate (Custom Types like `Guess`)',
        body: 'Chapter 9.3 introduces a profound Rust design pattern: instead of checking `if guess < 1 || guess > 100` in ten different functions, wrap the check once inside `pub struct Guess { value: i32 }` with a private field and constructor `Guess::new(v) -> Result<Guess, ...>`. Every function accepting `Guess` is now guaranteed valid by the type system!',
      },
    ],
    comparison: {
      title: 'Using `?` Inside a `fn main()` That Returns `()` (`E0277`)',
      errorCode: 'E0277',
      brokenCode: `fn main() {
    let n: i32 = "42".parse()?; // ERROR: main returns (), not Result!
    println!("{n}");
}`,
      compilerMessage: `error[E0277]: the '?' operator can only be used in a function that returns 'Result' or 'Option'`,
      fixedCode: `fn main() -> Result<(), Box<dyn std::error::Error>> {
    let n: i32 = "42".parse()?;
    println!("{n}");
    Ok(())
}`,
      whyItWorks:
        'Giving `main` a `Result<(), Box<dyn Error>>` return type lets you use `?` directly for any error type implementing `std::error::Error`.',
    },
    watchOut: {
      title: 'Don’t mix `Option` and `Result` with `?` directly',
      body: 'Inside a `Result`-returning function, convert an `Option` first with `.ok_or(MyError::Missing)?` (or `.ok_or_else(|| ...)?`) before applying `?`.',
    },
    playground: {
      title: 'Automatic `From` Conversion with `?` + Validated `Guess` Type',
      code: `#[derive(Debug, PartialEq)]
enum ConfigError {
    MissingColon,
    InvalidInt(std::num::ParseIntError),
    OutOfRange(i32),
}

impl From<std::num::ParseIntError> for ConfigError {
    fn from(err: std::num::ParseIntError) -> Self {
        ConfigError::InvalidInt(err)
    }
}

#[derive(Debug)]
struct Guess(i32); // private inner field!

impl Guess {
    fn new(v: i32) -> Result<Self, ConfigError> {
        if (1..=100).contains(&v) { Ok(Self(v)) } else { Err(ConfigError::OutOfRange(v)) }
    }
    fn value(&self) -> i32 { self.0 }
}

fn parse_setting(line: &str) -> Result<(&str, Guess), ConfigError> {
    let (key, raw_val) = line.split_once(':').ok_or(ConfigError::MissingColon)?;
    let num: i32 = raw_val.trim().parse()?; // auto-converts via From!
    let guess = Guess::new(num)?;
    Ok((key.trim(), guess))
}

fn main() {
    for sample in ["target: 42", "target: 500", "target: abc", "no_colon"] {
        match parse_setting(sample) {
            Ok((k, g)) => println!("OK  '{sample}' -> {k} = {}", g.value()),
            Err(e) => println!("ERR '{sample}' -> {e:?}"),
        }
    }
}`,
      tryItPrompt:
        'Try adding `"target: 0"` to `sample` and observe how `Guess::new` rejects it via `OutOfRange(0)`.',
    },
    challenge: {
      title: 'Chain `Option` & `Result` Cleanly with `?`',
      goal: 'Fix `parse_second_num` so it returns `Result<i32, String>` using `.ok_or_else` and `?` (and fix `main`’s return type or handling) so all assertions pass.',
      brokenCode: `fn parse_second_num(csv: &str) -> Result<i32, String> {
    let second = csv.split(',').nth(1)?;
    let parsed: i32 = second.trim().parse()?;
    Ok(parsed)
}

fn main() {
    assert_eq!(parse_second_num("10, 25"), Ok(25));
    assert!(parse_second_num("only_one").is_err());
    assert!(parse_second_num("10, nope").is_err());
    println!("Parsed cleanly!");
}`,
      hint: 'Convert `Option<&str>` with `.ok_or_else(|| "missing second item".to_string())?` and parse with `.parse::<i32>().map_err(|e| e.to_string())?`.',
      solutionCode: `fn parse_second_num(csv: &str) -> Result<i32, String> {
    let second = csv
        .split(',')
        .nth(1)
        .ok_or_else(|| String::from("missing second item"))?;
    let parsed = second.trim().parse::<i32>().map_err(|e| e.to_string())?;
    Ok(parsed)
}

fn main() {
    assert_eq!(parse_second_num("10, 25"), Ok(25));
    assert!(parse_second_num("only_one").is_err());
    assert!(parse_second_num("10, nope").is_err());
    println!("Parsed cleanly!");
}`,
    },
    quiz: [
      {
        id: 'ch09-2-q1',
        prompt: 'What trait does `?` automatically invoke on an `Err(e)` value before returning it?',
        options: ['`Copy`', '`From` (`From::from(e)`)', '`Clone`', '`Display`'],
        correctIndex: 1,
        explanation:
          'Calling `From::from(e)` allows `?` to convert diverse low-level errors into your function’s unified error enum automatically.',
      },
      {
        id: 'ch09-2-q2',
        prompt: 'How do you turn an `Option<T>` into a `Result<T, E>` so you can use `?` inside a `Result`-returning function?',
        options: [
          'Call `.unwrap()`',
          'Call `.ok_or(err)` or `.ok_or_else(|| err)` before `?`',
          'Cast with `as Result`',
          'Put `??` instead of `?`',
        ],
        correctIndex: 1,
        explanation:
          '`.ok_or()` / `.ok_or_else()` maps `Some(v)` -> `Ok(v)` and `None` -> `Err(err)`.',
      },
      {
        id: 'ch09-2-q3',
        prompt: 'Why is `pub struct Guess { value: i32 }` (with private `value` and checked `Guess::new`) stronger than validating an `i32` in every function?',
        options: [
          'It makes integers take half as much RAM',
          'Once a `Guess` exists, the type system guarantees its invariant (`1..=100`) everywhere—validation happens once at the boundary',
          'It allows `Guess` to hold negative numbers',
          'It removes the need for `Result`',
        ],
        correctIndex: 1,
        explanation:
          'Encoding domain invariants into newtype structs ("Parse, Don’t Validate") eliminates redundant checks and prevents invalid data from ever entering core logic.',
      },
      {
        id: 'ch09-2-q4',
        prompt: 'Can `fn main()` return `Result<(), Box<dyn std::error::Error>>` in Rust?',
        options: [
          'No, `main` must always return `()`',
          'Yes—if `main` returns `Ok(())` the process exits with code 0; on `Err(e)` it prints `e` and exits non-zero',
          'Only in integration tests',
          'Only with `unsafe main()`',
        ],
        correctIndex: 1,
        explanation:
          '`main` can return any type implementing the `Termination` trait, including `()` and `Result<(), E>`.',
      },
    ],
  },
];
