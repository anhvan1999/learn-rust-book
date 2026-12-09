import type { Lesson } from '../types';

export const systemsAsyncLessons: Lesson[] = [
  {
    slug: 'ch14-cargo-workspaces',
    chapterNumber: 14,
    trackId: 'systems-async',
    title: 'Cargo Profiles, Docs & Workspaces',
    subtitle: 'Release tuning, doc tests (///), publishing crates, and multi-crate workspaces.',
    readMinutes: 4,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch14-00-more-about-cargo.html',
    bigIdea:
      'Cargo scales from a single file to massive multi-crate repositories using Workspaces (one shared Cargo.lock and target/ folder) and living documentation comments (///) whose code examples are tested automatically.',
    sections: [
      {
        heading: 'Dev vs. Release Profiles',
        body: 'Cargo defaults to `opt-level = 0` for fast debug builds and `opt-level = 3` for `--release`. You can tune either in `Cargo.toml` under `[profile.dev]` or `[profile.release]`.',
      },
      {
        heading: 'Doc Comments That Never Go Stale',
        body: 'Triple-slash `///` comments support Markdown and generate beautiful HTML docs via `cargo doc --open`. Even better: code blocks inside `///` are compiled and executed by `cargo test` as doc tests!',
        code: `/// Adds one to the number given.
///
/// # Examples
/// \`\`\`
/// assert_eq!(my_crate::add_one(5), 6);
/// \`\`\`
pub fn add_one(x: i32) -> i32 {
    x + 1
}`,
      },
      {
        heading: 'Cargo Workspaces',
        body: 'A workspace groups related binary and library crates under a root `Cargo.toml` (`[workspace] members = ["adder", "add_one"]`), sharing one `Cargo.lock` and compiled artifact cache so dependencies stay consistent and builds stay fast.',
      },
    ],
    watchOut: {
      title: 'Workspace crates still declare their own dependencies',
      body: 'Even though all crates in a workspace share one root `Cargo.lock`, each member crate must explicitly list the dependencies it uses in its own `Cargo.toml` (or inherit them with `dep.workspace = true`).',
    },
    playground: {
      title: 'Documented Public API & Re-exports',
      code: `/// Primary colors for our tiny art library.
#[derive(Debug, PartialEq)]
pub enum PrimaryColor {
    Red,
    Yellow,
    Blue,
}

/// Secondary colors produced by mixing two primaries.
#[derive(Debug, PartialEq)]
pub enum SecondaryColor {
    Orange,
    Green,
    Purple,
}

/// Mixes two primary colors into a secondary color.
pub fn mix(c1: PrimaryColor, c2: PrimaryColor) -> Option<SecondaryColor> {
    use PrimaryColor::*;
    match (c1, c2) {
        (Red, Yellow) | (Yellow, Red) => Some(SecondaryColor::Orange),
        (Yellow, Blue) | (Blue, Yellow) => Some(SecondaryColor::Green),
        (Red, Blue) | (Blue, Red) => Some(SecondaryColor::Purple),
        _ => None,
    }
}

fn main() {
    let result = mix(PrimaryColor::Red, PrimaryColor::Yellow);
    println!("Red + Yellow = {result:?}");
    assert_eq!(result, Some(SecondaryColor::Orange));
}`,
      tryItPrompt:
        'Test mixing `PrimaryColor::Blue` with `PrimaryColor::Yellow` and verify it returns `Some(SecondaryColor::Green)`.',
    },
    quiz: [
      {
        id: 'ch14-q1',
        prompt: 'What happens to Rust code blocks written inside `///` documentation comments when you run `cargo test`?',
        options: [
          'They are ignored completely',
          'They are only syntax-checked, never run',
          'Cargo compiles and executes them as doc tests to ensure your docs stay accurate',
          'They are stripped out of the source file',
        ],
        correctIndex: 2,
        explanation:
          'Doc tests are one of Rust’s best features: your API examples are guaranteed to compile and pass every time tests run.',
      },
      {
        id: 'ch14-q2',
        prompt: 'What is a key benefit of organizing multiple related crates into a Cargo Workspace?',
        options: [
          'All crates merge into one single executable automatically',
          'All workspace members share a single `Cargo.lock` and `target/` directory',
          'Members no longer need their own `Cargo.toml` files',
          'Dependencies are automatically published to crates.io',
        ],
        correctIndex: 1,
        explanation:
          'Sharing one Cargo.lock ensures compatible dependency versions across crates, and sharing target/ avoids recompiling shared dependencies.',
      },
      {
        id: 'ch14-q3',
        prompt: 'What does `//!` (slash-slash-bang) document compared to `///`?',
        options: [
          'Private functions only',
          'The enclosing item—usually the crate root or module itself',
          'Deprecated macros',
          'Compiler warnings to suppress',
        ],
        correctIndex: 1,
        explanation:
          '`//!` writes inner documentation describing the containing crate or module, commonly placed at the top of `src/lib.rs`.',
      },
    ],
  },
  {
    slug: 'ch15-smart-pointers',
    chapterNumber: 15,
    trackId: 'systems-async',
    title: 'Smart Pointers',
    subtitle: 'Box<T>, Deref & Drop traits, shared ownership with Rc<T>, and RefCell<T>.',
    readMinutes: 5,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch15-00-smart-pointers.html',
    bigIdea:
      'Smart pointers are structs that act like references (via Deref) and clean up automatically (via Drop), unlocking heap allocation (Box), shared ownership (Rc), and runtime-checked interior mutability (RefCell).',
    sections: [
      {
        heading: 'The Smart Pointer Cheat Sheet',
        body: 'Choose the right smart pointer in seconds based on ownership and mutability needs:',
        bullets: [
          'Box<T> — single owner, heap-allocated. Essential for recursive types like trees or linked lists.',
          'Rc<T> — Reference Counted: multiple owners on a single thread (cloning increments a cheap counter).',
          'RefCell<T> — checks Rust’s borrowing rules at RUNTIME instead of compile time, enabling mutation through an immutable reference.',
        ],
      },
      {
        heading: 'Deref Coercion & Automatic Drop',
        body: 'Implementing `Deref` lets `&Box<String>` seamlessly coerce to `&str`. Implementing `Drop` lets you run deterministic cleanup (closing files, releasing locks) the instant a value leaves scope—in reverse order of creation.',
        code: `enum List {
    Cons(i32, Box<List>),
    Nil,
}`,
      },
    ],
    watchOut: {
      title: 'RefCell panics if you break borrow rules at runtime',
      body: 'Calling `.borrow_mut()` twice while the first mutable borrow is still active compiles fine with `RefCell<T>`, but panics immediately at runtime. Keep borrows scoped tightly!',
    },
    playground: {
      title: 'Box Recursive List + Rc<RefCell<T>> Shared Mutation',
      code: `use std::cell::RefCell;
use std::rc::Rc;

#[derive(Debug)]
enum List {
    Cons(i32, Box<List>),
    Nil,
}

fn main() {
    // 1. Box enables recursive types with known size
    let list = List::Cons(1, Box::new(List::Cons(2, Box::new(List::Nil))));
    println!("Boxed list: {list:?}");

    // 2. Rc<RefCell<T>> allows multiple owners + mutation (single-threaded)
    let shared_score = Rc::new(RefCell::new(10));
    let player_a = Rc::clone(&shared_score);
    let player_b = Rc::clone(&shared_score);

    *player_a.borrow_mut() += 5;
    *player_b.borrow_mut() += 20;

    println!("Shared score: {} (strong refs: {})", shared_score.borrow(), Rc::strong_count(&shared_score));
}`,
      tryItPrompt:
        'Add a `player_c` clone inside an inner `{ ... }` block and print `Rc::strong_count` inside and after the block to watch reference counting drop cleanly.',
    },
    quiz: [
      {
        id: 'ch15-q1',
        prompt: 'Why does a recursive enum like `enum List { Cons(i32, List), Nil }` fail to compile without `Box<List>`?',
        options: [
          'Enums cannot contain integers',
          'Rust must know every type’s size at compile time, and an unboxed recursive type has infinite size',
          'Stack memory cannot store enums',
          'Recursive types require `unsafe`',
        ],
        correctIndex: 1,
        explanation:
          'Box<List> is a fixed-size pointer on the stack pointing to the next List node on the heap, giving the enum a finite, known size.',
      },
      {
        id: 'ch15-q2',
        prompt: 'What happens if you hold two overlapping `.borrow_mut()` guards on the same `RefCell<T>`?',
        options: [
          'The code fails to compile',
          'The thread panics at runtime',
          'The second borrow waits until the first finishes',
          'Undefined behavior occurs silently',
        ],
        correctIndex: 1,
        explanation:
          'RefCell<T> enforces Rust’s single-mutable-borrow rule dynamically at runtime—preserving memory safety by panicking instead of allowing data races.',
      },
      {
        id: 'ch15-q3',
        prompt: 'Can `Rc<T>` be safely shared across multiple OS threads?',
        options: [
          'Yes, Rc is thread-safe by default',
          'No—Rc’s counter is non-atomic; use `Arc<T>` for multi-threaded shared ownership',
          'Yes, as long as T is Copy',
          'Only inside a `Box`',
        ],
        correctIndex: 1,
        explanation:
          'Rc avoids atomic overhead for single-threaded speed and intentionally does not implement Send. Use Arc<T> (Atomic Reference Counted) across threads.',
      },
    ],
  },
  {
    slug: 'ch16-fearless-concurrency',
    chapterNumber: 16,
    trackId: 'systems-async',
    title: 'Fearless Concurrency',
    subtitle: 'OS threads, mpsc message channels, Arc<Mutex<T>>, and Send/Sync guarantees.',
    readMinutes: 5,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch16-00-concurrency.html',
    bigIdea:
      'The exact same ownership and type rules that prevent memory bugs also prevent data races at compile time—letting you write multi-threaded code without fear of subtle race conditions.',
    sections: [
      {
        heading: 'Message Passing with Channels (mpsc)',
        body: 'Inspired by Go’s motto ("communicate by sharing memory? No—share memory by communicating!"), `std::sync::mpsc::channel()` gives you a multi-producer, single-consumer channel. Sending a value moves ownership to the receiver so you can never accidentally mutate it afterward.',
      },
      {
        heading: 'Shared State with Arc<Mutex<T>>',
        body: 'When threads must share and mutate the same data, combine `Arc<T>` (thread-safe shared ownership) with `Mutex<T>` (mutual exclusion lock). Calling `.lock()` returns a smart pointer guard that automatically unlocks on `Drop`!',
        code: `let counter = Arc::new(Mutex::new(0));
// Inside a spawned thread:
let mut num = counter_clone.lock().unwrap();
*num += 1; // automatically unlocks when \`num\` goes out of scope!`,
        bullets: [
          'Send marker trait: ownership of a type can be transferred across threads.',
          'Sync marker trait: references (&T) can be safely shared across threads.',
        ],
      },
    ],
    watchOut: {
      title: 'Remember `move` when spawning threads',
      body: '`thread::spawn(move || { ... })` is almost always needed so the spawned thread owns the data it uses instead of borrowing stack variables that could disappear before the thread finishes.',
    },
    playground: {
      title: 'Threads, Channels & Arc<Mutex<T>> Counter',
      code: `use std::sync::{mpsc, Arc, Mutex};
use std::thread;

fn main() {
    // 1. Message passing via mpsc channel
    let (tx, rx) = mpsc::channel();
    thread::spawn(move || {
        for msg in ["hello", "from", "worker thread"] {
            tx.send(msg).unwrap();
        }
    });

    let words: Vec<&str> = rx.into_iter().collect();
    println!("Channel received: {}", words.join(" "));

    // 2. Shared counter via Arc<Mutex<i32>>
    let counter = Arc::new(Mutex::new(0));
    let mut handles = vec![];

    for _ in 0..4 {
        let c = Arc::clone(&counter);
        handles.push(thread::spawn(move || {
            let mut num = c.lock().unwrap();
            *num += 1;
        }));
    }

    for h in handles {
        h.join().unwrap();
    }
    println!("Final counter: {}", *counter.lock().unwrap());
}`,
      tryItPrompt:
        'Increase the loop from `0..4` to `0..10` and add `i` (0..10) instead of `1`—verify the sum is always `45` with zero data races!',
    },
    quiz: [
      {
        id: 'ch16-q1',
        prompt: 'Why does `tx.send(val)` take ownership of `val` instead of borrowing it?',
        options: [
          'To make channels work only with Copy types',
          'So the sending thread cannot keep modifying `val` after handing it off, preventing data races',
          'Because channels cannot store references of any kind',
          'To force heap allocation',
        ],
        correctIndex: 1,
        explanation:
          'Transferring ownership guarantees only the receiving thread can access or mutate the sent value from that point onward.',
      },
      {
        id: 'ch16-q2',
        prompt: 'When is a `Mutex<T>` lock automatically released in Rust?',
        options: [
          'Only when you manually call `mutex.unlock()`',
          'When the `MutexGuard` returned by `.lock()` goes out of scope (via `Drop`)',
          'At the end of `main()`',
          'Whenever another thread calls `.lock()`',
        ],
        correctIndex: 1,
        explanation:
          'Rust uses RAII: the MutexGuard unlocks automatically when dropped, even if the function returns early or panics.',
      },
      {
        id: 'ch16-q3',
        prompt: 'What does the `Send` marker trait signify?',
        options: [
          'A type can be serialized over the network',
          'Ownership of values of this type can be safely transferred between threads',
          'A type implements `Clone`',
          'A type can only be used in mpsc channels',
        ],
        correctIndex: 1,
        explanation:
          'Send indicates thread-transfer safety. Almost all Rust types are Send—notable exceptions like Rc<T> are caught at compile time if you try to move them across threads.',
      },
    ],
  },
  {
    slug: 'ch17-async-await-futures',
    chapterNumber: 17,
    trackId: 'systems-async',
    title: 'Async, Await, Futures & Streams',
    subtitle: 'Rust 2024 Chapter 17: lazy Futures, .await, cooperative multitasking, and streams.',
    readMinutes: 5,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch17-00-async-await.html',
    bigIdea:
      'An async fn in Rust returns a lazy state machine implementing the Future trait. Nothing runs until an async runtime polls it—letting thousands of I/O-bound tasks share a few threads efficiently.',
    sections: [
      {
        heading: 'Futures Are Lazy State Machines',
        body: 'Unlike JavaScript Promises (which start running the instant they are created), calling an `async fn` in Rust simply builds a `Future`. Progress happens only when `.await`ed or polled by a runtime (like Tokio or `trpl::run`).',
        code: `async fn fetch_greeting(name: &str) -> String {
    format!("Hello async, {name}!")
}
// Calling fetch_greeting("Ada") does NOTHING until polled/.await!`,
      },
      {
        heading: 'Concurrency with Async vs. OS Threads',
        body: 'Async excels at I/O-bound workloads (HTTP calls, database queries, websockets) where tasks spend most of their time waiting. Threads shine for CPU-heavy parallel computation—and you can combine both!',
        bullets: [
          'Every `.await` is a potential yield point where the runtime can switch to another ready task.',
          'Streams are the async counterpart to Iterators—yielding a sequence of items over time.',
          'Pin<P> prevents self-referential futures from moving in memory once polling has started.',
        ],
      },
    ],
    watchOut: {
      title: 'Don’t block the async executor with CPU-heavy or blocking I/O',
      body: 'Async multitasking is cooperative: if a future runs a tight CPU loop or `std::thread::sleep` without yielding at `.await`, it starves every other task sharing that executor thread!',
    },
    playground: {
      title: 'Under the Hood: Polling an async fn Future (Std-Only Rust 2024)',
      code: `use std::future::Future;
use std::pin::pin;
use std::task::{Context, Poll, Waker};

async fn compute_badge(user: &str, lessons: u32) -> String {
    let rank = if lessons >= 15 { "Rustacean" } else { "Explorer" };
    format!("{user} -> {rank} ({lessons} lessons)")
}

// A tiny educational executor that polls a ready future once
fn block_on_ready<F: Future>(fut: F) -> F::Output {
    let mut pinned = pin!(fut);
    let waker = Waker::noop();
    let mut cx = Context::from_waker(waker);

    match pinned.as_mut().poll(&mut cx) {
        Poll::Ready(val) => val,
        Poll::Pending => panic!("Future yielded Pending—needs a full async runtime!"),
    }
}

fn main() {
    let fut = compute_badge("Ferris", 17); // Lazy! Hasn't run yet.
    println!("Future created, now polling...");
    let badge = block_on_ready(fut);
    println!("Resolved: {badge}");
}`,
      tryItPrompt:
        'Add a second `async fn` that `.await`s `compute_badge(...)` and appends `" [Verified]"`, then poll it with `block_on_ready`!',
    },
    quiz: [
      {
        id: 'ch17-q1',
        prompt: 'What happens immediately when you call `let f = do_work();` where `do_work` is an `async fn`?',
        options: [
          'It immediately spawns a background OS thread',
          'It runs synchronously up to the first `.await`',
          'Nothing runs yet—it simply returns a lazy `Future` waiting to be polled',
          'It blocks the current thread until completion',
        ],
        correctIndex: 2,
        explanation:
          'Rust Futures are lazy by design. Zero work executes until an executor polls the future (usually via `.await` or spawning onto a runtime).',
      },
      {
        id: 'ch17-q2',
        prompt: 'What are the two variants returned by `Future::poll`?',
        options: [
          'Ok(T) and Err(E)',
          'Some(T) and None',
          'Poll::Ready(T) and Poll::Pending',
          'Resolved(T) and Rejected(E)',
        ],
        correctIndex: 2,
        explanation:
          'Polling a future returns either Poll::Ready(output) when finished or Poll::Pending when waiting on an event (registering a Waker to resume later).',
      },
      {
        id: 'ch17-q3',
        prompt: 'Why does Rust’s async model use `Pin` for polling futures?',
        options: [
          'To pin a future to a specific CPU core',
          'To guarantee a polled future won’t move in memory, keeping any internal self-references valid across `.await` points',
          'To make futures implement `Copy`',
          'To disable compiler optimizations',
        ],
        correctIndex: 1,
        explanation:
          'Async blocks compile into state machines that may hold references to their own local variables across `.await`. Pin prevents moving them in memory so those pointers never dangle.',
      },
    ],
  },
  {
    slug: 'ch18-oop-patterns',
    chapterNumber: 18,
    trackId: 'systems-async',
    title: 'OOP Features & Trait Objects',
    subtitle: 'Encapsulation, dynamic dispatch with Box<dyn Trait>, and the Type-State pattern.',
    readMinutes: 4,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch18-00-oop.html',
    bigIdea:
      'Rust skips classical class inheritance in favor of composition and traits. Use `Box<dyn Trait>` when a collection must hold mixed types at runtime, or encode state transitions directly in Rust’s type system!',
    sections: [
      {
        heading: 'Trait Objects (`dyn Trait`) for Heterogeneous Collections',
        body: 'A `Vec<T>` can hold only one concrete type. If a UI screen needs to draw a mix of `Button` and `SelectBox` widgets, store `Vec<Box<dyn Draw>>`. Rust uses dynamic dispatch (a vtable pointer) at runtime.',
        code: `trait Draw {
    fn draw(&self);
}

struct Screen {
    components: Vec<Box<dyn Draw>>,
}`,
      },
      {
        heading: 'Encoding States as Types (Idiomatic Rust)',
        body: 'Instead of checking `if self.state == "published"` at runtime (classic OOP state pattern), Rust lets you define distinct structs (`DraftPost`, `PendingReviewPost`, `Post`) whose methods consume `self` and return the next state—making invalid state calls a compile-time error!',
      },
    ],
    watchOut: {
      title: 'Static generics vs. dynamic `dyn Trait`',
      body: 'Prefer generic trait bounds (`T: Draw`) when all items share one type (faster, inlined). Reach for `dyn Draw` only when you genuinely need mixed concrete types in the same collection or variable at runtime.',
    },
    playground: {
      title: 'Dynamic Trait Objects + Compile-Time State Transition',
      code: `trait Widget {
    fn render(&self) -> String;
}

struct Button { label: String }
struct Divider;

impl Widget for Button {
    fn render(&self) -> String { format!("[ {} ]", self.label) }
}
impl Widget for Divider {
    fn render(&self) -> String { String::from("----------") }
}

// Type-state blog post: DraftPost cannot even call .content()!
struct DraftPost { text: String }
struct PublishedPost { text: String }

impl DraftPost {
    fn publish(self) -> PublishedPost { PublishedPost { text: self.text } }
}
impl PublishedPost {
    fn content(&self) -> &str { &self.text }
}

fn main() {
    let ui: Vec<Box<dyn Widget>> = vec![
        Box::new(Button { label: "Save".into() }),
        Box::new(Divider),
        Box::new(Button { label: "Publish".into() }),
    ];
    for widget in &ui {
        println!("{}", widget.render());
    }

    let draft = DraftPost { text: "Rust type-state is awesome!".into() };
    let post = draft.publish();
    println!("Published: {}", post.content());
}`,
      tryItPrompt:
        'Try calling `draft.content()` before `draft.publish()`—notice how the compiler prevents reading an unpublished post!',
    },
    quiz: [
      {
        id: 'ch18-q1',
        prompt: 'Why would you choose `Vec<Box<dyn Draw>>` over `Vec<T>` where `T: Draw`?',
        options: [
          'Box<dyn Draw> is always faster than generics',
          'Vec<Box<dyn Draw>> can hold different concrete types implementing Draw inside the same vector',
          'Generics cannot use traits',
          'Vec<T> cannot be stored inside a struct',
        ],
        correctIndex: 1,
        explanation:
          'A generic Vec<T> must pick a single concrete T (e.g., all Buttons). Trait objects allow heterogeneous collections of any type implementing Draw.',
      },
      {
        id: 'ch18-q2',
        prompt: 'What is the main advantage of Rust’s type-state pattern (`DraftPost` -> `PublishedPost`) over a runtime enum/OOP state field?',
        options: [
          'It uses less source code in all cases',
          'Invalid operations (like reading content on a draft) become compile-time errors rather than runtime bugs',
          'It allows classical class inheritance',
          'It removes the need for structs',
        ],
        correctIndex: 1,
        explanation:
          'Encoding workflow states as distinct types leverages the Rust compiler to enforce state-machine transitions automatically.',
      },
      {
        id: 'ch18-q3',
        prompt: 'How does Rust achieve polymorphism without classical class inheritance?',
        options: [
          'Through preprocessor macros only',
          'Through traits (both static dispatch with generics and dynamic dispatch with trait objects)',
          'By copying C++ virtual classes',
          'Rust does not support polymorphism',
        ],
        correctIndex: 1,
        explanation:
          'Traits + default method implementations + generics/trait objects deliver clean code reuse and polymorphism without fragile inheritance hierarchies.',
      },
    ],
  },
];
