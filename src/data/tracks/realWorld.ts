import type { Lesson } from '../types';

export const realWorldLessons: Lesson[] = [
  {
    slug: 'ch07-packages-crates-modules',
    chapterNumber: 7,
    trackId: 'real-world',
    title: 'Packages, Crates & Modules',
    subtitle: 'Organizing growing codebases with mod, pub, super, and use paths.',
    readMinutes: 4,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch07-00-managing-growing-projects-with-packages-crates-and-modules.html',
    bigIdea:
      'Everything inside a Rust module is private by default. You intentionally expose a clean public API using pub, navigate the module tree with crate:: or super::, and bring paths into scope with use.',
    sections: [
      {
        heading: 'The Module Hierarchy',
        body: 'Rust organizes code in three layers so your project stays navigable as it scales:',
        bullets: [
          'Package — one Cargo.toml containing one or more crates.',
          'Crate — a compilation unit: either a binary (src/main.rs) or a library (src/lib.rs).',
          'Module (mod) — groups related items and controls visibility/privacy.',
        ],
      },
      {
        heading: 'Privacy Rules: pub Structs vs. pub Enums',
        body: 'Making a struct pub does NOT automatically make its fields public—you choose field-by-field. By contrast, making an enum pub makes ALL of its variants public automatically.',
        code: `mod kitchen {
    pub struct Dish {
        pub name: String,
        secret_sauce: String, // stays private!
    }
    impl Dish {
        pub fn special(name: &str) -> Self {
            Self { name: name.into(), secret_sauce: "garlic".into() }
        }
    }
}`,
      },
      {
        heading: 'Idiomatic `use` Imports & Multi-File Modules',
        body: 'Bring functions in via their parent module (use std::collections; or use front_of_house::hosting; hosting::seat()), while structs and enums are usually imported directly by name (use std::collections::HashMap;). Writing `mod garden;` in src/lib.rs loads src/garden.rs.',
      },
    ],
    watchOut: {
      title: 'Private fields block external struct literals',
      body: 'If a pub struct has even one private field, outside modules cannot construct it with `Dish { ... }`—you must provide a public constructor function like `Dish::special(...)`.',
    },
    playground: {
      title: 'Modules, Visibility & Re-exports (pub use)',
      code: `mod cafe {
    pub mod menu {
        pub struct Order {
            pub drink: String,
            cost_cents: u32, // private field
        }

        impl Order {
            pub fn latte() -> Self {
                Self {
                    drink: String::from("Oat Latte"),
                    cost_cents: 550,
                }
            }

            pub fn receipt(&self) -> String {
                format!("{} - \${:.2}", self.drink, self.cost_cents as f64 / 100.0)
            }
        }
    }

    // Re-export so callers have a shorter path
    pub use menu::Order;
}

use cafe::Order;

fn main() {
    let my_order = Order::latte();
    println!("Ordered: {}", my_order.drink);
    println!("Receipt: {}", my_order.receipt());
}`,
      tryItPrompt:
        'Try printing `my_order.cost_cents` inside `main()` and click Run to see Rust’s privacy boundary in action.',
    },
    quiz: [
      {
        id: 'ch07-q1',
        prompt: 'What is the default visibility of items (functions, structs, fields) inside a Rust module?',
        options: [
          'Public to the entire crate',
          'Private to the defining module (and its child modules)',
          'Public to any crate that imports the package',
          'Visible only to parent modules',
        ],
        correctIndex: 1,
        explanation:
          'Items are private by default. Child modules can see private items in ancestor modules, but parent modules cannot see private items inside children unless marked pub.',
      },
      {
        id: 'ch07-q2',
        prompt: 'If you mark an `enum Status { Ok, Retry }` as `pub enum Status`, what is the visibility of `Ok` and `Retry`?',
        options: [
          'Private unless each variant is also marked `pub`',
          'Automatically public',
          'Accessible only through `super::`',
          'Visible only inside `src/lib.rs`',
        ],
        correctIndex: 1,
        explanation:
          'Enum variants inherit the enum’s visibility—making an enum pub makes all its variants pub, unlike struct fields which stay private by default.',
      },
      {
        id: 'ch07-q3',
        prompt: 'What does `pub use menu::Order;` inside `mod cafe` accomplish?',
        options: [
          'Copies the source code of Order into cafe',
          'Re-exports Order so external callers can import `cafe::Order` directly',
          'Makes all private fields of Order public',
          'Turns the binary crate into a library crate',
        ],
        correctIndex: 1,
        explanation:
          'pub use re-exports an item at a cleaner public path without forcing callers to know your internal module nesting.',
      },
    ],
  },
  {
    slug: 'ch08-common-collections',
    chapterNumber: 8,
    trackId: 'real-world',
    title: 'Common Collections',
    subtitle: 'Heap-allocated Vec<T>, UTF-8 String, and HashMap<K, V> without surprises.',
    readMinutes: 5,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch08-00-common-collections.html',
    bigIdea:
      'Unlike fixed-size arrays, Vec<T>, String, and HashMap<K, V> live on the heap and grow dynamically—and Rust prevents out-of-bounds bugs, invalid UTF-8 slicing, and iterator invalidation.',
    sections: [
      {
        heading: 'Vectors: Vec<T>',
        body: 'Vectors store variable-length lists of values of the same type. Use vec![1, 2, 3] to create one quickly. Indexing with v[10] panics if out of bounds, whereas v.get(10) safely returns Option<&T>.',
        code: `let mut scores = vec![10, 20, 30];
scores.push(40);
if let Some(third) = scores.get(2) {
    println!("Third score: {third}");
}`,
      },
      {
        heading: 'Strings Are Valid UTF-8 Bytes',
        body: 'Because Unicode characters can take 1 to 4 bytes in UTF-8, Rust forbids direct integer indexing like s[0]—which would be ambiguous and potentially split a multi-byte character. Instead, iterate cleanly with s.chars() or s.bytes().',
      },
      {
        heading: 'Hash Maps & The Entry API',
        body: 'HashMap<K, V> maps keys to values. Its .entry(key).or_insert(default) API is an ergonomic gem for counting words or updating values in place without double lookups.',
        code: `use std::collections::HashMap;
let mut counts = HashMap::new();
for word in "rust is fast and rust is safe".split_whitespace() {
    *counts.entry(word).or_insert(0) += 1;
}`,
      },
    ],
    watchOut: {
      title: 'Don’t mutate a Vec while holding a reference to an element',
      body: 'If you do `let first = &v[0]; v.push(99); println!("{first}");`, Rust refuses to compile! Pushing might reallocate the vector to a new memory address, which would leave `first` dangling.',
    },
    playground: {
      title: 'Vec, UTF-8 Chars & HashMap Word Counter',
      code: `use std::collections::HashMap;

fn main() {
    // 1. Safe Vec access
    let nums = vec![5, 10, 15];
    println!("Index 1: {:?}, Index 9: {:?}", nums.get(1), nums.get(9));

    // 2. UTF-8 Strings
    let hello = String::from("Xin chào 🦀");
    println!("Byte len: {}, Char count: {}", hello.len(), hello.chars().count());

    // 3. HashMap with .entry().or_insert()
    let text = "rust book rust quiz rust";
    let mut freq = HashMap::new();
    for word in text.split_whitespace() {
        *freq.entry(word).or_insert(0) += 1;
    }
    println!("Word counts: {freq:?}");
}`,
      tryItPrompt:
        'Try adding a new sentence to `text` and print which word appeared the most times.',
    },
    quiz: [
      {
        id: 'ch08-q1',
        prompt: 'What is the difference between `v[100]` and `v.get(100)` on a 3-element `Vec<i32>`?',
        options: [
          'Both return `None`',
          '`v[100]` panics at runtime, while `v.get(100)` returns `None`',
          '`v.get(100)` panics, while `v[100]` returns 0',
          'Both fail to compile',
        ],
        correctIndex: 1,
        explanation:
          'Square-bracket indexing panics immediately on out-of-bounds access; .get() returns Option<&T> so you can handle missing indices gracefully.',
      },
      {
        id: 'ch08-q2',
        prompt: 'Why does Rust forbid indexing a `String` with `s[0]`?',
        options: [
          'Strings are immutable in Rust',
          'UTF-8 characters vary in byte length, so byte index 0 may not be a valid character and O(1) character indexing isn’t possible',
          'Strings are stored as linked lists',
          'Only `Vec<char>` exists in Rust',
        ],
        correctIndex: 1,
        explanation:
          'A UTF-8 String is a wrapper around Vec<u8>. Indexing by byte could slice into the middle of a multi-byte character (like Vietnamese diacritics or emoji), so Rust asks you to be explicit with .chars() or .bytes().',
      },
      {
        id: 'ch08-q3',
        prompt: 'What does `map.entry("apples").or_insert(0)` return?',
        options: [
          'A boolean indicating if the key existed',
          'A mutable reference (`&mut V`) to the existing or newly inserted value',
          'An owned copy of the key',
          'An `Option<V>`',
        ],
        correctIndex: 1,
        explanation:
          'or_insert returns a &mut V pointing to the value in the map, allowing you to dereference and modify it directly like `*count += 1`.',
      },
    ],
  },
  {
    slug: 'ch09-error-handling',
    chapterNumber: 9,
    trackId: 'real-world',
    title: 'Error Handling Without Exceptions',
    subtitle: 'Recoverable Result<T, E>, unrecoverable panic!, and the ? operator.',
    readMinutes: 4,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch09-00-error-handling.html',
    bigIdea:
      'Rust separates bugs (panic!) from expected failures (Result<T, E>). Using the ? operator lets you propagate errors cleanly up the call stack in a single character—no try/catch boilerplate.',
    sections: [
      {
        heading: 'panic! vs. Result<T, E>',
        body: 'Reach for Result whenever failure is expected and the caller might recover (bad user input, missing file, network timeout). Reserve panic! (or .expect("why this can’t fail")) for broken invariants, tests, and quick prototypes.',
        bullets: [
          'Result<T, E> has two variants: Ok(T) and Err(E).',
          '.unwrap() panics with a generic message on Err; .expect("reason") adds your explanation.',
        ],
      },
      {
        heading: 'Propagating Errors with ?',
        body: 'Putting ? after a Result unwraps Ok(val) or immediately returns Err(e) from the enclosing function (automatically converting the error type via the From trait). It also works on Option<T>!',
        code: `fn parse_port(input: &str) -> Result<u16, std::num::ParseIntError> {
    let port: u16 = input.trim().parse()?;
    Ok(port)
}`,
      },
    ],
    watchOut: {
      title: 'Using `?` requires a compatible return type',
      body: 'You cannot use `?` inside a `fn main()` that returns `()`. Either handle the Result there, or change the signature to `fn main() -> Result<(), Box<dyn std::error::Error>>`!',
    },
    playground: {
      title: 'Clean Error Propagation with `?` and Custom Messages',
      code: `fn parse_pair(text: &str) -> Result<(i32, i32), String> {
    let (left, right) = text
        .split_once(',')
        .ok_or_else(|| format!("Missing comma in '{text}'"))?;

    let a = left.trim().parse::<i32>().map_err(|e| format!("Bad first number: {e}"))?;
    let b = right.trim().parse::<i32>().map_err(|e| format!("Bad second number: {e}"))?;
    Ok((a, b))
}

fn main() {
    for sample in ["10, 25", "42", "7, nope"] {
        match parse_pair(sample) {
            Ok((a, b)) => println!("'{sample}' -> sum = {}", a + b),
            Err(err) => println!("'{sample}' -> error: {err}"),
        }
    }
}`,
      tryItPrompt:
        'Add a check inside `parse_pair` that returns `Err` if either number is negative, then test it with `"-3, 10"`.',
    },
    quiz: [
      {
        id: 'ch09-q1',
        prompt: 'What does the `?` operator do when applied to an `Err(e)` value?',
        options: [
          'Panics and terminates the thread immediately',
          'Returns `Err(e.into())` early from the current function',
          'Replaces the error with a default value',
          'Logs the error and continues execution',
        ],
        correctIndex: 1,
        explanation:
          'The ? operator returns the Err early to the caller, converting it via the From trait if needed, while letting Ok(v) continue smoothly.',
      },
      {
        id: 'ch09-q2',
        prompt: 'Why is `.expect("config path must exist")` generally preferred over `.unwrap()` when panicking is intentional?',
        options: [
          '.expect() never panics',
          '.expect() is faster at runtime',
          '.expect() documents your assumption and prints a clear error message if the invariant ever breaks',
          '.unwrap() is deprecated in Rust 2024',
        ],
        correctIndex: 2,
        explanation:
          'Both panic on Err/None, but .expect() tells future you exactly why you believed the value could never fail.',
      },
      {
        id: 'ch09-q3',
        prompt: 'Can the `?` operator be used on `Option<T>` values as well as `Result<T, E>`?',
        options: [
          'Yes, inside functions that return `Option<U>`',
          'No, `?` only works on `Result`',
          'Only if you wrap it in `unsafe`',
          'Only inside `main()`',
        ],
        correctIndex: 0,
        explanation:
          'Inside a function returning Option, `?` unwraps Some(v) or returns None immediately—super handy for chaining optional lookups.',
      },
    ],
  },
  {
    slug: 'ch10-generics-traits-lifetimes',
    chapterNumber: 10,
    trackId: 'real-world',
    title: 'Generics, Traits & Lifetimes',
    subtitle: 'Zero-cost abstraction: reusable types, shared behavior, and reference lifetimes.',
    readMinutes: 5,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch10-00-generics.html',
    bigIdea:
      'Generics remove code duplication at zero runtime cost (monomorphization), traits define shared behavior like interfaces, and lifetimes (\'a) tell the compiler how long returned references stay valid.',
    sections: [
      {
        heading: 'Generics + Traits = Expressive Reusable Code',
        body: 'A generic function like `fn largest<T: PartialOrd>(list: &[T]) -> &T` works for integers, floats, and strings alike. Rust compiles specialized machine code for each concrete type you actually use—so generics carry zero runtime overhead.',
        code: `trait Summarize {
    fn summary(&self) -> String;
}

fn announce(item: &impl Summarize) {
    println!("Breaking: {}", item.summary());
}`,
      },
      {
        heading: 'Demystifying Lifetimes (`\'a`)',
        body: 'Lifetimes never change how long a value lives—they simply describe the relationship between input and output references so the borrow checker can guarantee no dangling pointers.',
        code: `fn longest<'a>(x: &'a str, y: &'a str) -> &'a str {
    if x.len() >= y.len() { x } else { y }
}`,
        bullets: [
          'Read `\'a` as: "the returned slice lives at least as long as the shorter of `x` and `y`."',
          'Thanks to lifetime elision rules, you omit `\'a` in ~90% of Rust functions.',
        ],
      },
    ],
    watchOut: {
      title: 'You cannot return a reference to a local variable',
      body: 'Adding `\'a` will never let a function return `&local_string` because `local_string` is dropped when the function ends. Return an owned `String` instead!',
    },
    playground: {
      title: 'Traits, Generic Bounds & Lifetimes Together',
      code: `trait Describe {
    fn describe(&self) -> String;
}

struct Book {
    title: String,
    pages: u32,
}

impl Describe for Book {
    fn describe(&self) -> String {
        format!("'{}' ({} pages)", self.title, self.pages)
    }
}

fn longest<'a>(a: &'a str, b: &'a str) -> &'a str {
    if a.len() >= b.len() { a } else { b }
}

fn print_card<T: Describe>(item: &T) {
    println!("[Card] {}", item.describe());
}

fn main() {
    let book = Book { title: "The Rust Book".into(), pages: 560 };
    print_card(&book);

    let winner = longest("ownership", "lifetimes");
    println!("Longer word: {winner}");
}`,
      tryItPrompt:
        'Define a second struct `Article { headline: String }`, implement `Describe` for it, and pass it to `print_card`.',
    },
    quiz: [
      {
        id: 'ch10-q1',
        prompt: 'What runtime performance penalty do Rust generics (`fn foo<T>(x: T)`) add?',
        options: [
          'Every generic value is boxed on the heap',
          'None—Rust monomorphizes generics into concrete type-specific code at compile time',
          'Dynamic vtable dispatch on every call',
          'A 10% garbage collection overhead',
        ],
        correctIndex: 1,
        explanation:
          'Monomorphization turns generic code into concrete machine code for each used type during compilation, making generics a zero-cost abstraction.',
      },
      {
        id: 'ch10-q2',
        prompt: 'What does the lifetime annotation `\'a` in `fn longest<\'a>(x: &\'a str, y: &\'a str) -> &\'a str` actually do?',
        options: [
          'Extends the lifetime of `x` and `y` onto the heap',
          'Tells the compiler that the returned reference is valid for the overlapping (shorter) lifetime of `x` and `y`',
          'Makes the strings static for the entire program',
          'Clones whichever string is longer',
        ],
        correctIndex: 1,
        explanation:
          'Lifetimes describe constraints between references; they never alter how long data actually lives.',
      },
      {
        id: 'ch10-q3',
        prompt: 'Which syntax is equivalent to `fn notify(item: &impl Summary)`?',
        options: [
          'fn notify<T: Summary>(item: &T)',
          'fn notify(item: Summary)',
          'fn notify<Summary>(item: &Summary)',
          'fn notify(item: &dyn Summary) with zero difference',
        ],
        correctIndex: 0,
        explanation:
          '`&impl Summary` is syntactic sugar for a generic type parameter bounded by `T: Summary` (static dispatch).',
      },
    ],
  },
  {
    slug: 'ch11-automated-tests',
    chapterNumber: 11,
    trackId: 'real-world',
    title: 'Writing Automated Tests',
    subtitle: 'Built-in #[test], assertions, #[should_panic], and cargo test workflows.',
    readMinutes: 4,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch11-00-testing.html',
    bigIdea:
      'Testing is built straight into Rust and Cargo—no third-party test runner required. Put unit tests right next to private code in #[cfg(test)] mod tests, and public API tests in tests/.',
    sections: [
      {
        heading: 'Essential Assertion Macros',
        body: 'Mark any test function with #[test] and run `cargo test`. Rust executes tests in parallel by default and captures stdout for passing tests.',
        bullets: [
          'assert!(expr) — passes when expr is true.',
          'assert_eq!(left, right) / assert_ne!(left, right) — prints both values on failure (types must implement Debug + PartialEq).',
          '#[should_panic(expected = "...")] — verifies that invalid input panics with the expected message.',
          'Tests can also return `Result<(), String>` so you can use `?` inside tests!',
        ],
      },
      {
        heading: 'Unit Tests vs. Integration Tests',
        body: 'Unit tests live inside `#[cfg(test)] mod tests` in the same file (and can test private helper functions). Integration tests live in a top-level `tests/` folder and test your library strictly as an external user.',
        code: `#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn adds_correctly() {
        assert_eq!(add(2, 3), 5);
    }
}`,
      },
    ],
    watchOut: {
      title: 'Hidden println! output during cargo test',
      body: 'Cargo hides stdout from passing tests to keep output tidy. Run `cargo test -- --show-output` when you want to see your debug prints, or `cargo test my_test` to filter by name.',
    },
    playground: {
      title: 'Assert Macros & Testable Logic',
      code: `fn clamp_percent(value: i32) -> i32 {
    if value < 0 {
        0
    } else if value > 100 {
        100
    } else {
        value
    }
}

fn main() {
    // Running assertions right inside main so you can verify immediately!
    assert_eq!(clamp_percent(45), 45);
    assert_eq!(clamp_percent(-10), 0);
    assert_eq!(clamp_percent(150), 100);
    assert_ne!(clamp_percent(99), 100);

    println!("All 4 assertions passed!");
}`,
      tryItPrompt:
        'Change `assert_eq!(clamp_percent(150), 100)` to expect `99` and click Run to see Rust’s clear left/right assertion failure output.',
    },
    quiz: [
      {
        id: 'ch11-q1',
        prompt: 'Why do unit test modules wear the `#[cfg(test)]` attribute?',
        options: [
          'So Cargo only compiles the test module when running `cargo test`, not in production `cargo build`',
          'To force tests to run single-threaded',
          'Because Rust cannot compile modules named `tests` otherwise',
          'To automatically expose private functions publicly',
        ],
        correctIndex: 0,
        explanation:
          '#[cfg(test)] is conditional compilation: test code is excluded from normal builds, keeping build times fast and release binaries small.',
      },
      {
        id: 'ch11-q2',
        prompt: 'What is the key difference between unit tests in `src/` and integration tests in `tests/`?',
        options: [
          'Integration tests run slower so they require nightly Rust',
          'Unit tests can call private functions in the same module, while integration tests can only call your crate’s public API',
          'Integration tests cannot use `assert_eq!`',
          'Unit tests cannot be run with `cargo test`',
        ],
        correctIndex: 1,
        explanation:
          'Every file in `tests/` is compiled as its own separate crate that imports your library crate, guaranteeing you test the exact public interface users see.',
      },
      {
        id: 'ch11-q3',
        prompt: 'What does `#[should_panic(expected = "out of range")]` verify?',
        options: [
          'That the test does NOT panic',
          'That the test panics AND the panic message contains the substring "out of range"',
          'That the test returns Err("out of range")',
          'That Cargo skips the test',
        ],
        correctIndex: 1,
        explanation:
          'Adding `expected = "..."` prevents false positives where a test panics for a completely unrelated bug.',
      },
    ],
  },
  {
    slug: 'ch12-cli-project',
    chapterNumber: 12,
    trackId: 'real-world',
    title: 'Building a CLI App (minigrep)',
    subtitle: 'Thin main.rs, testable lib.rs, environment variables, and stderr.',
    readMinutes: 4,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch12-00-an-io-project.html',
    bigIdea:
      'Keep src/main.rs tiny: parse arguments, call your library’s run(config), and print errors to stderr with eprintln!. Put all real logic in src/lib.rs so it is clean, modular, and easy to unit test.',
    sections: [
      {
        heading: 'The Golden Pattern: Thin main.rs + Rich lib.rs',
        body: 'In Chapter 12, the Rust Book builds `minigrep`, a mini grep CLI. Separating configuration parsing (`Config::build`), file reading (`fs::read_to_string`), and pure search logic (`search`) transforms messy scripts into testable software.',
        bullets: [
          'std::env::args() yields command-line arguments as an iterator.',
          'std::env::var("IGNORE_CASE").is_ok() checks flags from environment variables.',
          'eprintln!("Error: {e}") writes errors to standard error so stdout stays clean for piping.',
        ],
      },
      {
        heading: 'Test-Driven Development (TDD) for Pure Logic',
        body: 'By writing `search<\'a>(query: &str, contents: &\'a str) -> Vec<&\'a str>` as a pure function with zero file I/O, you can test case-sensitive and case-insensitive matching in milliseconds.',
      },
    ],
    watchOut: {
      title: 'Print errors to stderr, not stdout!',
      body: 'If someone runs `minigrep to poem.txt > output.txt`, using `println!` for errors accidentally writes your error message into `output.txt`. Always use `eprintln!` for diagnostics.',
    },
    playground: {
      title: 'MiniGrep Core Search Logic',
      code: `fn search<'a>(query: &str, contents: &'a str, ignore_case: bool) -> Vec<&'a str> {
    let mut results = Vec::new();
    let needle = if ignore_case { query.to_lowercase() } else { query.to_string() };

    for line in contents.lines() {
        let matched = if ignore_case {
            line.to_lowercase().contains(&needle)
        } else {
            line.contains(&needle)
        };
        if matched {
            results.push(line);
        }
    }
    results
}

fn main() {
    let poem = "\
Rust:
safe, fast, productive.
Pick three.
Trust me.";

    println!("Case-sensitive 'duct': {:?}", search("duct", poem, false));
    println!("Case-insensitive 'rUsT': {:?}", search("rUsT", poem, true));
}`,
      tryItPrompt:
        'Change the query `"duct"` to `"rust"` with `ignore_case = false` vs `true` and compare the matched lines.',
    },
    quiz: [
      {
        id: 'ch12-q1',
        prompt: 'Why does the Rust Book recommend moving CLI business logic from `src/main.rs` into `src/lib.rs`?',
        options: [
          'src/main.rs cannot import standard library modules',
          'Logic in src/lib.rs is cleanly decoupled from process exit codes and can be unit- and integration-tested directly',
          'src/lib.rs compiles 10x faster than main.rs',
          'Cargo refuses to run tests if main.rs exists',
        ],
        correctIndex: 1,
        explanation:
          'Keeping main.rs focused on argument parsing, error printing, and exit status makes all core logic reusable and directly testable.',
      },
      {
        id: 'ch12-q2',
        prompt: 'Why should CLI error messages use `eprintln!` instead of `println!`?',
        options: [
          'eprintln! automatically exits the program with code 1',
          'eprintln! writes to stderr so error text stays visible on screen even when stdout is redirected to a file',
          'println! cannot format String errors',
          'eprintln! is required inside Result-returning functions',
        ],
        correctIndex: 1,
        explanation:
          'Writing errors to stderr keeps stdout pure for data output and shell pipes.',
      },
      {
        id: 'ch12-q3',
        prompt: 'In `fn search<\'a>(query: &str, contents: &\'a str) -> Vec<&\'a str>`, why is `\'a` tied to `contents` instead of `query`?',
        options: [
          'Because `query` is always static',
          'Because the returned line slices borrow directly from `contents`, not from `query`',
          'Because `contents` is the second parameter',
          'Because Vec cannot hold references to the first parameter',
        ],
        correctIndex: 1,
        explanation:
          'Each string slice in the returned Vec points into `contents`, so the compiler only needs `contents` to outlive the result.',
      },
    ],
  },
  {
    slug: 'ch13-closures-iterators',
    chapterNumber: 13,
    trackId: 'real-world',
    title: 'Closures & Iterators',
    subtitle: 'Anonymous functions, capturing environments, and zero-cost iterator pipelines.',
    readMinutes: 5,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch13-00-functional-features.html',
    bigIdea:
      'Closures are inline functions that capture surrounding variables automatically, and Rust iterators are lazy, composable pipelines that compile down to code as fast as hand-written loops.',
    sections: [
      {
        heading: 'Closures & How They Capture',
        body: 'Closures look like `|x| x + 1`. Rust automatically infers parameter types and captures variables in the least restrictive way needed: immutable borrow (`Fn`), mutable borrow (`FnMut`), or taking ownership (`FnOnce` / `move`).',
        code: `let threshold = 10;
let is_high = |n: &i32| *n >= threshold; // borrows threshold`,
      },
      {
        heading: 'Lazy Iterator Adapters vs. Consumers',
        body: 'Calling `.map()` or `.filter()` does ZERO work on its own—iterators are lazy! Work happens only when you call a consuming adapter like `.collect()`, `.sum()`, or `.count()`.',
        code: `let evens_doubled: Vec<i32> = (1..=6)
    .filter(|n| n % 2 == 0)
    .map(|n| n * 2)
    .collect(); // [4, 8, 12]`,
        bullets: [
          '.iter() yields immutable references (&T).',
          '.iter_mut() yields mutable references (&mut T).',
          '.into_iter() consumes the collection and yields owned values (T).',
        ],
      },
    ],
    watchOut: {
      title: 'Unused iterator adapters do nothing',
      body: 'Writing `v.iter().map(|x| x + 1);` triggers a warning because nothing consumed the iterator. Chain `.collect()`, `.for_each(...)`, or use a `for` loop to drive it.',
    },
    playground: {
      title: 'Functional Pipelines with Closures & Iterators',
      code: `fn main() {
    let prices_cents = vec![299, 1250, 450, 2100, 800];
    let min_cents = 500;

    // Filter items >= $5.00, apply 10% discount, sum total
    let discounted_total: i32 = prices_cents
        .iter()
        .filter(|&&price| price >= min_cents)
        .map(|&price| price * 90 / 100)
        .sum();

    let qualifying: Vec<i32> = prices_cents
        .iter()
        .copied()
        .filter(|&p| p >= min_cents)
        .collect();

    println!("Qualifying items (cents): {qualifying:?}");
    println!("Discounted total: \${:.2}", discounted_total as f64 / 100.0);
}`,
      tryItPrompt:
        'Change the pipeline to also include a `.take(2)` before `.sum()` to see how lazy iterators stop early!',
    },
    quiz: [
      {
        id: 'ch13-q1',
        prompt: 'What happens when you write `let it = vec![1, 2, 3].iter().map(|x| x * 10);` without calling `.collect()` or iterating over `it`?',
        options: [
          'It immediately allocates a new Vec `[10, 20, 30]`',
          'Nothing is computed yet because Rust iterators are lazy',
          'It mutates the original vector in place',
          'It panics at runtime',
        ],
        correctIndex: 1,
        explanation:
          'Iterator adapters like .map() and .filter() only construct a lazy iterator struct; no elements are processed until a consumer drives .next().',
      },
      {
        id: 'ch13-q2',
        prompt: 'What does putting the `move` keyword before a closure (`move |x| ...`) do?',
        options: [
          'Forces the closure to run on a new OS thread automatically',
          'Forces the closure to take ownership of the environment variables it uses',
          'Prevents the closure from taking parameters',
          'Makes the closure faster by skipping bounds checks',
        ],
        correctIndex: 1,
        explanation:
          '`move` transfers ownership of captured values into the closure—essential when sending a closure to another thread or returning it from a function.',
      },
      {
        id: 'ch13-q3',
        prompt: 'How does the performance of a chained Rust iterator (`.filter().map().sum()`) typically compare to a hand-written `for` loop?',
        options: [
          'Iterators are 2–3x slower due to intermediate allocations',
          'Comparable or identical—LLVM unrolls and optimizes iterators as zero-cost abstractions',
          'Iterators only optimize in debug mode',
          'Loops cannot be vectorized while iterators can',
        ],
        correctIndex: 1,
        explanation:
          'Iterators do not allocate intermediate collections and inline closure calls, often compiling to the exact same (or even tighter) assembly as manual loops.',
      },
    ],
  },
];
