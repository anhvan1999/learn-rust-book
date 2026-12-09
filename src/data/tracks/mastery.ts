import type { Lesson } from '../types';

export const masteryLessons: Lesson[] = [
  {
    slug: 'ch19-patterns-matching',
    chapterNumber: 19,
    trackId: 'mastery',
    title: 'Patterns & Refutability',
    subtitle: 'Destructuring structs/tuples, ranges, match guards, and @ bindings.',
    readMinutes: 4,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch19-00-patterns.html',
    bigIdea:
      'Patterns appear everywhere in Rust—let, for, function parameters, while let, and match. Understanding refutable vs. irrefutable patterns and destructuring turns complex branching into readable, bug-free code.',
    sections: [
      {
        heading: 'Irrefutable vs. Refutable Patterns',
        body: 'An irrefutable pattern ALWAYS matches any value passed to it (like `let (x, y) = point;`). A refutable pattern MIGHT fail to match (like `Some(x)`), so it belongs in `if let`, `while let`, `let...else`, or `match`.',
      },
      {
        heading: 'Power-User Pattern Syntax',
        body: 'Rust’s pattern grammar lets you unpack deeply nested data and enforce extra conditions in one clean expression:',
        bullets: [
          'OR & Ranges: `1 | 2` or `1..=5` or `\'a\'..=\'z\'`.',
          'Destructuring + ignoring: `Point { x, .. }` grabs `x` and skips other fields.',
          'Match guards: `Some(x) if x % 2 == 0 => ...` adds an arbitrary boolean check.',
          '@ bindings: `id @ 3..=7 => ...` tests a range AND captures the matched value in `id`.',
        ],
      },
    ],
    watchOut: {
      title: 'Match arms shadow outer variables!',
      body: 'Writing `Some(y) => ...` inside a `match` introduces a brand-new binding `y` instead of comparing against an outer variable named `y`! Use a match guard (`Some(n) if n == y`) to compare with an outer variable.',
    },
    playground: {
      title: 'Destructuring, Ranges, Guards & `@` Bindings',
      code: `struct Ticket {
    id: u32,
    priority: u8,
    vip: bool,
}

fn triage(ticket: &Ticket) -> String {
    match ticket {
        Ticket { id, vip: true, .. } => format!("Ticket #{id}: VIP fast lane"),
        Ticket { id: id @ 1..=100, priority: 1..=2, .. } => {
            format!("Early urgent ticket #{id}!")
        }
        Ticket { id, priority, .. } if *priority <= 2 => {
            format!("Urgent ticket #{id} (P{priority})")
        }
        Ticket { id, .. } => format!("Standard queue for #{id}"),
    }
}

fn main() {
    let queue = [
        Ticket { id: 42, priority: 1, vip: false },
        Ticket { id: 305, priority: 5, vip: true },
        Ticket { id: 410, priority: 2, vip: false },
        Ticket { id: 512, priority: 4, vip: false },
    ];
    for t in &queue {
        println!("{}", triage(t));
    }
}`,
      tryItPrompt:
        'Add a new arm before Standard queue that matches `priority: 3` and prints `"Medium priority"` with the ticket `id`.',
    },
    quiz: [
      {
        id: 'ch19-q1',
        prompt: 'Why does `let Some(x) = some_option;` fail to compile?',
        options: [
          'Option cannot be used with let',
          'Some(x) is a refutable pattern (it fails on None), and plain `let` requires an irrefutable pattern',
          'x must be marked `mut`',
          'You must write `let Option::Some(x)` instead',
        ],
        correctIndex: 1,
        explanation:
          'Plain `let` needs a pattern that always matches. Use `if let Some(x) = ...` or `let Some(x) = ... else { return; };` for refutable patterns.',
      },
      {
        id: 'ch19-q2',
        prompt: 'What does `msg_id @ 100..=199 => println!("Info {msg_id}")` do?',
        options: [
          'Creates a reference to the range 100..=199',
          'Tests that the value is in 100..=199 AND binds that matched value to `msg_id`',
          'Matches any value except 100..=199',
          'Loops from 100 to 199',
        ],
        correctIndex: 1,
        explanation:
          'The @ operator lets you both validate a value against a pattern (like a range) and capture the value in a variable simultaneously.',
      },
      {
        id: 'ch19-q3',
        prompt: 'What does `..` do inside a struct pattern like `Point { x, .. }`?',
        options: [
          'Creates a range starting at x',
          'Ignores all remaining fields of `Point` without listing each one',
          'Moves all fields except x',
          'Throws a compiler warning for unused fields',
        ],
        correctIndex: 1,
        explanation:
          'Using `..` concisely ignores any remaining fields in a struct or tuple pattern.',
      },
    ],
  },
  {
    slug: 'ch20-advanced-features',
    chapterNumber: 20,
    trackId: 'mastery',
    title: 'Advanced Rust: Unsafe, Traits & Macros',
    subtitle: 'Unsafe superpowers, associated types, newtype pattern, and declarative macros.',
    readMinutes: 5,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch20-00-advanced-features.html',
    bigIdea:
      'When you need low-level FFI, raw pointers, or compile-time metaprogramming, Rust gives you escape hatches (unsafe, macro_rules!)—designed to be wrapped inside small, safe abstractions.',
    sections: [
      {
        heading: 'The 5 `unsafe` Superpowers',
        body: 'Entering an `unsafe { ... }` block does NOT turn off the borrow checker! It strictly unlocks 5 specific low-level abilities where YOU uphold safety invariants (e.g., for C FFI or custom data structures):',
        bullets: [
          'Dereference a raw pointer (*const T / *mut T).',
          'Call an unsafe function or C FFI function.',
          'Access or modify a mutable static variable.',
          'Implement an unsafe trait (like Send/Sync).',
          'Access fields of a union.',
        ],
      },
      {
        heading: 'Newtypes & Declarative Macros (`macro_rules!`)',
        body: 'The Newtype pattern (`struct Wrapper(Vec<String>);`) lets you implement external traits on external types cleanly with zero runtime cost. Meanwhile, `macro_rules!` lets you write code that writes Rust code at compile time—like `vec!`.',
        code: `macro_rules! say_twice {
    ($msg:expr) => {
        println!("{}", $msg);
        println!("{}", $msg);
    };
}`,
      },
    ],
    watchOut: {
      title: 'Keep `unsafe` blocks tiny and wrap them in safe APIs',
      body: 'The idiomatic Rust way is to isolate `unsafe` inside a small helper function with clear safety comments (`// SAFETY: ...`), exposing a 100% safe public interface to the rest of your program.',
    },
    playground: {
      title: 'Newtype Pattern, Raw Pointers & Custom `macro_rules!`',
      code: `use std::fmt;

// 1. Newtype wrapper to implement Display for Vec<String>
struct Wrapper(Vec<String>);

impl fmt::Display for Wrapper {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "[{}]", self.0.join(" | "))
    }
}

// 2. Simple declarative macro
macro_rules! make_vec {
    ( $( $x:expr ),* $(,)? ) => {
        {
            let mut temp = Vec::new();
            $( temp.push($x); )*
            temp
        }
    };
}

fn main() {
    let w = Wrapper(make_vec!["unsafe".into(), "traits".into(), "macros".into()]);
    println!("Newtype Display: {w}");

    // 3. Safe creation of raw pointers, dereferenced inside a tiny unsafe block
    let mut num = 41;
    let r = &raw mut num;
    // SAFETY: r points to valid, aligned, exclusively-accessed stack memory num.
    unsafe {
        *r += 1;
        println!("Updated via raw pointer: {}", *r);
    }
}`,
      tryItPrompt:
        'Extend `make_vec!` or add another item to `Wrapper`—notice how the trailing comma `$(,)?` lets you write an optional comma at the end!',
    },
    quiz: [
      {
        id: 'ch20-q1',
        prompt: 'Does an `unsafe { ... }` block disable Rust’s borrow checker for normal references?',
        options: [
          'Yes, all safety checks are turned off inside unsafe blocks',
          'No—the borrow checker still runs; `unsafe` only enables 5 specific low-level operations',
          'Yes, and it disables type checking too',
          'No, `unsafe` only silences compiler warnings',
        ],
        correctIndex: 1,
        explanation:
          'Even inside unsafe blocks, normal references (&T, &mut T) are still borrow-checked. Only the 5 unsafe superpowers (like dereferencing raw pointers) are unlocked.',
      },
      {
        id: 'ch20-q2',
        prompt: 'Why is the Newtype pattern (`struct Meters(f64);`) used in Rust?',
        options: [
          'To add heap allocation to primitive numbers',
          'To provide compile-time type safety (e.g., Meters vs. Feet) and satisfy the orphan rule for trait implementations at zero runtime cost',
          'Because Rust lacks type aliases',
          'To bypass visibility rules',
        ],
        correctIndex: 1,
        explanation:
          'Tuple-struct wrappers are erased at compile time (zero runtime cost) while creating distinct types that can implement external traits.',
      },
      {
        id: 'ch20-q3',
        prompt: 'When are Rust macros (`macro_rules!`) expanded?',
        options: [
          'At runtime using reflection',
          'At compile time before full type checking completes',
          'Only when running `cargo build --release`',
          'By Cargo before Rust parses the file as text search-and-replace',
        ],
        correctIndex: 1,
        explanation:
          'Rust macros operate on syntax tokens during compilation—making them hygienic, type-checked after expansion, and zero-overhead at runtime.',
      },
    ],
  },
  {
    slug: 'ch21-final-project-web-server',
    chapterNumber: 21,
    trackId: 'mastery',
    title: 'Final Project: Multithreaded Web Server',
    subtitle: 'Bringing it all together: HTTP parsing, ThreadPool, worker channels, and graceful Drop.',
    readMinutes: 5,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch21-00-final-project-a-web-server.html',
    bigIdea:
      'Chapter 21 combines everything you learned—structs, traits, closures, smart pointers, channels, and Drop—to build a bounded ThreadPool server that handles concurrent HTTP requests and shuts down cleanly.',
    sections: [
      {
        heading: 'Why a Bounded ThreadPool Beats Spawning Unlimited Threads',
        body: 'Spawning a fresh OS thread per incoming TCP connection leaves your server vulnerable to Denial-of-Service exhaustion. Instead, pre-spawn a fixed pool of N workers listening on a shared `Arc<Mutex<mpsc::Receiver<Job>>>`.',
        code: `type Job = Box<dyn FnOnce() + Send + 'static>;`,
        bullets: [
          'FnOnce() — each request job runs once.',
          'Send — the closure can safely move from the main listener thread to a worker thread.',
          '\'static — the closure owns its data and doesn’t borrow dying stack frames.',
        ],
      },
      {
        heading: 'Graceful Shutdown with `Drop`',
        body: 'When the `ThreadPool` drops, it drops the channel `Sender` first (closing the channel so workers stop blocking on `.recv()`), then calls `.join()` on every worker thread so in-flight requests finish cleanly!',
      },
    ],
    watchOut: {
      title: 'Be careful with `while let Ok(job) = receiver.lock().unwrap().recv()`!',
      body: 'In a `while let` header, the temporary `MutexGuard` stays locked for the ENTIRE loop body—serializing all workers! Always bind `let message = receiver.lock().unwrap().recv();` in a separate `let` statement so the lock drops immediately before running `job()`.',
    },
    playground: {
      title: 'Working Mini ThreadPool with Graceful Drop Shutdown',
      code: `use std::sync::{mpsc, Arc, Mutex};
use std::thread;

type Job = Box<dyn FnOnce() + Send + 'static>;

struct ThreadPool {
    workers: Vec<thread::JoinHandle<()>>,
    sender: Option<mpsc::Sender<Job>>,
}

impl ThreadPool {
    fn new(size: usize) -> Self {
        let (sender, receiver) = mpsc::channel::<Job>();
        let receiver = Arc::new(Mutex::new(receiver));
        let mut workers = Vec::with_capacity(size);

        for id in 0..size {
            let rx = Arc::clone(&receiver);
            workers.push(thread::spawn(move || loop {
                // Separate \`let\` ensures MutexGuard drops BEFORE running job!
                let message = rx.lock().unwrap().recv();
                match message {
                    Ok(job) => {
                        println!("Worker {id} handling request...");
                        job();
                    }
                    Err(_) => {
                        println!("Worker {id} shutting down cleanly.");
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
        drop(self.sender.take()); // Close channel so workers exit
        for worker in self.workers.drain(..) {
            worker.join().unwrap();
        }
    }
}

fn route(request_line: &str) -> (&'static str, &'static str) {
    match request_line {
        "GET / HTTP/1.1" => ("HTTP/1.1 200 OK", "<h1>Welcome to Rust!</h1>"),
        "GET /health HTTP/1.1" => ("HTTP/1.1 200 OK", "ok"),
        _ => ("HTTP/1.1 404 NOT FOUND", "Not Found"),
    }
}

fn main() {
    let pool = ThreadPool::new(2);
    for req in ["GET / HTTP/1.1", "GET /health HTTP/1.1", "GET /missing HTTP/1.1"] {
        pool.execute(move || {
            let (status, body) = route(req);
            println!("  {req} -> {status} ({body})");
        });
    }
    // Pool drops here -> graceful shutdown waits for all jobs!
}`,
      tryItPrompt:
        'Add a new route `"GET /quiz HTTP/1.1"` inside `route()` and dispatch it via `pool.execute(...)`!',
    },
    quiz: [
      {
        id: 'ch21-q1',
        prompt: 'Why is `Job` defined as `Box<dyn FnOnce() + Send + \'static>`?',
        options: [
          'Because threads can only execute boxed integers',
          'Each job closure runs once (`FnOnce`), moves across threads (`Send`), and holds no short-lived stack borrows (`\'static`)',
          'Because `Fn` cannot be used with channels',
          'So the job can run recursively forever',
        ],
        correctIndex: 1,
        explanation:
          'This exact trait-object signature matches `thread::spawn` and guarantees every queued task is safe to transfer and execute on a worker thread.',
      },
      {
        id: 'ch21-q2',
        prompt: 'During `Drop for ThreadPool`, why must we drop `self.sender` BEFORE calling `worker.join()`?',
        options: [
          'Rust refuses to compile otherwise',
          'Dropping the sender closes the channel so workers wake up with `Err` and exit their loop instead of deadlocking forever',
          'It frees twice as much memory',
          'Workers cannot run while a sender exists',
        ],
        correctIndex: 1,
        explanation:
          'If you call join() while sender is still alive, workers stay blocked forever waiting on .recv()—causing a classic shutdown deadlock.',
      },
      {
        id: 'ch21-q3',
        prompt: 'Why should `let message = rx.lock().unwrap().recv();` be a separate statement instead of `while let Ok(job) = rx.lock().unwrap().recv()`?',
        options: [
          '`while let` does not support `Result`',
          'A `let` statement drops the temporary `MutexGuard` at the semicolon so other workers can receive jobs concurrently while `job()` runs',
          '`while let` leaks memory on every loop iteration',
          'There is no difference in locking behavior',
        ],
        correctIndex: 1,
        explanation:
          'In Rust, temporaries in a `while let` expression live until the end of the loop block, which would hold the Mutex lock while executing the job and defeat concurrency!',
      },
    ],
  },
];
