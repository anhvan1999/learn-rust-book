import type { Lesson } from '../types';

export const systemsAsyncLessons: Lesson[] = [
  {
    slug: 'ch14-1-cargo-docs-workspaces',
    chapterNumber: 14,
    chapterTitle: 'More About Cargo and Crates.io',
    sectionCode: '14.1',
    trackId: 'systems-async',
    title: 'Release Profiles, Doc Tests (`///`) & Cargo Workspaces',
    subtitle: 'Tuning optimization levels, executable Markdown docs, and scaling multi-crate workspaces.',
    readMinutes: 4,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch14-00-more-about-cargo.html',
    bigIdea:
      'Cargo turns documentation into executable tests (`///`) and scales cleanly to multi-crate monorepos via Workspaces that share a single `Cargo.lock` and `target/` build cache.',
    underTheHood:
      'When you run `cargo test`, Cargo doesn’t just run `#[test]` functions—it extracts every Rust code fence inside `///` and `//!` comments, compiles each as a separate tiny program against your public API, and runs it! Meanwhile, `[workspace]` in a root `Cargo.toml` unifies dependency resolution across all member crates so Crate A and Crate B never accidentally compile two conflicting versions of the same dependency.',
    sections: [
      {
        heading: 'Executable Documentation (`///` and `//!`)',
        body: 'Document every public item with Markdown sections (`# Examples`, `# Panics`, `# Errors`, `# Safety`). Run `cargo doc --open` to generate searchable local HTML docs for your crate AND all its dependencies.',
      },
      {
        heading: 'Cargo Workspaces & Release Tuning',
        body: 'Tune `[profile.dev]` (e.g. `opt-level = 1` for snappier game/image dev loops) or `[profile.release]` (`lto = true`, `codegen-units = 1` for peak speed). In a workspace, run a single binary member with `cargo run -p my_cli` or test everything with `cargo test --workspace`.',
        bullets: [
          '`///` documents the item immediately following it.',
          '`//!` documents the enclosing crate or module (top of `src/lib.rs`).',
          'Publishing to crates.io is permanent—use `cargo yank` to discourage new projects from picking a broken release without breaking existing lockfiles.',
        ],
      },
    ],
    comparison: {
      title: 'Stale README Code vs. Self-Testing `///` Doc Comments',
      errorCode: 'Doc Drift',
      brokenCode: `// Plain comments silently rot when you rename add_one -> increment!
// Example: assert_eq!(add_one(5), 6);
pub fn increment(x: i32) -> i32 { x + 1 }`,
      compilerMessage: `Silent bug: README / // comments aren't checked by cargo test.`,
      fixedCode: `/// Increments a number by one.
///
/// # Examples
/// \`\`\`
/// assert_eq!(my_crate::increment(5), 6);
/// \`\`\`
pub fn increment(x: i32) -> i32 { x + 1 }`,
      whyItWorks:
        'Triple-slash `///` examples are compiled and executed by `cargo test`, guaranteeing your API documentation never goes stale.',
    },
    watchOut: {
      title: 'Workspace members still list their own dependencies',
      body: 'Even inside a Cargo workspace sharing one `Cargo.lock`, each crate must declare the crates it imports in its own `Cargo.toml` (or inherit from `[workspace.dependencies]` via `dep.workspace = true`).',
    },
    playground: {
      title: 'Clean Public API with Re-Exports & Doc Comments',
      code: `//! Mini color-mixing crate with a clean top-level API.

pub mod kinds {
    #[derive(Debug, PartialEq)]
    pub enum Primary { Red, Yellow, Blue }

    #[derive(Debug, PartialEq)]
    pub enum Secondary { Orange, Green, Purple }
}

pub mod utils {
    use super::kinds::{Primary, Secondary};

    /// Mixes two distinct primary colors into a secondary color.
    pub fn mix(a: Primary, b: Primary) -> Option<Secondary> {
        use Primary::*;
        match (a, b) {
            (Red, Yellow) | (Yellow, Red) => Some(Secondary::Orange),
            (Yellow, Blue) | (Blue, Yellow) => Some(Secondary::Green),
            (Red, Blue) | (Blue, Red) => Some(Secondary::Purple),
            _ => None,
        }
    }
}

// Re-export flat API for crate users
pub use kinds::{Primary, Secondary};
pub use utils::mix;

fn main() {
    let mixed = mix(Primary::Blue, Primary::Yellow);
    println!("Blue + Yellow = {mixed:?}");
    assert_eq!(mixed, Some(Secondary::Green));
}`,
      tryItPrompt:
        'Test mixing two identical colors like `mix(Primary::Red, Primary::Red)` and confirm it returns `None`.',
    },
    challenge: {
      title: 'Fix the Crate Re-Export & Visibility',
      goal: 'Re-export `clamp` cleanly from `math_lib` so `main()` can call `math_lib::clamp(120, 0, 100)` directly.',
      brokenCode: `mod math_lib {
    mod internal {
        fn clamp(val: i32, min: i32, max: i32) -> i32 {
            val.max(min).min(max)
        }
    }
}

fn main() {
    assert_eq!(math_lib::clamp(120, 0, 100), 100);
    assert_eq!(math_lib::clamp(-5, 0, 100), 0);
    println!("Clamped via public facade!");
}`,
      hint: 'Mark `pub fn clamp` inside `internal` and add `pub use internal::clamp;` inside `mod math_lib`.',
      solutionCode: `mod math_lib {
    mod internal {
        pub fn clamp(val: i32, min: i32, max: i32) -> i32 {
            val.max(min).min(max)
        }
    }
    pub use internal::clamp;
}

fn main() {
    assert_eq!(math_lib::clamp(120, 0, 100), 100);
    assert_eq!(math_lib::clamp(-5, 0, 100), 0);
    println!("Clamped via public facade!");
}`,
    },
    quiz: [
      {
        id: 'ch14-1-q1',
        prompt: 'What happens to Rust code examples inside `///` comments when you run `cargo test`?',
        options: [
          'They are only linted for formatting',
          'Cargo compiles and executes them as doc tests against your crate’s public API',
          'They are ignored unless `--doc-only` is passed',
          'They are compiled into the release binary',
        ],
        correctIndex: 1,
        explanation:
          'Cargo runs doc tests automatically as part of `cargo test` so your examples stay verified.',
      },
      {
        id: 'ch14-1-q2',
        prompt: 'What does `cargo yank --vers 1.0.1` do on crates.io?',
        options: [
          'Permanently deletes version 1.0.1, breaking everyone’s existing `Cargo.lock`',
          'Prevents NEW projects from depending on 1.0.1 while keeping existing lockfiles working',
          'Automatically upgrades everyone to 1.0.2',
          'Deletes the entire crate from crates.io',
        ],
        correctIndex: 1,
        explanation:
          'Yanking protects reproducible builds for existing users while steering new installs away from broken versions.',
      },
      {
        id: 'ch14-1-q3',
        prompt: 'What do member crates inside a Cargo Workspace share at the workspace root?',
        options: [
          'A single `src/main.rs` file',
          'A single `Cargo.lock` and a shared `target/` build directory',
          'All private module items automatically',
          'A single crate name on crates.io',
        ],
        correctIndex: 1,
        explanation:
          'Sharing `Cargo.lock` and `target/` keeps dependency versions aligned and avoids rebuilding shared crates multiple times.',
      },
      {
        id: 'ch14-1-q4',
        prompt: 'Where do you write inner module/crate documentation using `//!`?',
        options: [
          'Right above a `pub fn`',
          'At the top of the module or crate root file (`src/lib.rs`) to describe the enclosing item itself',
          'Inside `Cargo.toml`',
          'Only inside `tests/`',
        ],
        correctIndex: 1,
        explanation:
          '`//!` documents the item containing the comment (usually the crate or module).',
      },
    ],
  },
  {
    slug: 'ch15-1-box-deref-drop',
    chapterNumber: 15,
    chapterTitle: 'Smart Pointers',
    sectionCode: '15.1',
    trackId: 'systems-async',
    title: '`Box<T>`, Recursive Types, `Deref` Coercion & `Drop` Order',
    subtitle: 'Heap indirection, how `*` and deref coercion work under the hood, and deterministic RAII cleanup.',
    readMinutes: 5,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch15-01-box.html',
    bigIdea:
      '`Box<T>` is Rust’s simplest smart pointer: a single-owner, fixed-size pointer to heap data. Together, the `Deref` and `Drop` traits explain how ALL Rust smart pointers (`String`, `Vec`, `Box`, `Rc`, `MutexGuard`) behave like seamless references with automatic cleanup.',
    underTheHood:
      'Why does `Box<T>` solve recursive enums like `enum List { Cons(i32, Box<List>), Nil }`? Because `rustc` must compute a finite byte size for every type at compile time; replacing an inline `List` with `Box<List>` swaps infinite nesting for a single 8-byte pointer! When you write `*my_box`, `rustc` actually calls `*(my_box.deref())`—and when passing `&Box<String>` to a function taking `&str`, Rust chains `Deref` automatically (`&Box<String>` -> `&String` -> `&str`) at compile time with zero runtime cost!',
    diagram: 'smart-pointers-matrix',
    sections: [
      {
        heading: 'Deref Coercion Saves You From `*` Clutter',
        body: 'Because `Box<T>` implements `Deref<Target = T>` and `String` implements `Deref<Target = str>`, passing `&Box<String>` to `fn greet(s: &str)` just works! Rust automatically resolves the chain of `.deref()` calls at compile time.',
      },
      {
        heading: 'Deterministic `Drop` & `std::mem::drop()`',
        body: 'Variables are dropped in **reverse order of creation** (LIFO stack order). You are forbidden from calling `x.drop()` directly (that would cause a double-free when the scope ends!)—instead call `std::mem::drop(x)` (which simply moves `x` into an empty function!) whenever you need to release a lock or file early.',
        code: `struct Guard(&'static str);
impl Drop for Guard {
    fn drop(&mut self) { println!("Dropping {}", self.0); }
}`,
      },
    ],
    comparison: {
      title: 'Explicit `.drop()` Call (`E0040`) vs. `std::mem::drop`',
      errorCode: 'E0040',
      brokenCode: `let g = Guard("db-lock");
g.drop(); // ERROR: Rust would ALSO call drop at '}' -> double free!`,
      compilerMessage: `error[E0040]: explicit use of destructor method
help: consider using 'drop' function: drop(g)`,
      fixedCode: `let g = Guard("db-lock");
drop(g); // Moves g and frees it cleanly RIGHT HERE; '}' won't drop it again!`,
      whyItWorks:
        '`std::mem::drop` is literally `pub fn drop<T>(_x: T) {}`—moving `g` into it triggers `Drop` immediately and invalidates `g` in the caller!',
    },
    watchOut: {
      title: 'Don’t use `Box<T>` just to avoid moving small structs',
      body: 'Stack allocation is blazingly fast! Reach for `Box<T>` specifically for: (1) recursive types, (2) huge structs you want to transfer without copying stack bytes, or (3) trait objects (`Box<dyn Trait>`).',
    },
    playground: {
      title: 'Custom `MyBox<T>` with `Deref` Coercion & LIFO `Drop` Trace',
      code: `use std::ops::Deref;

struct MyBox<T>(T);
impl<T> MyBox<T> {
    fn new(x: T) -> Self { Self(x) }
}
impl<T> Deref for MyBox<T> {
    type Target = T;
    fn deref(&self) -> &Self::Target { &self.0 }
}

struct Resource(&'static str);
impl Drop for Resource {
    fn drop(&mut self) {
        println!("  [Drop] Releasing {}", self.0);
    }
}

fn hello(name: &str) {
    println!("Hello, {name}!");
}

fn main() {
    let boxed_name = MyBox::new(String::from("Smart Pointers"));
    // Deref coercion: &MyBox<String> -> &String -> &str automatically!
    hello(&boxed_name);

    let r1 = Resource("First");
    let r2 = Resource("Second");
    println!("Dropping r1 early...");
    drop(r1);
    println!("End of main (r2 drops next):");
    let _ = r2;
}`,
      tryItPrompt:
        'Remove `drop(r1);` and run again—notice how `r2` drops BEFORE `r1` (reverse LIFO order)!',
    },
    challenge: {
      title: 'Fix the Recursive Tree & Early Drop Call',
      goal: 'Use `Box<Tree>` so the recursive `Tree` enum has a known size, and replace `.drop()` with `drop(...)`.',
      brokenCode: `enum Tree {
    Leaf(i32),
    Branch(Tree, Tree),
}

impl Tree {
    fn sum(&self) -> i32 {
        match self {
            Tree::Leaf(v) => *v,
            Tree::Branch(l, r) => l.sum() + r.sum(),
        }
    }
}

fn main() {
    let t = Tree::Branch(Tree::Leaf(3), Tree::Leaf(7));
    assert_eq!(t.sum(), 10);
    t.drop();
    println!("Tree summed & dropped cleanly!");
}`,
      hint: 'Change `Branch(Box<Tree>, Box<Tree>)`, wrap the children in `Box::new(...)`, and call `drop(t);` instead of `t.drop();`.',
      solutionCode: `enum Tree {
    Leaf(i32),
    Branch(Box<Tree>, Box<Tree>),
}

impl Tree {
    fn sum(&self) -> i32 {
        match self {
            Tree::Leaf(v) => *v,
            Tree::Branch(l, r) => l.sum() + r.sum(),
        }
    }
}

fn main() {
    let t = Tree::Branch(Box::new(Tree::Leaf(3)), Box::new(Tree::Leaf(7)));
    assert_eq!(t.sum(), 10);
    drop(t);
    println!("Tree summed & dropped cleanly!");
}`,
    },
    quiz: [
      {
        id: 'ch15-1-q1',
        prompt: 'Why does `std::mem::drop(x)` work safely while `x.drop()` is forbidden by the compiler?',
        options: [
          '`std::mem::drop` is implemented in `unsafe` assembly',
          '`std::mem::drop` takes `x` by value (moving ownership), so `x` is dropped once immediately and the caller can no longer use or double-drop it',
          '`x.drop()` doesn’t free heap memory',
          'They do the same thing in Rust 2024',
        ],
        correctIndex: 1,
        explanation:
          'Moving `x` into `drop(x)` leverages Rust’s ownership system to drop early with zero risk of double-free.',
      },
      {
        id: 'ch15-1-q2',
        prompt: 'In what order are local variables `a` then `b` dropped when a scope closes?',
        options: [
          '`a` first, then `b`',
          '`b` first, then `a` (reverse LIFO order)',
          'Random order',
          'Alphabetical order',
        ],
        correctIndex: 1,
        explanation:
          'Variables drop in reverse declaration order so later variables that borrow earlier ones are always cleaned up first.',
      },
      {
        id: 'ch15-1-q3',
        prompt: 'What runtime performance cost does Deref coercion (`&Box<String>` -> `&str`) add?',
        options: [
          'Allocates a temporary `&str` on the heap',
          'Zero—`rustc` resolves the chain of `Deref::deref` calls statically at compile time',
          'Adds a dynamic vtable lookup per deref',
          'Copies the underlying bytes',
        ],
        correctIndex: 1,
        explanation:
          'Deref coercion is resolved completely at compile time.',
      },
      {
        id: 'ch15-1-q4',
        prompt: 'Why does `enum List { Cons(i32, Box<List>), Nil }` compile while `enum List { Cons(i32, List), Nil }` fails?',
        options: [
          '`Box<List>` has a fixed pointer size on the stack, giving `List` a finite compile-time size',
          '`Box` makes the enum implement `Copy`',
          'Enums cannot contain themselves even with `Box`',
          '`Box` skips borrow checking',
        ],
        correctIndex: 0,
        explanation:
          'Heap indirection breaks infinite inline sizing by replacing the nested `List` with a fixed-size pointer.',
      },
    ],
  },
  {
    slug: 'ch15-2-rc-refcell-weak',
    chapterNumber: 15,
    chapterTitle: 'Smart Pointers',
    sectionCode: '15.2',
    trackId: 'systems-async',
    title: '`Rc<T>`, `RefCell<T>`, Interior Mutability & `Weak<T>`',
    subtitle: 'Single-threaded shared ownership, runtime borrow checks, and preventing reference-cycle memory leaks.',
    readMinutes: 6,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch15-05-interior-mutability.html',
    bigIdea:
      'When a graph or UI tree genuinely needs multiple owners on one thread, combine `Rc<T>` (shared reference counting) with `RefCell<T>` (runtime-checked mutation through immutable references). Break parent-child cycles with `Weak<T>` so memory never leaks!',
    underTheHood:
      'Normally Rust enforces Aliasing XOR Mutability at compile time. `RefCell<T>` moves that exact same check to **runtime** using a small borrow counter inside the cell (`borrow()` increments readers; `borrow_mut()` requires 0 active readers/writers, panicking immediately if violated!). Combining `Rc<RefCell<T>>` gives you multiple owners who can mutate shared state—just remember that two `Rc`s pointing at each other (`A -> B` and `B -> A`) keep strong counts ≥ 1 forever, leaking memory! Converting back-pointers (like `child.parent`) to `Weak<T>` (via `Rc::downgrade`) breaks the cycle cleanly.',
    sections: [
      {
        heading: '`Rc::clone(&x)` vs. `x.clone()`',
        body: 'Both increment the strong reference count in O(1) without deep-copying data, but writing `Rc::clone(&shared)` signals clearly to readers: "this is a cheap pointer bump, not an expensive deep copy!"',
      },
      {
        heading: 'Preventing Reference Cycles with `Weak<T>`',
        body: 'A `Weak<T>` pointer does NOT keep the value alive (doesn’t increment `strong_count`). To read through it, call `.upgrade()` which safely returns `Option<Rc<T>>` (`None` if the target was already dropped!).',
        code: `let strong = Rc::new(42);
let weak = Rc::downgrade(&strong);
assert_eq!(weak.upgrade().map(|v| *v), Some(42));
drop(strong);
assert!(weak.upgrade().is_none()); // safely gone—no dangling pointer!`,
      },
    ],
    comparison: {
      title: 'Overlapping `.borrow_mut()` Guards on `RefCell<T>` (Runtime Panic)',
      errorCode: 'RefCell Panic',
      brokenCode: `let cell = RefCell::new(vec![1]);
let mut b1 = cell.borrow_mut();
let mut b2 = cell.borrow_mut(); // PANIC: already mutably borrowed!
b1.push(2); b2.push(3);`,
      compilerMessage: `thread 'main' panicked: already borrowed: BorrowMutError`,
      fixedCode: `let cell = RefCell::new(vec![1]);
cell.borrow_mut().push(2); // temporary RefMut drops at ';'!
cell.borrow_mut().push(3); // safe!`,
      whyItWorks:
        'Keeping `RefMut` guards short-lived (dropping them before taking the next borrow) satisfies `RefCell`’s runtime borrow rules cleanly.',
    },
    watchOut: {
      title: '`Rc<T>` and `RefCell<T>` are STRICTLY single-threaded!',
      body: 'If you try to send an `Rc<RefCell<T>>` to another thread, the compiler rejects it because their counters aren’t atomic. For multi-threaded shared mutation, switch to `Arc<Mutex<T>>` (Chapter 16)!',
    },
    playground: {
      title: 'Shared Mutable Log with `Rc<RefCell<T>>` & Safe `Weak<T>`',
      code: `use std::cell::RefCell;
use std::rc::Rc;

fn main() {
    // 1. Multiple single-threaded owners mutating a shared log
    let log = Rc::new(RefCell::new(Vec::<String>::new()));
    let worker_a = Rc::clone(&log);
    let worker_b = Rc::clone(&log);

    worker_a.borrow_mut().push(String::from("A: started"));
    worker_b.borrow_mut().push(String::from("B: finished"));
    println!("Shared log (strong={}): {:?}", Rc::strong_count(&log), log.borrow());

    // 2. Weak<T> observes without keeping memory alive
    let weak_log = Rc::downgrade(&log);
    drop(worker_a);
    drop(worker_b);
    println!("Before dropping last Rc, upgrade is_some = {}", weak_log.upgrade().is_some());
    drop(log);
    println!("After dropping last Rc,  upgrade is_some = {}", weak_log.upgrade().is_some());
}`,
      tryItPrompt:
        'Try holding `let _guard = log.borrow();` across `worker_a.borrow_mut().push(...)` and hit Run to see `RefCell` catch the aliasing violation at runtime!',
    },
    challenge: {
      title: 'Fix the `RefCell` Runtime Borrow Panic',
      goal: 'Fix the overlapping `borrow()` / `borrow_mut()` in `main` so both increments succeed and `assert_eq!` passes.',
      brokenCode: `use std::cell::RefCell;
use std::rc::Rc;

fn main() {
    let counter = Rc::new(RefCell::new(0));
    let reader = counter.borrow();
    println!("Initial = {reader}");

    let c2 = Rc::clone(&counter);
    *c2.borrow_mut() += 10;
    *counter.borrow_mut() += 5;

    assert_eq!(*counter.borrow(), 15);
    println!("Final = {}", counter.borrow());
}`,
      hint: 'Drop `reader` before calling `borrow_mut()` (either via `drop(reader);` or wrapping the initial print in `{ ... }` / printing `*counter.borrow()` directly).',
      solutionCode: `use std::cell::RefCell;
use std::rc::Rc;

fn main() {
    let counter = Rc::new(RefCell::new(0));
    println!("Initial = {}", counter.borrow());

    let c2 = Rc::clone(&counter);
    *c2.borrow_mut() += 10;
    *counter.borrow_mut() += 5;

    assert_eq!(*counter.borrow(), 15);
    println!("Final = {}", counter.borrow());
}`,
    },
    quiz: [
      {
        id: 'ch15-2-q1',
        prompt: 'What is the Interior Mutability pattern enabled by `RefCell<T>`?',
        options: [
          'Disabling memory safety completely',
          'Mutating inner data even when you only have an immutable reference to the outer container, checked safely at runtime',
          'Sharing mutable state across OS threads without locks',
          'Making structs immutable forever',
        ],
        correctIndex: 1,
        explanation:
          '`RefCell<T>` exposes `.borrow_mut(&self)` through an immutable `&self`, enforcing exclusive access dynamically at runtime.',
      },
      {
        id: 'ch15-2-q2',
        prompt: 'Why can two `Rc<RefCell<Node>>` nodes pointing to each other cause a memory leak in safe Rust?',
        options: [
          '`Rc` never frees memory',
          'Each node keeps the other’s `strong_count` >= 1 even after outer variables drop, so `Drop` never runs',
          '`RefCell` disables `Drop`',
          'Rust cannot free cyclic structs even with `Weak`',
        ],
        correctIndex: 1,
        explanation:
          'Reference cycles prevent `strong_count` from reaching zero; memory leaks are memory-safe (no UB), and `Weak<T>` breaks cycles cleanly.',
      },
      {
        id: 'ch15-2-q3',
        prompt: 'What does `weak_ptr.upgrade()` return?',
        options: [
          '`Rc<T>` directly (panicking if dropped)',
          '`Option<Rc<T>>` (`Some(rc)` if the value is still alive, `None` if already dropped)',
          '`Result<T, ()>`',
          'A raw pointer `*const T`',
        ],
        correctIndex: 1,
        explanation:
          'Because a `Weak<T>` doesn’t own the value, `.upgrade()` safely checks whether `strong_count > 0` before granting an `Rc<T>`.',
      },
      {
        id: 'ch15-2-q4',
        prompt: 'When should you choose `Rc<T>` vs. `Arc<T>`?',
        options: [
          'Always use `Rc<T>`—it works across threads',
          'Use `Rc<T>` for single-threaded shared ownership (faster, non-atomic) and `Arc<T>` across multiple threads',
          'Use `Arc<T>` only for arrays',
          'Use `Rc<T>` for mutable data without `RefCell`',
        ],
        correctIndex: 1,
        explanation:
          '`Rc` avoids atomic CPU synchronization overhead on single threads; `Arc` uses atomic operations to be thread-safe (`Send + Sync`).',
      },
    ],
  },
  {
    slug: 'ch16-1-threads-channels',
    chapterNumber: 16,
    chapterTitle: 'Fearless Concurrency',
    sectionCode: '16.1',
    trackId: 'systems-async',
    title: 'OS Threads, `move` Closures & `mpsc` Message Channels',
    subtitle: 'Spawning 1:1 OS threads, `JoinHandle::join`, and transferring ownership across threads cleanly.',
    readMinutes: 5,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch16-01-threads.html',
    bigIdea:
      'Rust’s ownership rules extend straight into multithreading: `thread::spawn` requires `move` closures so threads never borrow dying stack frames, and `mpsc::channel()` transfers ownership of messages so senders can never race with receivers.',
    underTheHood:
      'Rust’s standard library uses a **1:1 thread model** (each `thread::spawn` maps directly to one real OS thread, zero heavy runtime overhead). When `tx.send(val)` succeeds, ownership of `val` moves through the channel to the receiving thread—meaning if you try to `println!("{val}")` in the sender afterward, `rustc` rejects it at compile time! Closing all `Sender` clones cleanly terminates `for msg in rx` loops automatically.',
    diagram: 'channel-vs-mutex',
    sections: [
      {
        heading: 'Spawning & Joining Threads',
        body: 'When `main()` returns, ALL remaining spawned threads are killed immediately—even if unfinished! Always store the `JoinHandle` and call `handle.join().unwrap()` to wait for threads to finish cleanly.',
      },
      {
        heading: 'Multiple Producers, Single Consumer (`mpsc`)',
        body: 'Clone `tx` (`let tx2 = tx.clone();`) so multiple worker threads can funnel results back into a single receiver `rx`. Remember to drop the original unused `tx` if you only send from clones, otherwise `for msg in rx` waits forever!',
        code: `let (tx, rx) = std::sync::mpsc::channel();
let tx2 = tx.clone();
std::thread::spawn(move || tx.send("from A").unwrap());
std::thread::spawn(move || tx2.send("from B").unwrap());`,
      },
    ],
    comparison: {
      title: 'Borrowing a Local Variable Inside `thread::spawn` (`E0373`)',
      errorCode: 'E0373',
      brokenCode: `let nums = vec![1, 2, 3];
let handle = std::thread::spawn(|| { // ERROR: borrows nums!
    println!("{nums:?}");
});`,
      compilerMessage: `error[E0373]: closure may outlive the current function, but it borrows 'nums'
help: to force the closure to take ownership of 'nums', use the 'move' keyword`,
      fixedCode: `let nums = vec![1, 2, 3];
let handle = std::thread::spawn(move || { // moves nums into thread!
    println!("{nums:?}");
});
handle.join().unwrap();`,
      whyItWorks:
        '`thread::spawn` requires `\'static` because the OS scheduler can outlive the spawning function; `move` transfers ownership safely into the new thread.',
    },
    watchOut: {
      title: 'Don’t forget to drop unused `Sender` clones!',
      body: 'If you clone `tx` for 2 worker threads but leave the original `tx` alive in `main()`, iterating `for msg in rx` will block forever waiting for `main`’s `tx` to close! Call `drop(tx);` after cloning.',
    },
    playground: {
      title: 'Multi-Producer Channel Fan-In Across OS Threads',
      code: `use std::sync::mpsc;
use std::thread;

fn main() {
    let (tx, rx) = mpsc::channel();

    for worker_id in 1..=3 {
        let tx_clone = tx.clone();
        thread::spawn(move || {
            let result = worker_id * worker_id;
            tx_clone.send((worker_id, result)).unwrap();
        });
    }

    // Crucial: drop the original unused Sender so rx stops when all 3 workers finish!
    drop(tx);

    let mut results: Vec<(i32, i32)> = rx.into_iter().collect();
    results.sort_by_key(|&(id, _)| id);
    println!("Collected squared results from 3 threads: {results:?}");
}`,
      tryItPrompt:
        'Try adding a 4th worker (`1..=4`) and compute the total sum of all squared results received on `rx`.',
    },
    challenge: {
      title: 'Fix the Thread Ownership & Channel Hang',
      goal: 'Add `move` to the thread closure, drop the extra sender so `rx` terminates, and verify the summed channel values equal `60`.',
      brokenCode: `use std::sync::mpsc;
use std::thread;

fn main() {
    let (tx, rx) = mpsc::channel();
    let chunks = vec![vec![10, 20], vec![30]];

    for chunk in chunks {
        let sender = tx.clone();
        thread::spawn(|| {
            let subtotal: i32 = chunk.iter().sum();
            sender.send(subtotal).unwrap();
        });
    }

    let total: i32 = rx.into_iter().sum();
    assert_eq!(total, 60);
    println!("Parallel sum = {total}");
}`,
      hint: 'Add `move` before `||` in `thread::spawn(move || ...)`, and add `drop(tx);` right before `let total: i32 = rx.into_iter().sum();` so the channel closes!',
      solutionCode: `use std::sync::mpsc;
use std::thread;

fn main() {
    let (tx, rx) = mpsc::channel();
    let chunks = vec![vec![10, 20], vec![30]];

    for chunk in chunks {
        let sender = tx.clone();
        thread::spawn(move || {
            let subtotal: i32 = chunk.iter().sum();
            sender.send(subtotal).unwrap();
        });
    }

    drop(tx);
    let total: i32 = rx.into_iter().sum();
    assert_eq!(total, 60);
    println!("Parallel sum = {total}");
}`,
    },
    quiz: [
      {
        id: 'ch16-1-q1',
        prompt: 'Why does `thread::spawn` require a `\'static` closure (usually with `move`)?',
        options: [
          'Because OS threads can only access global variables',
          'Because Rust cannot guarantee the spawning stack frame stays alive until the spawned OS thread finishes',
          'Because closures without `move` cannot run in parallel',
          'To prevent heap allocations inside threads',
        ],
        correctIndex: 1,
        explanation:
          'Without `\'static` (or `thread::scope`), a spawned thread could outlive local stack variables and read dangling memory.',
      },
      {
        id: 'ch16-1-q2',
        prompt: 'What happens if you try to read `msg` in the sending thread right after `tx.send(msg).unwrap();` (where `msg` is a `String`)?',
        options: [
          'It prints a clone of `msg`',
          'It fails to compile (`E0382`) because `send()` moved ownership of `msg` to the receiving thread',
          'It causes a data race at runtime',
          'It prints an empty string',
        ],
        correctIndex: 1,
        explanation:
          'Moving ownership on `send()` makes it impossible for the sender to keep mutating data after handing it to another thread.',
      },
      {
        id: 'ch16-1-q3',
        prompt: 'When does iterating `for msg in rx` terminate cleanly?',
        options: [
          'After receiving 1 message',
          'When ALL `Sender` handles (`tx` and all its clones) have been dropped',
          'After 1 second automatically',
          'Only when you call `rx.close()`',
        ],
        correctIndex: 1,
        explanation:
          'As long as any `Sender` remains alive, more messages could arrive—so dropping all senders closes the channel cleanly.',
      },
      {
        id: 'ch16-1-q4',
        prompt: 'What is the difference between `rx.recv()` and `rx.try_recv()`?',
        options: [
          '`recv()` blocks the thread until a message arrives (or channel closes); `try_recv()` returns immediately with `Ok` or `Err`',
          '`try_recv()` blocks forever',
          '`recv()` drops the message without returning it',
          'They are identical',
        ],
        correctIndex: 0,
        explanation:
          'Use `recv()` when waiting for work, and `try_recv()` inside loops that have other work to do if no message is ready yet.',
      },
    ],
  },
  {
    slug: 'ch16-2-mutex-arc-send-sync',
    chapterNumber: 16,
    chapterTitle: 'Fearless Concurrency',
    sectionCode: '16.2',
    trackId: 'systems-async',
    title: 'Shared State (`Arc<Mutex<T>>`), Deadlocks & `Send`/`Sync`',
    subtitle: 'How `Mutex<T>` protects data (not code!), atomic ref-counting, and Rust’s concurrency marker traits.',
    readMinutes: 5,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch16-03-shared-state.html',
    bigIdea:
      'In C/Java, a mutex sits *next* to data—so you can forget to lock it! In Rust, `Mutex<T>` **wraps** the data `T` inside itself: the type system makes it physically impossible to read or mutate `T` without first acquiring the lock.',
    underTheHood:
      'Notice the symmetry between single-threaded and multi-threaded smart pointers: `Rc<RefCell<T>>` (single-thread) maps 1-to-1 to `Arc<Mutex<T>>` (multi-thread)! Why does `rustc` know which types are safe across threads? Two marker traits built into the language: **`Send`** (ownership can move to another thread—implemented by almost everything except `Rc` and raw pointers) and **`Sync`** (`&T` can be safely shared by multiple threads—`T` is `Sync` iff `&T` is `Send`; `RefCell` is NOT `Sync`, while `Mutex<T>` IS `Sync`!).',
    sections: [
      {
        heading: 'How `Mutex<T>` Prevents Unlocked Access',
        body: 'Calling `m.lock()` blocks until it obtains exclusive access and returns `LockResult<MutexGuard<T>>`. `MutexGuard` implements `DerefMut` (so you mutate `*guard += 1`) AND `Drop` (so the lock ALWAYS unlocks when `guard` leaves scope—even on early return or panic!).',
      },
      {
        heading: 'Rust Prevents Data Races—Not Deadlocks!',
        body: 'Just as `Rc` can form reference cycles, two threads locking Mutex A then B while another locks B then A can still **deadlock**. Keep lock critical sections tiny, never hold two locks in inconsistent order, and drop guards early before doing I/O!',
        bullets: [
          '`Send`: safe to transfer ownership between threads.',
          '`Sync`: safe to share immutable references (`&T`) between threads.',
          'Any struct made solely of `Send` + `Sync` fields automatically becomes `Send` + `Sync`—no manual boilerplate!',
        ],
      },
    ],
    comparison: {
      title: 'Trying to Share `Rc<Mutex<T>>` Across Threads (`E0277`)',
      errorCode: 'E0277',
      brokenCode: `use std::rc::Rc;
use std::sync::Mutex;
let counter = Rc::new(Mutex::new(0));
let c = Rc::clone(&counter);
std::thread::spawn(move || { *c.lock().unwrap() += 1; }); // ERROR!`,
      compilerMessage: `error[E0277]: 'Rc<Mutex<i32>>' cannot be sent between threads safely
help: the trait 'Send' is not implemented for 'Rc<Mutex<i32>>'`,
      fixedCode: `use std::sync::{Arc, Mutex};
let counter = Arc::new(Mutex::new(0));
let c = Arc::clone(&counter);
let h = std::thread::spawn(move || { *c.lock().unwrap() += 1; });
h.join().unwrap();`,
      whyItWorks:
        'Swapping `Rc` for `Arc` (Atomic Reference Counted) satisfies `Send`, making multi-threaded shared ownership 100% data-race free.',
    },
    watchOut: {
      title: 'What is a "poisoned" Mutex?',
      body: 'If a thread panics while holding a `MutexGuard`, Rust marks the `Mutex` as poisoned so subsequent `.lock()` calls return `Err` instead of silently letting other threads read half-updated state.',
    },
    playground: {
      title: 'Parallel Counter with `Arc<Mutex<T>>` & Scoped Lock Guards',
      code: `use std::sync::{Arc, Mutex};
use std::thread;

fn main() {
    let totals = Arc::new(Mutex::new(Vec::new()));
    let mut handles = Vec::new();

    for id in 1..=5 {
        let shared = Arc::clone(&totals);
        handles.push(thread::spawn(move || {
            let computed = id * 10; // do work BEFORE locking!
            {
                let mut guard = shared.lock().unwrap();
                guard.push(computed);
            } // MutexGuard drops and unlocks right here!
        }));
    }

    for h in handles {
        h.join().unwrap();
    }

    let mut data = totals.lock().unwrap();
    data.sort();
    println!("Thread results: {data:?}, sum = {}", data.iter().sum::<i32>());
}`,
      tryItPrompt:
        'Notice we compute `id * 10` *before* acquiring `shared.lock()`—minimizing lock contention! Try adding 5 more threads (`1..=10`).',
    },
    challenge: {
      title: 'Replace `Rc` with `Arc` & Fix the Thread Join',
      goal: 'Swap `Rc` for `Arc` so 4 threads safely increment the shared `Mutex<i32>` by 25 each, asserting final sum `100`.',
      brokenCode: `use std::rc::Rc;
use std::sync::Mutex;
use std::thread;

fn main() {
    let total = Rc::new(Mutex::new(0));
    let mut handles = vec![];

    for _ in 0..4 {
        let t = Rc::clone(&total);
        handles.push(thread::spawn(move || {
            let mut num = t.lock().unwrap();
            *num += 25;
        }));
    }

    for h in handles {
        h.join().unwrap();
    }
    assert_eq!(*total.lock().unwrap(), 100);
    println!("Final total = {}", *total.lock().unwrap());
}`,
      hint: 'Import `Arc` from `std::sync::{Arc, Mutex}` and replace `Rc::new` / `Rc::clone` with `Arc::new` / `Arc::clone`.',
      solutionCode: `use std::sync::{Arc, Mutex};
use std::thread;

fn main() {
    let total = Arc::new(Mutex::new(0));
    let mut handles = vec![];

    for _ in 0..4 {
        let t = Arc::clone(&total);
        handles.push(thread::spawn(move || {
            let mut num = t.lock().unwrap();
            *num += 25;
        }));
    }

    for h in handles {
        h.join().unwrap();
    }
    assert_eq!(*total.lock().unwrap(), 100);
    println!("Final total = {}", *total.lock().unwrap());
}`,
    },
    quiz: [
      {
        id: 'ch16-2-q1',
        prompt: 'Why is Rust’s `Mutex<T>` safer than traditional mutexes in C or Java?',
        options: [
          'Rust mutexes can never deadlock',
          'Rust’s `Mutex<T>` owns and wraps the data `T`, so you cannot access `T` without locking and the lock unlocks automatically via `Drop`',
          'Rust mutexes don’t block threads',
          'Rust automatically locks every struct field',
        ],
        correctIndex: 1,
        explanation:
          'Wrapping `T` inside `Mutex<T>` plus RAII `MutexGuard` prevents both forgetting to lock and forgetting to unlock.',
      },
      {
        id: 'ch16-2-q2',
        prompt: 'What is the exact relationship between the `Sync` and `Send` marker traits?',
        options: [
          'They are unrelated traits',
          'A type `T` is `Sync` if and only if `&T` is `Send` (immutable references can safely cross threads)',
          '`Sync` means a type is single-threaded only',
          '`Send` requires implementing `Copy`',
        ],
        correctIndex: 1,
        explanation:
          'If `&T` can safely be sent to another thread, multiple threads can safely hold `&T` concurrently—which is the exact definition of `Sync`!',
      },
      {
        id: 'ch16-2-q3',
        prompt: 'Why does `Mutex<i32>` let you mutate the inner `i32` even when wrapped inside an immutable `Arc<Mutex<i32>>`?',
        options: [
          '`Arc` disables immutability',
          '`Mutex<T>` provides thread-safe interior mutability (the multi-threaded counterpart of `RefCell<T>`)',
          '`i32` is `Copy`',
          'Only inside `thread::spawn`',
        ],
        correctIndex: 1,
        explanation:
          'Just like `RefCell` checks exclusive access dynamically on one thread, `Mutex` enforces exclusive access dynamically across threads via OS locking.',
      },
      {
        id: 'ch16-2-q4',
        prompt: 'Can safe Rust programs still experience a deadlock when using multiple `Mutex` locks?',
        options: [
          'No—the borrow checker prevents all deadlocks',
          'Yes—deadlocks are memory-safe (no data corruption), so always acquire multiple locks in a consistent order and keep lock scopes tiny',
          'Only if you use `Rc`',
          'Only in debug builds',
        ],
        correctIndex: 1,
        explanation:
          'Rust prevents data races at compile time, while deadlock avoidance remains a sound locking-order discipline.',
      },
    ],
  },
  {
    slug: 'ch17-1-async-futures-await',
    chapterNumber: 17,
    chapterTitle: 'Fundamentals of Asynchronous Programming',
    sectionCode: '17.1',
    trackId: 'systems-async',
    title: 'Futures, `.await` & Lazy Async State Machines',
    subtitle: 'Rust 2024 Chapter 17: why Rust futures are lazy, how `async fn` desugars, and `Future::poll`.',
    readMinutes: 6,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch17-01-futures-and-syntax.html',
    bigIdea:
      'Writing `async fn foo() -> T` compiles into a zero-allocation state machine implementing `Future<Output = T>`. Unlike JS Promises, Rust futures are **lazy**: zero code executes until an executor polls them via `.await` or `block_on`.',
    underTheHood:
      'Every `.await` point inside an `async fn` becomes a state boundary in a compiler-generated `enum`! When an executor calls `fut.poll(&mut cx)`: (1) if I/O isn’t ready yet, the future stores its local variables inside the state machine, registers a `Waker`, and returns `Poll::Pending`; (2) when the OS signals the socket/timer is ready, the `Waker` tells the executor to poll that future again; (3) once finished, it returns `Poll::Ready(output)`. And because Rust doesn’t bake one async runtime into `std`, you can choose the best runtime for your domain (Tokio for servers, Embassy for microcontrollers)!',
    diagram: 'async-poll-loop',
    sections: [
      {
        heading: 'How `async fn` Desugars',
        body: 'These two signatures mean the exact same thing to `rustc`:',
        code: `async fn fetch_score() -> u32 { 42 }

// Desugars to:
fn fetch_score_desugared() -> impl std::future::Future<Output = u32> {
    async { 42 }
}`,
      },
      {
        heading: 'Why Lazy Futures Are a Superpower',
        body: 'Because creating a future allocates nothing and starts nothing, cancelling an in-flight async operation in Rust is as simple as **dropping the future**! And composing futures (`join`, `race`, timeouts) incurs zero hidden thread overhead.',
        bullets: [
          '`.await` can only be used inside an `async fn` or `async { ... }` block.',
          'Rust puts `.await` postfix (`fetch().await?.parse()`) so chaining with `?` reads left-to-right naturally!',
        ],
      },
    ],
    comparison: {
      title: 'Forgetting `.await` on an `async fn` (Compiler Warning)',
      errorCode: 'unused_must_use',
      brokenCode: `async fn send_alert() { println!("Alert sent!"); }

async fn run() {
    send_alert(); // WARNING: creates a lazy Future and immediately drops it—NEVER RUNS!
}`,
      compilerMessage: `warning: unused implementer of 'Future' that must be used
note: futures do nothing unless you '.await' or poll them`,
      fixedCode: `async fn send_alert() { println!("Alert sent!"); }

async fn run() {
    send_alert().await; // Polls the future to completion!
}`,
      whyItWorks:
        'Adding `.await` hands control to the executor to drive `send_alert` until `Poll::Ready(())`.',
    },
    watchOut: {
      title: 'Postfix `.await` works smoothly with `?`',
      body: 'Write `let text = fetch_url(url).await?;`—first `.await` resolves the `Future<Output = Result<String, E>>`, then `?` unwraps the `Result`!',
    },
    playground: {
      title: 'Building a Real Multi-Step `Future` + Mini Executor (Std-Only Rust 2024)',
      code: `use std::future::Future;
use std::pin::{pin, Pin};
use std::task::{Context, Poll, Waker};

// A manual Future that yields Pending twice before becoming Ready!
struct CountdownFuture {
    remaining_polls: u8,
}

impl Future for CountdownFuture {
    type Output = &'static str;

    fn poll(mut self: Pin<&mut Self>, _cx: &mut Context<'_>) -> Poll<Self::Output> {
        if self.remaining_polls == 0 {
            Poll::Ready("Async state machine finished!")
        } else {
            println!("  [poll] not ready yet ({} left) -> Poll::Pending", self.remaining_polls);
            self.remaining_polls -= 1;
            Poll::Pending
        }
    }
}

async fn workflow() -> String {
    let msg = CountdownFuture { remaining_polls: 2 }.await;
    format!("Workflow result: {msg}")
}

fn mini_block_on<F: Future>(fut: F) -> F::Output {
    let mut pinned = pin!(fut);
    let mut cx = Context::from_waker(Waker::noop());
    let mut polls = 0;
    loop {
        polls += 1;
        if let Poll::Ready(val) = pinned.as_mut().poll(&mut cx) {
            println!("Resolved after {polls} poll(s)!");
            return val;
        }
    }
}

fn main() {
    let fut = workflow(); // Lazy! Nothing printed yet.
    println!("Future created—starting mini executor...");
    println!("{}", mini_block_on(fut));
}`,
      tryItPrompt:
        'Change `remaining_polls: 2` to `4` and watch the exact poll loop drive the `async fn` across `.await` points!',
    },
    challenge: {
      title: 'Fix the Missing `.await` in Async Composition',
      goal: 'Fix `double_async` so it awaits `fetch_base()` properly before multiplying by 2 and passes `assert_eq!`.',
      brokenCode: `use std::future::Future;
use std::pin::pin;
use std::task::{Context, Poll, Waker};

async fn fetch_base() -> i32 {
    21
}

async fn double_async() -> i32 {
    let base = fetch_base();
    base * 2
}

fn run_ready<F: Future>(f: F) -> F::Output {
    let mut p = pin!(f);
    let mut cx = Context::from_waker(Waker::noop());
    match p.as_mut().poll(&mut cx) {
        Poll::Ready(v) => v,
        Poll::Pending => panic!("unexpected pending"),
    }
}

fn main() {
    let ans = run_ready(double_async());
    assert_eq!(ans, 42);
    println!("Async answer = {ans}");
}`,
      hint: 'Add `.await` after `fetch_base()` (`let base = fetch_base().await;`) so `base` is `i32` instead of `impl Future<Output = i32>`.',
      solutionCode: `use std::future::Future;
use std::pin::pin;
use std::task::{Context, Poll, Waker};

async fn fetch_base() -> i32 {
    21
}

async fn double_async() -> i32 {
    let base = fetch_base().await;
    base * 2
}

fn run_ready<F: Future>(f: F) -> F::Output {
    let mut p = pin!(f);
    let mut cx = Context::from_waker(Waker::noop());
    match p.as_mut().poll(&mut cx) {
        Poll::Ready(v) => v,
        Poll::Pending => panic!("unexpected pending"),
    }
}

fn main() {
    let ans = run_ready(double_async());
    assert_eq!(ans, 42);
    println!("Async answer = {ans}");
}`,
    },
    quiz: [
      {
        id: 'ch17-1-q1',
        prompt: 'How does calling an `async fn` in Rust differ from calling an `async function` in JavaScript?',
        options: [
          'Rust spawns a new OS thread immediately',
          'Rust futures are lazy—nothing executes until polled or `.await`ed; JS Promises start executing eagerly on call',
          'Rust async functions cannot return values',
          'There is no difference',
        ],
        correctIndex: 1,
        explanation:
          'Lazy futures give Rust zero-cost composition and clean drop-based cancellation.',
      },
      {
        id: 'ch17-1-q2',
        prompt: 'Why did Rust choose postfix `.await` (`req.send().await?`) instead of prefix `await req.send()`?',
        options: [
          'Prefix `await` was already a macro',
          'Postfix `.await` chains cleanly with `?` and method calls without awkward parentheses like `(await req.send())?`',
          'Postfix `.await` is faster at runtime',
          'Because `.await` is a trait method',
        ],
        correctIndex: 1,
        explanation:
          'Postfix `.await` flows naturally in pipelines like `client.get(url).await?.json().await?`.',
      },
      {
        id: 'ch17-1-q3',
        prompt: 'Why is an async runtime (like Tokio or `trpl`) NOT baked into Rust’s `std` library?',
        options: [
          'Because Rust doesn’t support async I/O',
          'Different domains (high-throughput web servers, embedded microcontrollers, GUIs) have very different runtime trade-offs, so `std` defines the `Future` trait while ecosystems provide tailored runtimes',
          'Because `std` is deprecated',
          'Because only single-threaded runtimes exist in Rust',
        ],
        correctIndex: 1,
        explanation:
          'Standardizing the `Future` trait lets crates interoperate across embedded, desktop, and server runtimes.',
      },
      {
        id: 'ch17-1-q4',
        prompt: 'How do you cancel a running Rust `Future` that is no longer needed (e.g., the loser of a `race` / `select`)?',
        options: [
          'Call `future.kill()`',
          'Simply drop the `Future`—it will never be polled again and cleans up its state via `Drop`',
          'Send a POSIX SIGTERM signal',
          'Futures cannot be cancelled in Rust',
        ],
        correctIndex: 1,
        explanation:
          'Because a future only advances when polled, dropping it cleanly halts execution and frees its resources.',
      },
    ],
  },
  {
    slug: 'ch17-2-streams-pin-threads-vs-async',
    chapterNumber: 17,
    chapterTitle: 'Fundamentals of Asynchronous Programming',
    sectionCode: '17.2',
    trackId: 'systems-async',
    title: 'Async Concurrency, Streams, `Pin`/`Unpin` & Threads vs. Async',
    subtitle: 'Cooperative yielding, why `Pin` exists for self-referential futures, and choosing the right concurrency tool.',
    readMinutes: 5,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch17-05-traits-for-async.html',
    bigIdea:
      'Concurrency is about **structure** (handling many overlapping tasks via `.await` / `join` / `Streams`); parallelism is about **execution** (running CPU work simultaneously across cores with OS threads). Know when to use each—and why `Pin` keeps async state machines memory-safe.',
    underTheHood:
      'Why does `Future::poll(self: Pin<&mut Self>, ...)` require **`Pin`**? Inside an `async` block, you might create a local variable `let s = String::from("hi");` AND borrow `let r = &s;` across an `.await` point! When compiled into a state-machine struct, `r` is a **self-referential pointer** pointing into another field (`s`) of the *exact same struct*! If that struct were ever moved to a different stack address between polls, `r` would dangle! `Pin<&mut Self>` guarantees the future’s memory address never moves once polling starts. Normal types without self-references implement the auto-trait `Unpin` and move freely.',
    sections: [
      {
        heading: 'Streams: Async Counterpart to Iterators',
        body: 'An `Iterator` yields items synchronously via `next() -> Option<T>`. A `Stream` yields items asynchronously over time via `poll_next() -> Poll<Option<T>>`—perfect for websockets, server-sent events, or chunked HTTP bodies, with familiar `.map()`, `.filter()`, and `.throttle()` combinators.',
      },
      {
        heading: 'Threads vs. Async: The Practical Decision Guide',
        body: 'Don’t treat async as "always better than threads"—pick the right tool:',
        bullets: [
          'CPU-bound parallel work (video encoding, hashing, physics) → **OS Threads** (or Rayon).',
          'I/O-bound high-concurrency work (10,000 HTTP requests, DB queries, chat sockets) → **Async/Await**.',
          'Both in one app → Run an async runtime for I/O and offload heavy CPU bursts onto a dedicated thread pool (like `spawn_blocking`) so you never starve the async executor!',
        ],
      },
    ],
    comparison: {
      title: 'Starving an Async Executor with Blocking `thread::sleep`',
      errorCode: 'Starvation Bug',
      brokenCode: `// Inside an async task:
std::thread::sleep(Duration::from_secs(2)); // BLOCKS the entire executor thread!`,
      compilerMessage: `Runtime bug: All other concurrent futures scheduled on this worker thread freeze for 2 seconds!`,
      fixedCode: `// Inside an async task:
// runtime::sleep(Duration::from_secs(2)).await; // Yields cleanly at .await!
// Or for CPU work: offload to a worker thread + send result over an async channel.`,
      whyItWorks:
        'Async tasks cooperate by yielding at `.await` points; never block an async worker thread with synchronous sleeps or tight CPU loops.',
    },
    watchOut: {
      title: 'Most Rust types implement `Unpin` automatically',
      body: 'Just like `Send` and `Sync`, `Unpin` is an automatic marker trait implemented for almost every everyday type (`i32`, `String`, `Vec`, your structs). You only encounter `!Unpin` with compiler-generated `async` state machines or custom self-referential types.',
    },
    playground: {
      title: 'Simulating Two Concurrent Tasks Interleaving via Cooperative Polling',
      code: `use std::future::Future;
use std::pin::{pin, Pin};
use std::task::{Context, Poll, Waker};

struct YieldOnce {
    name: &'static str,
    yielded: bool,
}

impl Future for YieldOnce {
    type Output = &'static str;
    fn poll(mut self: Pin<&mut Self>, _cx: &mut Context<'_>) -> Poll<Self::Output> {
        if self.yielded {
            println!("  [{}] step 2 -> Ready!", self.name);
            Poll::Ready(self.name)
        } else {
            println!("  [{}] step 1 -> yielding to other tasks...", self.name);
            self.yielded = true;
            Poll::Pending
        }
    }
}

fn main() {
    // Round-robin poll two pinned futures on a single thread (true cooperative concurrency!)
    let mut f1 = pin!(YieldOnce { name: "Task-A", yielded: false });
    let mut f2 = pin!(YieldOnce { name: "Task-B", yielded: false });
    let mut cx = Context::from_waker(Waker::noop());

    let (mut done1, mut done2) = (false, false);
    while !(done1 && done2) {
        if !done1 && f1.as_mut().poll(&mut cx).is_ready() { done1 = true; }
        if !done2 && f2.as_mut().poll(&mut cx).is_ready() { done2 = true; }
    }
    println!("Both concurrent tasks completed on 1 thread!");
}`,
      tryItPrompt:
        'Watch the output order: Task-A step 1 -> Task-B step 1 -> Task-A step 2 -> Task-B step 2—interleaved concurrency on a single thread!',
    },
    challenge: {
      title: 'Pin the Future Before Calling `.poll()`',
      goal: 'Use `std::pin::pin!` so the future is properly pinned before polling and the assertion passes.',
      brokenCode: `use std::future::Future;
use std::task::{Context, Poll, Waker};

async fn compute() -> u32 {
    let a = 19;
    let b = 23;
    a + b
}

fn main() {
    let mut fut = compute();
    let mut cx = Context::from_waker(Waker::noop());
    let out = match fut.poll(&mut cx) {
        Poll::Ready(v) => v,
        Poll::Pending => 0,
    };
    assert_eq!(out, 42);
    println!("Pinned & polled: {out}");
}`,
      hint: 'Import `std::pin::pin`, wrap `let mut fut = pin!(compute());`, and call `fut.as_mut().poll(&mut cx)`.',
      solutionCode: `use std::future::Future;
use std::pin::pin;
use std::task::{Context, Poll, Waker};

async fn compute() -> u32 {
    let a = 19;
    let b = 23;
    a + b
}

fn main() {
    let mut fut = pin!(compute());
    let mut cx = Context::from_waker(Waker::noop());
    let out = match fut.as_mut().poll(&mut cx) {
        Poll::Ready(v) => v,
        Poll::Pending => 0,
    };
    assert_eq!(out, 42);
    println!("Pinned & polled: {out}");
}`,
    },
    quiz: [
      {
        id: 'ch17-2-q1',
        prompt: 'Why can an `async` block become self-referential across an `.await` point?',
        options: [
          'Because `async` always uses `Rc`',
          'A local reference inside the async block can borrow another local variable stored inside the exact same compiler-generated state-machine struct',
          'Because `.await` creates raw pointers automatically',
          'Only if you write `unsafe`',
        ],
        correctIndex: 1,
        explanation:
          'Because moving a self-referential struct would invalidate its internal pointers, `Future::poll` requires `Pin<&mut Self>` to lock its memory location.',
      },
      {
        id: 'ch17-2-q2',
        prompt: 'What is a `Stream` in Rust’s async ecosystem?',
        options: [
          'A synchronous TCP buffer',
          'The asynchronous counterpart to `Iterator`, yielding a sequence of values over time as they become ready',
          'A replacement for `Vec<T>`',
          'A thread-pool queue',
        ],
        correctIndex: 1,
        explanation:
          'Streams model async sequences (messages, HTTP chunks, events) with iterator-style combinators.',
      },
      {
        id: 'ch17-2-q3',
        prompt: 'Which concurrency approach is best suited for crunching 8 heavy CPU-bound image filters simultaneously?',
        options: [
          'A single-threaded async executor',
          'OS Threads (or a parallel thread pool like Rayon) so work runs in parallel across CPU cores',
          '`RefCell<T>`',
          'Recursive `Box<T>`',
        ],
        correctIndex: 1,
        explanation:
          'Threads provide true multi-core parallelism for CPU-bound work, whereas async shines for I/O-bound concurrency.',
      },
      {
        id: 'ch17-2-q4',
        prompt: 'What does `T: Unpin` mean?',
        options: [
          '`T` can never be moved in memory',
          '`T` is completely safe to move even after being pinned (true for almost all normal Rust types)',
          '`T` cannot be stored inside `Pin<Box<T>>`',
          '`T` is thread-safe',
        ],
        correctIndex: 1,
        explanation:
          '`Unpin` is an auto-trait signaling a type has no self-referential invariants and can move freely.',
      },
    ],
  },
  {
    slug: 'ch18-1-trait-objects-vtables',
    chapterNumber: 18,
    chapterTitle: 'Object-Oriented Programming Features',
    sectionCode: '18.1',
    trackId: 'systems-async',
    title: 'Trait Objects (`dyn Trait`), Vtables & Dynamic Dispatch',
    subtitle: 'Heterogeneous collections, fat pointer vtables, static vs dynamic dispatch, and dyn compatibility.',
    readMinutes: 5,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch18-02-trait-objects.html',
    bigIdea:
      'When a single collection must hold *mixed* concrete types sharing a capability (like `Button`, `TextField`, and `Divider` inside one UI screen), store a trait object like `Box<dyn Draw>`—trading a tiny vtable indirection for open runtime extensibility.',
    underTheHood:
      'A `Box<dyn Draw>` is a 16-byte **fat pointer** containing TWO addresses: (1) `data_ptr` pointing to the concrete struct on the heap, and (2) `vtable_ptr` pointing to a compiler-generated read-only table of function pointers (`drop`, `size`, `align`, `Button::draw`). Calling `widget.draw()` looks up `draw` in that vtable at runtime (**dynamic dispatch**). That also explains **dyn compatibility** (formerly "object safety"): a trait can’t be `dyn` if a method returns `Self` or has generic type parameters, because the vtable has a fixed set of concrete function pointers!',
    diagram: 'vtable-dyn',
    sections: [
      {
        heading: 'Static Dispatch (`<T: Draw>`) vs. Dynamic Dispatch (`dyn Draw`)',
        body: 'Choosing between generics and trait objects is a crystal-clear trade-off:',
        bullets: [
          '`Vec<T>` with `T: Draw` — all items must be the SAME concrete type, monomorphized & inlined (zero runtime cost, slightly larger binary).',
          '`Vec<Box<dyn Draw>>` — holds ANY mix of types implementing `Draw` (including types defined later by downstream users!), pays 1 pointer indirection + heap `Box`.',
        ],
      },
      {
        heading: 'Why Some Traits Are Not `dyn`-Compatible',
        body: 'The standard `Clone` trait returns `Self`, whose size is unknown behind `dyn Clone`—so `Box<dyn Clone>` is disallowed! Keeping trait methods taking `&self`/`&mut self` without generic method parameters keeps your traits `dyn`-compatible.',
      },
    ],
    comparison: {
      title: 'Trying to Mix Types in a Generic `Vec<T: Draw>` (`E0308`)',
      errorCode: 'E0308',
      brokenCode: `struct Screen<T: Draw> { items: Vec<T> }
// ERROR: Once you push Button, Screen<Button> cannot also hold SelectBox!
let s = Screen { items: vec![Button, SelectBox] };`,
      compilerMessage: `error[E0308]: mismatched types — expected 'Button', found 'SelectBox'`,
      fixedCode: `struct Screen { items: Vec<Box<dyn Draw>> }
let s = Screen { items: vec![Box::new(Button), Box::new(SelectBox)] };`,
      whyItWorks:
        'Erasing the concrete type behind `Box<dyn Draw>` gives every widget the exact same 16-byte fat-pointer type inside `Vec`.',
    },
    watchOut: {
      title: 'Trait objects always sit behind a pointer (`&dyn`, `&mut dyn`, `Box<dyn>`, `Arc<dyn>`)',
      body: 'Because different concrete types have different byte sizes, `dyn Trait` is dynamically sized (`!Sized`) and can never live directly on the stack by value.',
    },
    playground: {
      title: 'Heterogeneous UI Screen with `Vec<Box<dyn Draw>>` & Fat Pointer Size',
      code: `trait Draw {
    fn draw(&self) -> String;
}

struct Button { label: String }
struct Checkbox { label: String, checked: bool }

impl Draw for Button {
    fn draw(&self) -> String { format!("[ {} ]", self.label) }
}
impl Draw for Checkbox {
    fn draw(&self) -> String {
        let mark = if self.checked { "x" } else { " " };
        format!("[{mark}] {}", self.label)
    }
}

struct Screen {
    components: Vec<Box<dyn Draw>>,
}

impl Screen {
    fn render(&self) {
        for c in &self.components {
            println!("{}", c.draw());
        }
    }
}

fn main() {
    let screen = Screen {
        components: vec![
            Box::new(Checkbox { label: "Dark mode".into(), checked: true }),
            Box::new(Button { label: "Save Preferences".into() }),
        ],
    };
    screen.render();
    println!("Size of Box<dyn Draw> fat pointer: {} bytes", std::mem::size_of::<Box<dyn Draw>>());
}`,
      tryItPrompt:
        'Add a `Heading { text: String }` struct implementing `Draw` and insert it at the top of `screen.components`!',
    },
    challenge: {
      title: 'Convert Homogeneous Generic `Canvas<T>` to Heterogeneous `dyn Shape`',
      goal: 'Change `Canvas` to store `Vec<Box<dyn Shape>>` so it holds both `Circle` and `Square` and sums their areas accurately.',
      brokenCode: `trait Shape {
    fn area(&self) -> f64;
}
struct Square(f64);
struct Rect(f64, f64);

impl Shape for Square { fn area(&self) -> f64 { self.0 * self.0 } }
impl Shape for Rect { fn area(&self) -> f64 { self.0 * self.1 } }

struct Canvas<T: Shape> {
    shapes: Vec<T>,
}

fn main() {
    let c = Canvas {
        shapes: vec![Square(3.0), Rect(2.0, 5.0)],
    };
    let total: f64 = c.shapes.iter().map(|s| s.area()).sum();
    assert_eq!(total, 19.0);
    println!("Total area = {total}");
}`,
      hint: 'Remove `<T: Shape>` from `Canvas`, set `shapes: Vec<Box<dyn Shape>>`, and wrap each shape in `Box::new(...)`.',
      solutionCode: `trait Shape {
    fn area(&self) -> f64;
}
struct Square(f64);
struct Rect(f64, f64);

impl Shape for Square { fn area(&self) -> f64 { self.0 * self.0 } }
impl Shape for Rect { fn area(&self) -> f64 { self.0 * self.1 } }

struct Canvas {
    shapes: Vec<Box<dyn Shape>>,
}

fn main() {
    let c = Canvas {
        shapes: vec![Box::new(Square(3.0)), Box::new(Rect(2.0, 5.0))],
    };
    let total: f64 = c.shapes.iter().map(|s| s.area()).sum();
    assert_eq!(total, 19.0);
    println!("Total area = {total}");
}`,
    },
    quiz: [
      {
        id: 'ch18-1-q1',
        prompt: 'What two pointers are stored inside a `Box<dyn Draw>` fat pointer?',
        options: [
          'Pointer to data + length of array',
          'Pointer to the concrete data on the heap + pointer to that type’s `Draw` vtable',
          'Two copies of the data',
          'A `Mutex` pointer + `Rc` count',
        ],
        correctIndex: 1,
        explanation:
          'Dynamic dispatch uses the vtable pointer to look up the concrete type’s trait methods at runtime.',
      },
      {
        id: 'ch18-1-q2',
        prompt: 'Why is `Box<dyn Clone>` rejected by the Rust compiler?',
        options: [
          '`Clone` is not in the standard library',
          '`Clone::clone(&self) -> Self` returns `Self` by value, whose concrete size is unknown behind `dyn Clone` (not dyn-compatible)',
          '`Box` already implements `Clone`',
          '`Clone` can only be derived, never used as a trait',
        ],
        correctIndex: 1,
        explanation:
          'Methods returning `Self` by value or having generic type parameters cannot be placed in a fixed vtable.',
      },
      {
        id: 'ch18-1-q3',
        prompt: 'When should you prefer generic `<T: Draw>` over `dyn Draw`?',
        options: [
          'When a `Vec` needs to hold a mix of `Button` and `SelectBox` together',
          'When all items share one concrete type and you want zero-overhead static dispatch + inlining',
          'Never—`dyn` is always faster',
          'Only for integer types',
        ],
        correctIndex: 1,
        explanation:
          'Static dispatch via generics avoids heap boxing and vtable indirection whenever homogeneous types suffice.',
      },
      {
        id: 'ch18-1-q4',
        prompt: 'Why can’t you write `fn draw_item(x: dyn Draw)` without `&` or `Box`?',
        options: [
          '`dyn Draw` has an unknown compile-time size (`!Sized`), so it must live behind a pointer like `&dyn Draw` or `Box<dyn Draw>`',
          'Functions cannot take traits as arguments',
          'You must write `mut dyn Draw`',
          '`dyn` only works in return types',
        ],
        correctIndex: 0,
        explanation:
          'Function arguments passed by value must have a statically known stack size (`Sized`).',
      },
    ],
  },
  {
    slug: 'ch18-2-oop-vs-typestate',
    chapterNumber: 18,
    chapterTitle: 'Object-Oriented Programming Features',
    sectionCode: '18.2',
    trackId: 'systems-async',
    title: 'OOP State Pattern vs. Idiomatic Rust Type-State',
    subtitle: 'Turning invalid runtime workflow transitions into impossible compile-time errors.',
    readMinutes: 4,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch18-03-oo-design-patterns.html',
    bigIdea:
      'Chapter 18.3 shows BOTH ways to model a blog-post workflow (`Draft` → `PendingReview` → `Published`): the classic OOP dynamic state object, and the idiomatic Rust **Type-State pattern** where each state is its own struct and transitions consume `self`!',
    underTheHood:
      'In the classic OOP State Pattern, a `Post` stores `state: Option<Box<dyn State>>` and calling `draft.content()` compiles fine but returns `""` at runtime—hiding mistakes! With Rust’s Type-State pattern, `DraftPost` doesn’t even HAVE a `.content()` method, and `draft.request_review(self) -> PendingReviewPost` **moves** `draft`! Once reviewed, the old `draft` ceases to exist at compile time—zero heap allocations, zero `Option::take` gymnastics, and impossible state bugs!',
    sections: [
      {
        heading: 'Comparing Classic OOP State vs. Type-State',
        body: 'Each design fits different constraints:',
        bullets: [
          'OOP `Box<dyn State>` — needed if a single `Vec<Post>` must hold posts in *different* states simultaneously or states change from external runtime events.',
          'Type-State (`DraftPost` -> `PendingReviewPost` -> `Post`) — zero heap cost, zero dead branches, and the compiler enforces your exact state machine at compile time!',
        ],
        code: `struct DraftPost { content: String }
struct PendingReviewPost { content: String }
struct PublishedPost { content: String }

impl DraftPost {
    fn request_review(self) -> PendingReviewPost { PendingReviewPost { content: self.content } }
}
impl PendingReviewPost {
    fn approve(self) -> PublishedPost { PublishedPost { content: self.content } }
}
impl PublishedPost {
    fn content(&self) -> &str { &self.content }
}`,
      },
    ],
    comparison: {
      title: 'Accidental Publishing Bug Caught at Compile Time (`E0599`)',
      errorCode: 'E0599',
      brokenCode: `let draft = DraftPost::new("Unreviewed draft");
println!("{}", draft.content()); // ERROR: DraftPost has NO .content() method!`,
      compilerMessage: `error[E0599]: no method named 'content' found for struct 'DraftPost'`,
      fixedCode: `let draft = DraftPost::new("Reviewed article");
let pending = draft.request_review();
let published = pending.approve();
println!("{}", published.content()); // Guaranteed approved!`,
      whyItWorks:
        'Only `PublishedPost` exposes `.content()`, and consuming `self` ensures you can never mutate a draft after submitting it for review.',
    },
    watchOut: {
      title: 'Use `Option::take()` when swapping owned `Box<dyn State>` fields',
      body: 'If you DO use the classic OOP State Pattern (`state: Option<Box<dyn State>>`), `self.state.take()` cleanly moves ownership out of `&mut self` (leaving `None` temporarily) so you can call `s.request_review()` and store the returned state back!',
    },
    playground: {
      title: 'Zero-Cost Type-State Workflow (`Draft` -> `Pending` -> `Published`)',
      code: `struct DraftPost { content: String }
struct PendingReviewPost { content: String }
struct PublishedPost { content: String }

impl DraftPost {
    fn new() -> Self { Self { content: String::new() } }
    fn add_text(&mut self, text: &str) { self.content.push_str(text); }
    fn request_review(self) -> PendingReviewPost {
        PendingReviewPost { content: self.content }
    }
}

impl PendingReviewPost {
    fn reject(self) -> DraftPost { DraftPost { content: self.content } }
    fn approve(self) -> PublishedPost { PublishedPost { content: self.content } }
}

impl PublishedPost {
    fn content(&self) -> &str { &self.content }
}

fn main() {
    let mut draft = DraftPost::new();
    draft.add_text("Rust makes invalid states unrepresentable.");

    // Reject once, edit again, then approve!
    let mut revised = draft.request_review().reject();
    revised.add_text(" Verified!");

    let published = revised.request_review().approve();
    println!("Live article: {}", published.content());
}`,
      tryItPrompt:
        'Try adding `draft.add_text("sneaky edit");` after `draft.request_review()` and verify the compiler blocks mutating a submitted draft!',
    },
    challenge: {
      title: 'Enforce Type-State Transitions on `Order`',
      goal: 'Make `NewOrder::pay` consume `self` and call `.pay()` before `.ship(...)` so an unpaid order can never be shipped!',
      brokenCode: `struct NewOrder { id: u32 }
struct PaidOrder { id: u32 }
struct ShippedOrder { id: u32, tracking: String }

impl NewOrder {
    fn pay(self) -> PaidOrder {
        PaidOrder { id: self.id }
    }
}

impl PaidOrder {
    fn ship(self, tracking: &str) -> ShippedOrder {
        ShippedOrder { id: self.id, tracking: tracking.to_string() }
    }
}

fn main() {
    let order = NewOrder { id: 101 };
    // BUG: trying to ship an unpaid NewOrder directly!
    let shipped = order.ship("TRK-99");
    assert_eq!(shipped.tracking, "TRK-99");
    println!("Order #{} shipped ({})", shipped.id, shipped.tracking);
}`,
      hint: 'Transition `order` through `.pay()` first: `let shipped = order.pay().ship("TRK-99");`!',
      solutionCode: `struct NewOrder { id: u32 }
struct PaidOrder { id: u32 }
struct ShippedOrder { id: u32, tracking: String }

impl NewOrder {
    fn pay(self) -> PaidOrder {
        PaidOrder { id: self.id }
    }
}

impl PaidOrder {
    fn ship(self, tracking: &str) -> ShippedOrder {
        ShippedOrder { id: self.id, tracking: tracking.to_string() }
    }
}

fn main() {
    let order = NewOrder { id: 101 };
    let shipped = order.pay().ship("TRK-99");
    assert_eq!(shipped.tracking, "TRK-99");
    println!("Order #{} shipped ({})", shipped.id, shipped.tracking);
}`,
    },
    quiz: [
      {
        id: 'ch18-2-q1',
        prompt: 'Why do transitions in the Type-State pattern take `self` by value (e.g. `fn approve(self) -> PublishedPost`)?',
        options: [
          'To allocate a new heap buffer on every transition',
          'So the old state value is moved and invalidated at compile time—preventing reuse of an outdated state',
          'Because Rust doesn’t allow `&self` on structs with `String`',
          'To trigger garbage collection',
        ],
        correctIndex: 1,
        explanation:
          'Consuming `self` enforces linear one-way transitions: once `pending` is approved, you can’t approve or reject it a second time.',
      },
      {
        id: 'ch18-2-q2',
        prompt: 'What is the main advantage of the classic OOP `Option<Box<dyn State>>` approach over Type-State?',
        options: [
          'It catches invalid state calls at compile time',
          'A single collection (`Vec<Post>`) can store posts in mixed states dynamically at runtime',
          'It uses zero heap memory',
          'It requires less boilerplate',
        ],
        correctIndex: 1,
        explanation:
          'Because `DraftPost` and `PublishedPost` are distinct types, they can’t share a `Vec` without an enum wrapper or trait object.',
      },
      {
        id: 'ch18-2-q3',
        prompt: 'Why does the book’s OOP `Post` struct wrap its state in `Option<Box<dyn State>>` and call `self.state.take()`?',
        options: [
          'Because `Box` can be null in Rust',
          'Rust forbids moving a field out of `&mut self` without leaving something behind; `.take()` swaps in `None` and hands out ownership of the `Box` cleanly',
          'To clone the state on every call',
          'Because `dyn State` cannot be stored inside a struct directly',
        ],
        correctIndex: 1,
        explanation:
          '`Option::take()` leaves `None` in place temporarily while you consume the old `Box<dyn State>` and replace it with the new state.',
      },
      {
        id: 'ch18-2-q4',
        prompt: 'How does Rust support OOP encapsulation without `class` keywords?',
        options: [
          'Using `private:` blocks inside structs',
          'Using modules and private-by-default struct fields + public `impl` methods',
          'Encapsulation is not supported in Rust',
          'Only through trait objects',
        ],
        correctIndex: 1,
        explanation:
          'Module privacy + private struct fields give full encapsulation without requiring inheritance hierarchies.',
      },
    ],
  },
];
