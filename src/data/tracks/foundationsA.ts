import type { Lesson } from '../types';

export const foundationsALessons: Lesson[] = [
  {
    slug: 'ch01-1-hello-macros',
    chapterNumber: 1,
    chapterTitle: 'Getting Started',
    sectionCode: '1.1',
    trackId: 'foundations',
    title: 'rustc, main() & Compile-Time Macros',
    subtitle: 'How ahead-of-time compilation works and why println! ends with an exclamation mark.',
    readMinutes: 4,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch01-02-hello-world.html',
    bigIdea:
      'Rust compiles directly into native machine code before anyone runs your program. There is no runtime interpreter or garbage collector—and the `!` on `println!` means the compiler expands and type-checks your format string before generating binary code.',
    underTheHood:
      'When `rustc` compiles `main.rs`, it parses your code into an AST, expands macros like `println!`, runs the type checker and borrow checker, lowers to MIR (Mid-level IR), and hands LLVM optimized IR to emit a standalone OS executable. Format strings like `println!("{x}")` are validated at compile time—so passing the wrong number of arguments or an unprintable type is caught before your code ever runs.',
    sections: [
      {
        heading: 'Executable Entry Point & Style Conventions',
        body: 'Every Rust binary begins in `fn main()`. Rust standardizes formatting across the entire ecosystem via `rustfmt` (4-space indentation, snake_case functions, CamelCase types) so every Rust codebase feels familiar on day one.',
        code: `fn main() {
    let edition = 2024;
    println!("Rust {edition} compiles straight to native code!");
}`,
      },
      {
        heading: 'Why Macros Exist Alongside Functions',
        body: 'Ordinary Rust functions require a fixed number of arguments with known static types. Formatting output (`println!`, `format!`, `eprintln!`) needs variable arguments and compile-time format-string parsing—which is why Rust makes them macros ending in `!`.',
        bullets: [
          '`println!("{}", val)` uses the `Display` trait for user-facing output.',
          '`println!("{:?}", val)` uses the `Debug` trait for developer inspection.',
          '`println!("{val}")` captures local variable `val` inline cleanly.',
        ],
      },
    ],
    comparison: {
      title: 'Calling a macro without `!`',
      errorCode: 'E0423',
      brokenCode: `fn main() {
    println("Hello, Rust!");
}`,
      compilerMessage: `error[E0423]: expected function, found macro 'println'
help: use '!' to invoke the macro: println!("Hello, Rust!");`,
      fixedCode: `fn main() {
    println!("Hello, Rust!");
}`,
      whyItWorks:
        'Adding `!` tells `rustc` to run macro expansion on `println!`, which checks the format literal and emits fast buffered stdout writes.',
    },
    watchOut: {
      title: 'Format placeholders must match arguments exactly',
      body: 'Writing `println!("{} {}", 1);` is a hard compile error in Rust—unlike C `printf`, you can never accidentally read garbage memory from a mismatched format string.',
    },
    playground: {
      title: 'Display, Debug & Inline Format Captures',
      code: `fn main() {
    let topic = "Rust 2024";
    let chapters = 21;
    let scores = [95, 88, 100];

    println!("Studying {topic} across {chapters} chapters.");
    println!("Debug view of array: {scores:?}");
    println!("Pretty padded number: {:04}", 42);
}`,
      tryItPrompt:
        'Try changing `{scores:?}` to `{scores}` and hit Run to see how Rust explains the difference between `Display` and `Debug`.',
    },
    challenge: {
      title: 'Fix the Macro & Debug Formatting',
      goal: 'Make the program compile and print both the greeting and the tuple using Debug formatting.',
      brokenCode: `fn main() {
    let coords = (12, 34);
    println("Starting coordinates:");
    println!("Point = {}", coords);
}`,
      hint: 'Add `!` to the first `println`, and use `{:?}` (or `{coords:?}`) to print a tuple because tuples implement `Debug`, not `Display`.',
      solutionCode: `fn main() {
    let coords = (12, 34);
    println!("Starting coordinates:");
    println!("Point = {coords:?}");
}`,
    },
    quiz: [
      {
        id: 'ch01-1-q1',
        prompt: 'Why is `println!` a macro instead of an ordinary Rust function?',
        options: [
          'Because functions cannot write to standard output',
          'Because macros accept variable arguments and validate format strings at compile time',
          'Because macros skip type checking for speed',
          'Because functions require unsafe blocks for I/O',
        ],
        correctIndex: 1,
        explanation:
          'Rust functions have fixed arity and types. Macros expand at compile time, enabling variadic arguments and compile-time format validation.',
      },
      {
        id: 'ch01-1-q2',
        prompt: 'What happens if you pass a tuple `(1, 2)` to `println!("{}", (1, 2))`?',
        options: [
          'It prints "(1, 2)" automatically',
          'It prints the memory address of the tuple',
          'It fails to compile because tuples implement `Debug` (`{:?}`), not `Display` (`{}`)',
          'It panics at runtime',
        ],
        correctIndex: 2,
        explanation:
          'User-facing `Display` is intentionally not implemented for arbitrary compound types like tuples or arrays—use `{:?}` or `{:#?}` for `Debug` formatting.',
      },
      {
        id: 'ch01-1-q3',
        prompt: 'What does "ahead-of-time compiled" mean for a Rust binary?',
        options: [
          'Users need `rustc` installed to run your compiled executable',
          'You compile once into a standalone native binary that runs directly on the target OS without a Rust runtime',
          'Code is compiled line-by-line during execution',
          'Rust compiles exclusively to WebAssembly',
        ],
        correctIndex: 1,
        explanation:
          'Ahead-of-time compilation produces self-contained native binaries with no VM or runtime requirement.',
      },
      {
        id: 'ch01-1-q4',
        prompt: 'Which format specifier prints a value across multiple indented lines for easier reading?',
        options: ['{}', '{:?}', '{:#?}', '{:pretty}'],
        correctIndex: 2,
        explanation:
          'Adding `#` to `{:?}` (`{:#?}`) enables pretty-printed multi-line Debug formatting.',
      },
    ],
  },
  {
    slug: 'ch01-2-cargo-workflow',
    chapterNumber: 1,
    chapterTitle: 'Getting Started',
    sectionCode: '1.2',
    trackId: 'foundations',
    title: 'Cargo, Cargo.toml & Reproducible Builds',
    subtitle: 'Understanding Cargo.toml vs Cargo.lock, debug vs release, and cargo check.',
    readMinutes: 4,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch01-03-hello-cargo.html',
    bigIdea:
      'Cargo unifies package management, build profiles, formatting, linting, and testing into one tool. Use `cargo check` for near-instant feedback while coding, and `cargo build --release` when benchmarking or shipping.',
    underTheHood:
      'Cargo compiles in two default profiles: `dev` (zero optimizations, debug symbols, fast incremental rebuilds into `target/debug/`) and `release` (LLVM `-O3` optimizations, slower compile, dramatically faster execution into `target/release/`). `Cargo.toml` records human-friendly SemVer ranges (e.g. `serde = "1.0"`), while `Cargo.lock` pins exact resolved versions and checksums for reproducible builds.',
    sections: [
      {
        heading: 'Cargo.toml vs. Cargo.lock',
        body: 'Keeping your manifest and lockfile roles straight saves hours in team projects:',
        bullets: [
          '`Cargo.toml` — the manifest you edit (package name, `edition = "2024"`, dependency ranges).',
          '`Cargo.lock` — auto-generated exact version snapshot. Commit it for binaries/apps; libraries usually leave version resolution to downstream apps.',
          '`cargo update` — refreshes `Cargo.lock` to the latest SemVer-compatible minor/patch releases.',
        ],
      },
      {
        heading: 'The Everyday Cargo Loop',
        body: 'Experienced Rust developers rarely run `cargo build` repeatedly during editing. Instead, `cargo check` runs type-checking and borrow-checking without spending time on LLVM code generation.',
        code: `// Typical Cargo.toml manifest:
// [package]
// name = "hello_cargo"
// version = "0.1.0"
// edition = "2024"
//
// [dependencies]
// rand = "0.9"`,
      },
    ],
    comparison: {
      title: 'Benchmarking with Debug Builds vs. Release Builds',
      errorCode: 'Perf Trap',
      brokenCode: `// Running: cargo run
// Runs unoptimized debug code (opt-level = 0)
// Tight loops can be 10x-50x slower!
fn sum_squares(n: u64) -> u64 {
    (1..=n).map(|x| x * x).sum()
}`,
      compilerMessage: `Warning (conceptual): Debug profile disables inlining & vectorization,
and enables runtime integer overflow checks on every arithmetic op.`,
      fixedCode: `// Running: cargo run --release
// Compiles with opt-level = 3, inlining, and SIMD!
fn sum_squares(n: u64) -> u64 {
    (1..=n).map(|x| x * x).sum()
}`,
      whyItWorks:
        'Always benchmark and deploy with `--release`. During active development, stick to `cargo check` and `cargo test` for rapid compile times.',
    },
    watchOut: {
      title: 'Edition 2024 ≠ Rust version 2024',
      body: 'Rust releases a new compiler every 6 weeks, while Editions (2015, 2018, 2021, 2024) are opt-in idiom milestones set in `Cargo.toml`. Crates from different editions interoperate seamlessly inside the same project!',
    },
    playground: {
      title: 'Inspecting Compile-Time Cargo Environment Info',
      code: `fn main() {
    // cfg!(debug_assertions) is true in debug builds, false in --release
    let profile = if cfg!(debug_assertions) { "debug" } else { "release" };
    println!("Running in {profile} profile!");

    let total: u64 = (1..=100).sum();
    println!("Sum 1..=100 = {total}");
}`,
      tryItPrompt:
        'Check how `cfg!(debug_assertions)` lets your code inspect build configuration at compile time without runtime cost.',
    },
    challenge: {
      title: 'Fix the Compile-Time Profile Check',
      goal: 'Fix the syntax error in `cfg!` and make the assertion pass so `sum_range(1, 5)` returns `15`.',
      brokenCode: `fn sum_range(start: u64, end: u64) -> u64 {
    let mut acc = 0;
    for n in start..end {
        acc += n;
    }
    acc
}

fn main() {
    let mode = if cfg(debug_assertions) { "dev" } else { "release" };
    println!("Mode: {mode}");
    assert_eq!(sum_range(1, 5), 15);
}`,
      hint: '`cfg!` is a macro so it needs `!`, and `start..end` excludes `end`—use an inclusive range `start..=end`.',
      solutionCode: `fn sum_range(start: u64, end: u64) -> u64 {
    let mut acc = 0;
    for n in start..=end {
        acc += n;
    }
    acc
}

fn main() {
    let mode = if cfg!(debug_assertions) { "dev" } else { "release" };
    println!("Mode: {mode}");
    assert_eq!(sum_range(1, 5), 15);
}`,
    },
    quiz: [
      {
        id: 'ch01-2-q1',
        prompt: 'Why is `cargo check` significantly faster than `cargo build`?',
        options: [
          'It skips checking types and lifetimes',
          'It verifies syntax, types, and borrows without running final LLVM machine-code generation',
          'It only checks `src/main.rs` and ignores dependencies',
          'It runs in interpreted mode',
        ],
        correctIndex: 1,
        explanation:
          'Skipping backend codegen and linking lets `cargo check` report compiler errors much faster while you iterate.',
      },
      {
        id: 'ch01-2-q2',
        prompt: 'What is the purpose of `Cargo.lock`?',
        options: [
          'It locks source files from being edited during compilation',
          'It records the exact dependency versions resolved so every build is reproducible',
          'It stores compiled `.o` binary objects',
          'It replaces `Cargo.toml` in release builds',
        ],
        correctIndex: 1,
        explanation:
          'Cargo.lock pins exact dependency versions and hashes so teammates and CI always build with identical crates.',
      },
      {
        id: 'ch01-2-q3',
        prompt: 'Can a Rust 2024 crate depend on a crate written in Rust 2021 Edition?',
        options: [
          'No, all crates in a project must use the exact same edition',
          'Yes—editions are per-crate and fully interoperable in the same binary',
          'Only if you enable nightly Rust',
          'Only via C FFI',
        ],
        correctIndex: 1,
        explanation:
          'Rust editions guarantee seamless interoperability so the ecosystem never splits across breaking versions.',
      },
      {
        id: 'ch01-2-q4',
        prompt: 'Where does `cargo build --release` write the optimized executable?',
        options: ['src/release/', 'target/debug/', 'target/release/', 'dist/bin/'],
        correctIndex: 2,
        explanation:
          'Release artifacts always go into `target/release/`, separate from `target/debug/`.',
      },
    ],
  },
  {
    slug: 'ch02-1-guessing-game',
    chapterNumber: 2,
    chapterTitle: 'Programming a Guessing Game',
    sectionCode: '2.1',
    trackId: 'foundations',
    title: 'The Guessing Game: Mutability, Result & match',
    subtitle: 'Putting variables, references, fallible parsing, Ordering, and loops together.',
    readMinutes: 5,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch02-00-guessing-game-tutorial.html',
    bigIdea:
      'Chapter 2 teaches Rust’s four foundational reflexes in one small program: opt into mutation with `mut`, borrow mutably with `&mut`, handle errors explicitly via `Result`, and branch exhaustively with `match`.',
    underTheHood:
      'Notice how `guess.trim().parse()` doesn’t even need a type suffix when you write `let guess: u32 = ...`! Rust’s Hindley-Milner-inspired type inference flows backward from the variable annotation (`u32`) to pick `u32::from_str`, returning `Result<u32, ParseIntError>`. Meanwhile, `guess.cmp(&secret)` takes `&secret` by immutable reference so comparing doesn’t consume the number.',
    sections: [
      {
        heading: 'Shadowing a String Into a Number',
        body: 'In the book’s guessing game, user input starts as a heap `String` (including a trailing newline `\\n`), gets trimmed to `&str`, and is parsed into a `u32`. Shadowing lets you reuse the name `guess` across that transformation instead of inventing `guess_str` and `guess_int`.',
        code: `let raw = "  42\\n";
let guess: u32 = match raw.trim().parse() {
    Ok(num) => num,
    Err(_) => 0,
};`,
      },
      {
        heading: 'Exhaustive Comparisons with std::cmp::Ordering',
        body: 'Calling `.cmp(&secret)` returns an enum with exactly three variants: `Ordering::Less`, `Ordering::Greater`, and `Ordering::Equal`. Matching on it guarantees you never miss a branch.',
        bullets: [
          'Use `continue` in the `Err(_)` arm to skip bad input instead of crashing with `.expect()`.',
          'Use `break` inside `Ordering::Equal` to exit the `loop` cleanly.',
        ],
      },
    ],
    comparison: {
      title: 'Crashing on Bad User Input vs. Recovering Gracefully',
      errorCode: 'Runtime Panic',
      brokenCode: `// Crashes the entire game if the user types "hello"
let guess: u32 = raw.trim().parse().expect("Please type a number!");`,
      compilerMessage: `thread 'main' panicked at 'Please type a number!: ParseIntError { kind: InvalidDigit }'`,
      fixedCode: `let guess: u32 = match raw.trim().parse() {
    Ok(num) => num,
    Err(_) => continue, // gracefully ask again!
};`,
      whyItWorks:
        'Switching from `.expect()` to `match` turns an expected bad-input crash into a polite retry loop—a core Rust habit.',
    },
    watchOut: {
      title: 'Why `&mut guess` needs `mut` in TWO places',
      body: 'In `io::stdin().read_line(&mut guess)`, references are immutable by default just like variables. You must declare `let mut guess` AND pass `&mut guess` so callers can tell at a glance which functions may mutate their data.',
    },
    playground: {
      title: 'Complete Simulated Guessing Game Loop',
      code: `use std::cmp::Ordering;

fn main() {
    let secret: u32 = 57;
    let simulated_inputs = ["25\\n", "not_a_num\\n", "90\\n", "57\\n"];

    for (attempt, raw) in simulated_inputs.iter().enumerate() {
        let guess: u32 = match raw.trim().parse() {
            Ok(num) => num,
            Err(_) => {
                println!("Attempt {}: '{}' is not a valid number—skipping.", attempt + 1, raw.trim());
                continue;
            }
        };

        print!("Attempt {}: guessed {guess} -> ", attempt + 1);
        match guess.cmp(&secret) {
            Ordering::Less => println!("Too small!"),
            Ordering::Greater => println!("Too big!"),
            Ordering::Equal => {
                println!("You win!");
                break;
            }
        }
    }
}`,
      tryItPrompt:
        'Add a guess of `"100"` after `"57\\n"` and verify that `break` stops the loop before `"100"` is ever processed.',
    },
    challenge: {
      title: 'Fix the Guessing Game Compiler Errors',
      goal: 'Fix the missing `mut`, type mismatch, and missing `Ordering` arm so the game counts valid guesses and asserts `valid_guesses == 3`.',
      brokenCode: `use std::cmp::Ordering;

fn main() {
    let secret: u32 = 40;
    let valid_guesses = 0;

    for raw in ["10", "bad", "60", "40"] {
        let guess: u32 = match raw.parse() {
            Ok(n) => n,
            Err(_) => continue,
        };
        valid_guesses += 1;

        match guess.cmp(&secret) {
            Ordering::Less => println!("{guess}: low"),
            Ordering::Equal => break,
        }
    }
    assert_eq!(valid_guesses, 3);
    println!("Finished in {valid_guesses} valid guesses!");
}`,
      hint: 'Make `valid_guesses` mutable (`let mut valid_guesses = 0;`) and add the missing `Ordering::Greater` arm to `match`.',
      solutionCode: `use std::cmp::Ordering;

fn main() {
    let secret: u32 = 40;
    let mut valid_guesses = 0;

    for raw in ["10", "bad", "60", "40"] {
        let guess: u32 = match raw.parse() {
            Ok(n) => n,
            Err(_) => continue,
        };
        valid_guesses += 1;

        match guess.cmp(&secret) {
            Ordering::Less => println!("{guess}: low"),
            Ordering::Greater => println!("{guess}: high"),
            Ordering::Equal => break,
        }
    }
    assert_eq!(valid_guesses, 3);
    println!("Finished in {valid_guesses} valid guesses!");
}`,
    },
    quiz: [
      {
        id: 'ch02-1-q1',
        prompt: 'Why does `let guess: u32 = raw.trim().parse().unwrap();` work without calling `parse::<u32>()`?',
        options: [
          '`.parse()` always returns `u32`',
          'Rust infers the target type for `.parse()` from the `: u32` annotation on `guess`',
          'Strings automatically coerce to integers in Rust',
          '`.trim()` converts the string into an integer',
        ],
        correctIndex: 1,
        explanation:
          'Rust’s type inference uses the expected type on the left (`u32`) to resolve the generic return type of `.parse()`.',
      },
      {
        id: 'ch02-1-q2',
        prompt: 'Why is `.trim()` required before `.parse()` when reading user input via `stdin().read_line()`?',
        options: [
          'Because `read_line` converts text to uppercase',
          'Because `read_line` includes the trailing newline (`\\n` or `\\r\\n`), which causes numeric parsing to return `Err`',
          'Because `String` cannot be parsed directly without cloning',
          'Because `.trim()` removes negative signs',
        ],
        correctIndex: 1,
        explanation:
          'Pressing Enter appends `\\n` (or `\\r\\n` on Windows) to the buffer; `.trim()` strips surrounding whitespace so `"42\\n"` becomes `"42"`.',
      },
      {
        id: 'ch02-1-q3',
        prompt: 'What happens if you ignore the `Result` returned by `read_line` without handling it?',
        options: [
          'Nothing—Rust ignores unused return values silently',
          'The compiler emits an unused `Result` warning because `Result` is marked `#[must_use]`',
          'The program refuses to link',
          'It automatically calls `.unwrap()` for you',
        ],
        correctIndex: 1,
        explanation:
          '`Result` carries `#[must_use]`, reminding you whenever a potential I/O error goes unhandled.',
      },
      {
        id: 'ch02-1-q4',
        prompt: 'What does `continue` inside the `Err(_)` match arm of a loop do?',
        options: [
          'Exits the entire loop immediately',
          'Skips the rest of the current iteration and jumps straight to the next iteration',
          'Panics with a default error message',
          'Assigns `0` to `guess`',
        ],
        correctIndex: 1,
        explanation:
          '`continue` has the never type (`!`), which coerces cleanly into any match arm type and skips ahead to the next loop iteration.',
      },
    ],
  },
  {
    slug: 'ch03-1-variables-shadowing',
    chapterNumber: 3,
    chapterTitle: 'Common Programming Concepts',
    sectionCode: '3.1',
    trackId: 'foundations',
    title: 'Variables, Mutability, Constants & Shadowing',
    subtitle: 'Why immutability is the default and the subtle power of shadowing vs. mut.',
    readMinutes: 4,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch03-01-variables-and-mutability.html',
    bigIdea:
      'Immutability by default eliminates entire classes of accidental-state bugs. When you do need changes, choose `mut` for mutating the same type in place, or **shadowing** (`let x = ...`) to transform a value into a new immutable binding—even with a different type.',
    underTheHood:
      'A `const` has no fixed memory address—the compiler inlines its value directly wherever it is used, which is why `const` must have an explicit type annotation and a compile-time constant expression. By contrast, shadowing creates a distinct stack binding in the symbol table; LLVM frequently reuses the exact same register or stack slot once the old binding is dead, so shadowing has zero runtime penalty.',
    sections: [
      {
        heading: 'Three Ways to Bind a Name',
        body: 'Rust distinguishes carefully between immutable variables, mutable variables, and compile-time constants:',
        bullets: [
          '`let x = 5;` — immutable runtime binding (type can be inferred).',
          '`let mut x = 5;` — mutable binding, same type only (`x = "hi"` is illegal!).',
          '`const MAX_POINTS: u32 = 100_000;` — compile-time constant, always annotated, valid in any scope including global.',
        ],
      },
      {
        heading: 'Shadowing in Inner Scopes',
        body: 'When you shadow a variable inside `{ ... }`, the outer variable is untouched and reappears the moment the inner block closes.',
        code: `let spaces = "   ";      // &str
let spaces = spaces.len(); // usize! Allowed with shadowing, illegal with mut`,
      },
    ],
    comparison: {
      title: 'Trying to Change Type with `mut` vs. Shadowing',
      errorCode: 'E0308',
      brokenCode: `fn main() {
    let mut spaces = "   ";
    spaces = spaces.len(); // E0308: expected &str, found usize
}`,
      compilerMessage: `error[E0308]: mismatched types
expected '&str', found 'usize'`,
      fixedCode: `fn main() {
    let spaces = "   ";
    let spaces = spaces.len(); // Brand-new immutable binding!
    println!("Spaces: {spaces}");
}`,
      whyItWorks:
        'Re-binding with `let` creates a fresh variable of type `usize` while keeping the final value immutable after the transformation.',
    },
    watchOut: {
      title: 'Shadowing does NOT mutate the outer binding',
      body: 'If you write `let x = x + 1;` inside an `if` block or loop body, the outer `x` still holds its original value once that block ends! Use `x += 1;` on a `let mut x` when you actually want to update outer state.',
    },
    playground: {
      title: 'Constants, Scoped Shadowing & Mutability',
      code: `const SECONDS_PER_HOUR: u32 = 60 * 60;

fn main() {
    let x = 5;
    let x = x + 1; // shadows outer x -> 6

    {
        let x = x * 2; // inner shadow -> 12
        println!("Inside inner scope: x = {x}");
    }

    println!("Back in outer scope: x = {x}");
    println!("One hour = {SECONDS_PER_HOUR} seconds");
}`,
      tryItPrompt:
        'Try changing `let x = x * 2;` inside the block to `x = x * 2;` (and making `x` mutable) to see how mutation differs from scoped shadowing.',
    },
    challenge: {
      title: 'Fix the Constant & Shadowing Bug',
      goal: 'Fix the missing type on `const` and use shadowing so `input` transforms from `"  7  "` into the integer `7`, making the assertion pass.',
      brokenCode: `const BONUS = 3;

fn main() {
    let mut input = "  7  ";
    input = input.trim().parse::<i32>().unwrap();
    let total = input + BONUS;
    assert_eq!(total, 10);
    println!("Total = {total}");
}`,
      hint: '`const BONUS` needs an explicit type (`: i32`), and changing `input` from `&str` to `i32` requires shadowing (`let input = ...`) instead of mutating.',
      solutionCode: `const BONUS: i32 = 3;

fn main() {
    let input = "  7  ";
    let input = input.trim().parse::<i32>().unwrap();
    let total = input + BONUS;
    assert_eq!(total, 10);
    println!("Total = {total}");
}`,
    },
    quiz: [
      {
        id: 'ch03-1-q1',
        prompt: 'What does this code print?',
        code: `let x = 10;
{
    let x = x + 5;
}
println!("{x}");`,
        options: ['15', '10', '0', 'It fails to compile'],
        correctIndex: 1,
        explanation:
          'The inner `let x = x + 5;` shadows `x` only inside the `{ ... }` block. When the block ends, the outer `x` (10) is visible again.',
      },
      {
        id: 'ch03-1-q2',
        prompt: 'Which rule applies to `const` declarations in Rust?',
        options: [
          'They may use `mut` to become mutable globals',
          'Their type is automatically inferred by the compiler',
          'They always require an explicit type annotation and a compile-time constant expression',
          'They can only be declared inside `fn main()`',
        ],
        correctIndex: 2,
        explanation:
          'Constants must always specify their type (e.g. `const LIMIT: usize = 64;`) and cannot depend on runtime-only values.',
      },
      {
        id: 'ch03-1-q3',
        prompt: 'What can shadowing (`let x = ...`) do that `let mut x` cannot?',
        options: [
          'Mutate a variable across multiple threads without locks',
          'Reuse the same variable name with a completely different type while keeping the binding immutable',
          'Bypass the borrow checker',
          'Allocate stack values on the heap automatically',
        ],
        correctIndex: 1,
        explanation:
          'A `mut` variable can never change type, whereas shadowing creates a brand-new binding that can have any type.',
      },
      {
        id: 'ch03-1-q4',
        prompt: 'Why does Rust make variables immutable by default?',
        options: [
          'Because CPUs cannot modify stack memory easily',
          'It clarifies intent, prevents accidental state changes, and makes reasoning about concurrency and borrowing simpler',
          'Because mutable variables cannot be stored in structs',
          'To force developers to use global constants instead',
        ],
        correctIndex: 1,
        explanation:
          'Default immutability ensures that when a binding has no `mut`, readers and the compiler know its value will never unexpectedly change.',
      },
    ],
  },
  {
    slug: 'ch03-2-data-types',
    chapterNumber: 3,
    chapterTitle: 'Common Programming Concepts',
    sectionCode: '3.2',
    trackId: 'foundations',
    title: 'Scalar & Compound Types (Plus Overflow Safety)',
    subtitle: 'Integers, wrapping vs checked arithmetic, 4-byte Unicode chars, tuples, and arrays.',
    readMinutes: 5,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch03-02-data-types.html',
    bigIdea:
      'Rust’s built-in types map cleanly to CPU hardware: exact-width integers (`i32`, `u8`, `usize`), IEEE-754 floats (`f64`), 4-byte Unicode `char`, heterogeneous tuples, and stack-allocated fixed-size arrays with bounds checks.',
    underTheHood:
      'Unlike C/C++ where signed integer overflow is Undefined Behavior, Rust checks for integer overflow in debug builds (panicking loudly) and wraps with two’s complement in release builds. Whenever wrap or saturation is *intentional*, Rust gives you explicit methods: `.checked_add()`, `.wrapping_add()`, `.saturating_add()`, and `.overflowing_add()`—making intent crystal clear in both debug and release.',
    sections: [
      {
        heading: 'Scalars: Exact Widths & Unicode `char`',
        body: 'Default integer type is `i32`, default float is `f64`, and collection indices are always `usize` (pointer width: 64-bit on 64-bit CPUs). A Rust `char` is 4 bytes—holding any Unicode scalar value (`\'a\'`, `\'é\'`, `\'🦀\'`), not just 1-byte ASCII.',
        bullets: [
          'Integer literals support readable underscores and type suffixes: `1_000_000u64`, `0xff`, `0b1010`.',
          'No implicit numeric widening: you must explicitly convert `x as f64` or `i64::from(x)`.',
        ],
      },
      {
        heading: 'Compounds: Tuples vs. Fixed Arrays',
        body: 'Tuples group values of *different* types (`(i32, f64, bool)`); arrays hold elements of the *same* type with a fixed compile-time length (`[i32; 5]`) stored directly on the stack. Indexing an array out of bounds panics safely instead of reading arbitrary memory.',
        code: `let pair: (&str, u8) = ("rust", 24);
let (name, ver) = pair;        // destructuring
let zeros = [0; 4];            // [0, 0, 0, 0] on the stack`,
      },
    ],
    comparison: {
      title: 'Silent Overflow Risk vs. Explicit Checked/Saturating Math',
      errorCode: 'Overflow Panic',
      brokenCode: `let level: u8 = 250;
let boosted = level + 20; // Panics in debug! Wraps to 14 in --release!`,
      compilerMessage: `thread 'main' panicked: attempt to add with overflow`,
      fixedCode: `let level: u8 = 250;
let boosted = level.saturating_add(20); // Safely caps at 255 in ALL builds!`,
      whyItWorks:
        'Using `.saturating_add()` or `.checked_add()` guarantees identical, bug-free behavior in both debug and `--release` builds.',
    },
    watchOut: {
      title: 'Array indices MUST be `usize`',
      body: 'Writing `let idx: i32 = 1; arr[idx]` fails to compile! Rust requires `usize` for slice/array indexing so negative numbers can never sneak into memory offsets.',
    },
    playground: {
      title: 'Overflow-Safe Math, Unicode Chars, Tuples & Arrays',
      code: `fn main() {
    let max_u8: u8 = 250;
    println!("checked_add(20):    {:?}", max_u8.checked_add(20));
    println!("saturating_add(20): {}", max_u8.saturating_add(20));
    println!("wrapping_add(20):   {}", max_u8.wrapping_add(20));

    let crab: char = '🦀';
    println!("char '{crab}' takes {} bytes on the stack", std::mem::size_of_val(&crab));

    let stats = ("Ferris", 99.5, true);
    let (name, score, passed) = stats;
    let buckets = [10; 3];
    println!("{name}: {score} (passed={passed}), buckets={buckets:?}");
}`,
      tryItPrompt:
        'Try printing `std::mem::size_of::<[u64; 4]>()` to see how fixed arrays lay out elements contiguously on the stack.',
    },
    challenge: {
      title: 'Fix the Indexing & Overflow Bugs',
      goal: 'Fix the index type and use saturating arithmetic so `hp` never underflows below 0 and the assertions pass.',
      brokenCode: `fn main() {
    let scores = [80, 92, 100];
    let idx: i32 = 2;
    let best = scores[idx];

    let hp: u8 = 15;
    let after_hit = hp - 40;

    assert_eq!(best, 100);
    assert_eq!(after_hit, 0);
    println!("Best={best}, HP={after_hit}");
}`,
      hint: 'Change `idx` to `usize` (or remove `: i32` so Rust infers `usize`), and use `hp.saturating_sub(40)`.',
      solutionCode: `fn main() {
    let scores = [80, 92, 100];
    let idx: usize = 2;
    let best = scores[idx];

    let hp: u8 = 15;
    let after_hit = hp.saturating_sub(40);

    assert_eq!(best, 100);
    assert_eq!(after_hit, 0);
    println!("Best={best}, HP={after_hit}");
}`,
    },
    quiz: [
      {
        id: 'ch03-2-q1',
        prompt: 'What happens in Rust when a `u8` overflows (`255u8 + 1`)?',
        options: [
          'It silently promotes to `u16` automatically',
          'It panics in debug builds and wraps around (to `0`) in release builds',
          'It always triggers Undefined Behavior like C',
          'It caps at `255` automatically',
        ],
        correctIndex: 1,
        explanation:
          'Debug builds catch accidental overflow with a panic; release builds wrap in two’s complement. Use `.checked_*`, `.wrapping_*`, or `.saturating_*` to be explicit.',
      },
      {
        id: 'ch03-2-q2',
        prompt: 'How many bytes does a single Rust `char` occupy in memory?',
        options: ['1 byte (ASCII)', '2 bytes (UTF-16)', '4 bytes (any Unicode Scalar Value)', 'Variable 1–4 bytes'],
        correctIndex: 2,
        explanation:
          'Unlike UTF-8 `String` (variable 1–4 bytes per char), a standalone `char` is always a fixed 4-byte Unicode scalar value.',
      },
      {
        id: 'ch03-2-q3',
        prompt: 'What is the type and value of `let a = [3; 5];`?',
        options: [
          'An array of length 3 containing five 5s',
          'An array `[i32; 5]` containing `[3, 3, 3, 3, 3]`',
          'A heap-allocated `Vec<i32>`',
          'A tuple `(3, 5)`',
        ],
        correctIndex: 1,
        explanation:
          'The syntax `[value; length]` initializes a fixed-size stack array repeating `value` `length` times.',
      },
      {
        id: 'ch03-2-q4',
        prompt: 'What is the empty tuple `()` called in Rust, and when do functions implicitly return it?',
        options: [
          'Null; returned whenever a function fails',
          'The unit type; returned by expressions/functions that do not yield another value',
          'Void pointer; used only in unsafe code',
          'Empty slice; represents a zero-length array',
        ],
        correctIndex: 1,
        explanation:
          '`()` is the unit type (and its sole value). Statements and functions without a return arrow implicitly evaluate to `()`.',
      },
    ],
  },
  {
    slug: 'ch03-3-functions-control-flow',
    chapterNumber: 3,
    chapterTitle: 'Common Programming Concepts',
    sectionCode: '3.3',
    trackId: 'foundations',
    title: 'Functions, Expressions & Control Flow',
    subtitle: 'Statements vs. expressions, value-returning if/loop blocks, and labeled loops.',
    readMinutes: 5,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch03-03-how-functions-work.html',
    bigIdea:
      'Rust is an expression-oriented language: blocks `{}`, `if/else`, `match`, and even `loop` evaluate to values. Mastering the semicolon rule (no semicolon = return value) makes your Rust code concise and crystal clear.',
    underTheHood:
      'In Rust, every parameter in a function signature MUST declare an explicit type—this deliberate design keeps type inference local to each function body, giving you fast compile times and crystal-clear error messages without whole-program type guessing. Labeled loops (`\'outer: loop { break \'outer val; }`) let you exit nested loops cleanly without boolean flag variables.',
    sections: [
      {
        heading: 'Statements vs. Expressions',
        body: 'Statements perform an action and return nothing (`()`). Expressions evaluate to a value. Adding a semicolon to the end of an expression turns it into a statement!',
        code: `let y = {
    let x = 3;
    x + 1 // NO semicolon -> block evaluates to 4!
};`,
      },
      {
        heading: 'Clean Iteration & Loop Labels',
        body: 'Prefer `for item in collection` or `for n in (1..=5).rev()` over manual `while idx < len` indexing—`for` eliminates off-by-one bugs and lets LLVM omit bounds checks.',
        bullets: [
          '`if` conditions must be strictly `bool` (no truthy integers like `if count {}`).',
          'All branches of an `if / else` assigned to a variable must return the exact same type.',
          '`break value;` returns a value straight out of a `loop`.',
        ],
      },
    ],
    comparison: {
      title: 'Accidental Semicolon Turning a Return Value into `()`',
      errorCode: 'E0308',
      brokenCode: `fn double(n: i32) -> i32 {
    n * 2; // <-- semicolon discards the value!
}`,
      compilerMessage: `error[E0308]: mismatched types
expected 'i32', found '()'
help: remove this semicolon to return this value`,
      fixedCode: `fn double(n: i32) -> i32 {
    n * 2
}`,
      whyItWorks:
        'Without the trailing semicolon, `n * 2` is the tail expression of the function body and becomes its return value automatically.',
    },
    watchOut: {
      title: 'Early return still uses `return`',
      body: 'Use tail expressions for the natural end of a function, and explicit `return value;` only when exiting early (e.g., guard clauses at the top of a function).',
    },
    playground: {
      title: 'Expression Blocks, Labeled Loops & Reverse Ranges',
      code: `fn classify_temp(c: i32) -> &'static str {
    if c <= 0 {
        "freezing"
    } else if c < 20 {
        "cool"
    } else {
        "warm"
    }
}

fn main() {
    for n in (1..=3).rev() {
        println!("Countdown: {n}...");
    }

    // Labeled loop returning the first (row, col) whose product is 12
    let found = 'outer: loop {
        for r in 1..=5 {
            for c in 1..=5 {
                if r * c == 12 {
                    break 'outer (r, c);
                }
            }
        }
    };
    println!("First pair with product 12: {found:?}");
    println!("18°C feels {}", classify_temp(18));
}`,
      tryItPrompt:
        'Change the target product from `12` to `20` and watch `break \'outer (r, c)` exit all three nested loops in one shot.',
    },
    challenge: {
      title: 'Fix the Expression & Branch Type Mismatch',
      goal: 'Fix the semicolon in `next_step` and align the `if/else` return types so `result == 42`.',
      brokenCode: `fn next_step(x: i32) -> i32 {
    x + 10;
}

fn main() {
    let flag = true;
    let base = if flag { 32 } else { "zero" };
    let result = next_step(base);
    assert_eq!(result, 42);
    println!("Result = {result}");
}`,
      hint: 'Remove the semicolon after `x + 10` and make the `else` branch evaluate to an integer (`0`) instead of `"zero"`.',
      solutionCode: `fn next_step(x: i32) -> i32 {
    x + 10
}

fn main() {
    let flag = true;
    let base = if flag { 32 } else { 0 };
    let result = next_step(base);
    assert_eq!(result, 42);
    println!("Result = {result}");
}`,
    },
    quiz: [
      {
        id: 'ch03-3-q1',
        prompt: 'Why is `let x = (let y = 6);` invalid in Rust?',
        options: [
          'Parentheses cannot surround statements',
          '`let y = 6` is a statement that does not evaluate to a value you can assign',
          'Variables cannot be assigned on the same line',
          'Only `mut` variables can be chained',
        ],
        correctIndex: 1,
        explanation:
          'Unlike C/JS where `x = y = 6` works, Rust `let` bindings are statements, preventing accidental `if (x = 5)` bugs.',
      },
      {
        id: 'ch03-3-q2',
        prompt: 'What does a loop label like `\'outer:` allow you to do?',
        options: [
          'Run the loop on a separate CPU thread',
          'Target an enclosing outer loop directly with `break \'outer` or `continue \'outer`',
          'Cache loop results between function calls',
          'Skip bounds checks inside the loop',
        ],
        correctIndex: 1,
        explanation:
          'Loop labels start with a single quote and let inner loops break or continue a specific outer loop—even returning a value via `break \'outer val;`.',
      },
      {
        id: 'ch03-3-q3',
        prompt: 'Will `let n = 3; if n { println!("yes"); }` compile?',
        options: [
          'Yes, non-zero integers are truthy',
          'No—Rust requires an explicit `bool` condition like `if n != 0`',
          'Only in Rust 2024 Edition',
          'Yes, with a compiler warning',
        ],
        correctIndex: 1,
        explanation:
          'Rust never implicitly converts numbers or pointers to booleans; `if` conditions must strictly have type `bool`.',
      },
      {
        id: 'ch03-3-q4',
        prompt: 'Why must function parameters always have explicit type annotations in Rust?',
        options: [
          'Rust lacks type inference everywhere',
          'Explicit signatures act as clear contracts and keep type inference fast and local to each function body',
          'LLVM cannot compile inferred parameter types',
          'Only generic functions require parameter annotations',
        ],
        correctIndex: 1,
        explanation:
          'Explicit parameter and return types mean the compiler never needs to inspect every caller across the codebase to infer a function’s types.',
      },
    ],
  },
];
