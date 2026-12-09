import type { Lesson } from '../types';

export const realWorldBLessons: Lesson[] = [
  {
    slug: 'ch10-1-generics-monomorphization',
    chapterNumber: 10,
    chapterTitle: 'Generic Types, Traits, and Lifetimes',
    sectionCode: '10.1',
    trackId: 'real-world',
    title: 'Generic Data Types & Zero-Cost Monomorphization',
    subtitle: 'Abstracting over types in functions, structs, enums, and methods with zero runtime overhead.',
    readMinutes: 4,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch10-01-syntax.html',
    bigIdea:
      'Generics let you write one algorithm or data structure (like `Option<T>`, `Vec<T>`, or `Point<T, U>`) that works for any type—and Rust compiles specialized native code for each concrete type you actually use.',
    underTheHood:
      'In Java or Go interfaces, generics often involve boxing or runtime type tables. Rust uses **monomorphization**: if you call `largest::<i32>` and `largest::<char>`, `rustc` literally generates two separate optimized machine-code functions at compile time. You get maximum runtime speed (full inlining + SIMD) at the cost of slightly longer compile times and slightly larger binaries if overused.',
    diagram: 'monomorphization',
    sections: [
      {
        heading: 'Generic Structs & Selective `impl` Blocks',
        body: 'You can define methods available for ALL `Point<T>` inside `impl<T> Point<T>`, AND define specialized methods only for `Point<f64>` inside `impl Point<f64>`!',
        code: `struct Point<T> { x: T, y: T }

impl<T> Point<T> {
    fn x(&self) -> &T { &self.x }
}
impl Point<f64> {
    fn distance_from_origin(&self) -> f64 {
        (self.x.powi(2) + self.y.powi(2)).sqrt()
    }
}`,
      },
      {
        heading: 'Different Generic Parameters on Methods (`mixup`)',
        body: 'A method inside `impl<X1, Y1> Pair<X1, Y1>` can introduce its OWN generic parameters (`fn swap_with<X2, Y2>`) so types can mix cleanly without forcing everything to share one `T`.',
      },
    ],
    comparison: {
      title: 'Using `>` on an Unconstrained Generic `T` (`E0369`)',
      errorCode: 'E0369',
      brokenCode: `fn max_of<T>(a: T, b: T) -> T {
    if a > b { a } else { b } // ERROR: not all T can be compared!
}`,
      compilerMessage: `error[E0369]: binary operation '>' cannot be applied to type 'T'
help: consider restricting type parameter 'T: PartialOrd'`,
      fixedCode: `fn max_of<T: PartialOrd>(a: T, b: T) -> T {
    if a > b { a } else { b }
}`,
      whyItWorks:
        'Unlike C++ templates (which fail with cryptic errors at instantiation time), Rust checks generic bodies immediately against declared trait bounds!',
    },
    watchOut: {
      title: 'Remember `impl<T> Point<T>`, NOT `impl Point<T>`',
      body: 'Putting `<T>` right after `impl` declares `T` as a generic type parameter; omitting it tells Rust to look for a concrete struct literally named `T`.',
    },
    playground: {
      title: 'Generic Structs, Specialized `impl` & Zero-Cost `largest`',
      code: `struct Point<T> {
    x: T,
    y: T,
}

impl<T> Point<T> {
    fn x(&self) -> &T { &self.x }
}

// Only Point<f64> gets this geometry method!
impl Point<f64> {
    fn distance(&self) -> f64 {
        (self.x.powi(2) + self.y.powi(2)).sqrt()
    }
}

fn largest<T: PartialOrd>(list: &[T]) -> &T {
    let mut best = &list[0];
    for item in list {
        if item > best {
            best = item;
        }
    }
    best
}

fn main() {
    let p_int = Point { x: 3, y: 4 };
    let p_float = Point { x: 3.0_f64, y: 4.0_f64 };
    println!("Int x = {}, Float distance = {:.1}", p_int.x(), p_float.distance());

    println!("Largest number: {}", largest(&[12, 99, 45, 7]));
    println!("Largest char:   {}", largest(&['a', 'z', 'm']));
}`,
      tryItPrompt:
        'Try calling `p_int.distance()` inside `main()` to see Rust’s exact message explaining that `distance` exists only for `Point<f64>`.',
    },
    challenge: {
      title: 'Fix the Generic Struct `impl` & Missing Trait Bound',
      goal: 'Fix the `impl` header and add the `PartialOrd` bound on `min_val` so integers and strings both work.',
      brokenCode: `struct Wrapper<T> {
    inner: T,
}

impl Wrapper<T> {
    fn get(&self) -> &T {
        &self.inner
    }
}

fn min_val<T>(a: T, b: T) -> T {
    if a < b { a } else { b }
}

fn main() {
    let w = Wrapper { inner: 42 };
    assert_eq!(*w.get(), 42);
    assert_eq!(min_val(10, 3), 3);
    assert_eq!(min_val("pear", "apple"), "apple");
    println!("Generics work!");
}`,
      hint: 'Change `impl Wrapper<T>` to `impl<T> Wrapper<T>` and `fn min_val<T>` to `fn min_val<T: PartialOrd>`.',
      solutionCode: `struct Wrapper<T> {
    inner: T,
}

impl<T> Wrapper<T> {
    fn get(&self) -> &T {
        &self.inner
    }
}

fn min_val<T: PartialOrd>(a: T, b: T) -> T {
    if a < b { a } else { b }
}

fn main() {
    let w = Wrapper { inner: 42 };
    assert_eq!(*w.get(), 42);
    assert_eq!(min_val(10, 3), 3);
    assert_eq!(min_val("pear", "apple"), "apple");
    println!("Generics work!");
}`,
    },
    quiz: [
      {
        id: 'ch10-1-q1',
        prompt: 'What is monomorphization in Rust?',
        options: [
          'Converting all types into a single `Object` base class at runtime',
          'Generating concrete, type-specific machine code at compile time for each type used with a generic',
          'Restricting a struct to only one field',
          'Running generics on a single CPU thread',
        ],
        correctIndex: 1,
        explanation:
          'Monomorphization gives Rust generics zero runtime overhead by specializing code during compilation.',
      },
      {
        id: 'ch10-1-q2',
        prompt: 'Why does Rust check trait bounds on a generic function’s DEFINITION instead of waiting until someone calls it?',
        options: [
          'Because Rust doesn’t support generic functions across modules',
          'So library authors catch invalid operations immediately and callers get clear trait-bound errors rather than internal template dumps',
          'Because LLVM requires bounds to allocate memory',
          'Only for `Copy` types',
        ],
        correctIndex: 1,
        explanation:
          'Definition-checked generics guarantee that if a generic function compiles, it works for EVERY type satisfying its bounds.',
      },
      {
        id: 'ch10-1-q3',
        prompt: 'If `struct Point<T> { x: T, y: T }`, will `let p = Point { x: 5, y: 4.0 };` compile?',
        options: [
          'Yes, `5` automatically widens to `5.0`',
          'No—both `x` and `y` share the same type parameter `T`, so they must have the same type (use `Point<T, U>` for mixed types)',
          'Yes, `T` becomes a tuple',
          'Only in Rust 2024',
        ],
        correctIndex: 1,
        explanation:
          'A single `<T>` enforces identical types for `x` and `y`; define `Point<T, U>` when fields may have different types.',
      },
      {
        id: 'ch10-1-q4',
        prompt: 'Can you implement a method ONLY for `Point<f64>` while keeping other methods generic for all `Point<T>`?',
        options: [
          'No, all `impl` blocks must match the struct’s generics',
          'Yes—write one `impl<T> Point<T>` block and a separate `impl Point<f64>` block',
          'Only by using `unsafe`',
          'Only inside a trait',
        ],
        correctIndex: 1,
        explanation:
          'Specialized `impl` blocks let you expose type-specific methods cleanly without polluting generic types.',
      },
    ],
  },
  {
    slug: 'ch10-2-traits-bounds',
    chapterNumber: 10,
    chapterTitle: 'Generic Types, Traits, and Lifetimes',
    sectionCode: '10.2',
    trackId: 'real-world',
    title: 'Traits: Shared Behavior, Bounds & the Orphan Rule',
    subtitle: 'Default methods, `impl Trait` vs `where` clauses, blanket impls, and coherence.',
    readMinutes: 5,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch10-02-traits.html',
    bigIdea:
      'Traits are Rust’s answer to interfaces—on steroids. They define shared capabilities (`Display`, `Debug`, `Iterator`, `Clone`), support default methods, and can even be conditionally implemented for whole families of types (blanket impls)!',
    underTheHood:
      'Why does Rust enforce the **Orphan Rule** (you can only implement trait `Tr` for type `Ty` if *either* `Tr` or `Ty` is defined in your crate)? Imagine Crate A and Crate B both implemented `std::fmt::Display` for `Vec<T>` differently—any project using both crates would face an unsolvable ambiguity! The Orphan Rule guarantees **coherence**: across the entire Rust ecosystem, every `(Type, Trait)` pair has at most one implementation.',
    sections: [
      {
        heading: 'Trait Bounds: `impl Trait`, `<T: A + B>`, and `where`',
        body: 'Notice a subtle difference between `fn f(a: &impl Summary, b: &impl Summary)` (allows `a` and `b` to be DIFFERENT concrete types!) and `fn f<T: Summary>(a: &T, b: &T)` (forces `a` and `b` to be the SAME concrete type!). When bounds get long, move them into a readable `where` clause.',
        code: `fn report<T, U>(item: &T, tag: &U) -> String
where
    T: Summary + std::fmt::Debug,
    U: std::fmt::Display,
{
    format!("[{tag}] {}", item.summarize())
}`,
      },
      {
        heading: 'Blanket Implementations',
        body: 'In the standard library, `impl<T: Display> ToString for T` automatically gives EVERY type that implements `Display` a `.to_string()` method for free! You can use the exact same pattern in your own crates.',
      },
    ],
    comparison: {
      title: 'Returning Two Different Concrete Types via `-> impl Trait` (`E0308`)',
      errorCode: 'E0308',
      brokenCode: `fn make_item(is_post: bool) -> impl Summarize {
    if is_post { Post { ... } } else { Tweet { ... } } // ERROR!
}`,
      compilerMessage: `error[E0308]: 'if' and 'else' have incompatible types
note: 'impl Trait' return position must resolve to ONE single concrete type`,
      fixedCode: `fn make_item(is_post: bool) -> Box<dyn Summarize> {
    if is_post { Box::new(Post { ... }) } else { Box::new(Tweet { ... }) }
}`,
      whyItWorks:
        '`-> impl Trait` uses static dispatch and therefore requires a single concrete return type. When returning different types dynamically, reach for `Box<dyn Trait>` (Chapter 18).',
    },
    watchOut: {
      title: 'Traits must be in scope to call their methods!',
      body: 'If you implement `std::io::Write` or a custom `Summary` trait in another module, callers must `use my_mod::Summary;` to call `item.summarize()`—preventing silent method-name collisions between unrelated crates.',
    },
    playground: {
      title: 'Traits with Default Methods, `+` Bounds & `where` Clauses',
      code: `trait Summary {
    fn author(&self) -> &str;

    // Default method calling another trait method!
    fn summarize(&self) -> String {
        format!("(Read more from {}...)", self.author())
    }
}

struct Article {
    title: String,
    writer: String,
}

impl Summary for Article {
    fn author(&self) -> &str { &self.writer }
    fn summarize(&self) -> String {
        format!("'{}' by {}", self.title, self.writer)
    }
}

struct Note {
    writer: String,
}

impl Summary for Note {
    fn author(&self) -> &str { &self.writer }
    // Uses default summarize() automatically!
}

fn print_digest<T>(item: &T)
where
    T: Summary,
{
    println!("Digest: {}", item.summarize());
}

fn main() {
    let a = Article { title: "Traits 101".into(), writer: "Carol".into() };
    let n = Note { writer: "Steve".into() };
    print_digest(&a);
    print_digest(&n);
}`,
      tryItPrompt:
        'Override `summarize` inside `impl Summary for Note` and run again to see your custom implementation replace the default.',
    },
    challenge: {
      title: 'Fix the Missing Trait Bound & Implement `Printable`',
      goal: 'Implement `Printable` for `Badge` and constrain `display_twice` with `Printable` so `main()` compiles and runs.',
      brokenCode: `trait Printable {
    fn label(&self) -> String;
}

struct Badge {
    title: String,
}

fn display_twice<T>(item: &T) -> String {
    let text = item.label();
    format!("{text} | {text}")
}

fn main() {
    let b = Badge { title: String::from("Rust Pro") };
    let out = display_twice(&b);
    assert_eq!(out, "Rust Pro | Rust Pro");
    println!("{out}");
}`,
      hint: 'Add `impl Printable for Badge { fn label(&self) -> String { self.title.clone() } }` and change `fn display_twice<T: Printable>`.',
      solutionCode: `trait Printable {
    fn label(&self) -> String;
}

struct Badge {
    title: String,
}

impl Printable for Badge {
    fn label(&self) -> String {
        self.title.clone()
    }
}

fn display_twice<T: Printable>(item: &T) -> String {
    let text = item.label();
    format!("{text} | {text}")
}

fn main() {
    let b = Badge { title: String::from("Rust Pro") };
    let out = display_twice(&b);
    assert_eq!(out, "Rust Pro | Rust Pro");
    println!("{out}");
}`,
    },
    quiz: [
      {
        id: 'ch10-2-q1',
        prompt: 'What does Rust’s Orphan Rule prevent?',
        options: [
          'Implementing your own trait on `String`',
          'Implementing an external trait (like `std::fmt::Display`) on an external type (like `Vec<T>`)',
          'Implementing a standard library trait (like `Display`) on your own struct',
          'Using default trait methods',
        ],
        correctIndex: 1,
        explanation:
          'At least one of the trait or the type must be local to your crate—guaranteeing two crates can never define conflicting trait impls.',
      },
      {
        id: 'ch10-2-q2',
        prompt: 'How does `fn pair(a: &impl Summary, b: &impl Summary)` differ from `fn pair<T: Summary>(a: &T, b: &T)`?',
        options: [
          'They are 100% identical in all cases',
          'The first allows `a` and `b` to be DIFFERENT types implementing `Summary`, while `<T: Summary>` forces both to be the SAME concrete type',
          'The second uses dynamic dispatch',
          'The first cannot take references',
        ],
        correctIndex: 1,
        explanation:
          'Each `impl Trait` parameter introduces its own independent anonymous generic parameter.',
      },
      {
        id: 'ch10-2-q3',
        prompt: 'Can a function with return type `-> impl Summary` return a `Tweet` in an `if` branch and an `Article` in the `else` branch?',
        options: [
          'Yes, as long as both implement `Summary`',
          'No—`-> impl Trait` requires returning a single concrete type; use `Box<dyn Summary>` for mixed return types',
          'Only if both derive `Debug`',
          'Only in Rust 2024',
        ],
        correctIndex: 1,
        explanation:
          '`impl Trait` in return position hides one concrete type for static dispatch, not dynamic polymorphism across different types.',
      },
      {
        id: 'ch10-2-q4',
        prompt: 'What is a blanket implementation like `impl<T: Display> ToString for T`?',
        options: [
          'An implementation that works only inside tests',
          'A generic trait impl that automatically implements a trait for EVERY type satisfying given bounds',
          'An unsafe override of existing trait methods',
          'A macro generating getters',
        ],
        correctIndex: 1,
        explanation:
          'Blanket impls let the standard library (and your crates) automatically unlock rich methods for every type meeting a trait bound.',
      },
    ],
  },
  {
    slug: 'ch10-3-lifetimes',
    chapterNumber: 10,
    chapterTitle: 'Generic Types, Traits, and Lifetimes',
    sectionCode: '10.3',
    trackId: 'real-world',
    title: 'Validating References with Lifetimes (`\'a`, Elision & `\'static`)',
    subtitle: 'Demystifying lifetime annotations once and for all—how the borrow checker proves zero dangling pointers.',
    readMinutes: 6,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch10-03-lifetime-syntax.html',
    bigIdea:
      'Lifetimes (`\'a`) NEVER change how long data lives. They simply tell the borrow checker **which input reference a returned reference borrows from**, so the compiler can verify the returned reference never outlives its source.',
    underTheHood:
      'When a function takes two references `fn longest(x: &str, y: &str) -> &str`, `rustc` doesn’t inspect the body to figure out whether the return value comes from `x` or `y`—function signatures must stand on their own! Writing `fn longest<\'a>(x: &\'a str, y: &\'a str) -> &\'a str` tells the caller: "`\'a` is the overlapping (shorter) lifetime of `x` and `y`, and the returned slice is guaranteed valid for that region." Meanwhile, Rust’s **3 Lifetime Elision Rules** automatically infer lifetimes for single-input functions and `&self` methods so you rarely have to type `\'a`!',
    diagram: 'lifetime-overlap',
    sections: [
      {
        heading: 'The 3 Lifetime Elision Rules (Why You Rarely Write `\'a`)',
        body: 'Before asking you for annotations, `rustc` applies three deterministic rules in order:',
        bullets: [
          'Rule 1: Every input reference parameter gets its own distinct lifetime parameter (`\'a`, `\'b`, ...).',
          'Rule 2: If there is exactly ONE input lifetime parameter, that lifetime is assigned to ALL output references.',
          'Rule 3: If one of the parameters is `&self` or `&mut self` (a method), the lifetime of `self` is assigned to ALL output references.',
        ],
      },
      {
        heading: 'Lifetimes in Structs & `\'static`',
        body: 'If a struct holds a reference (`struct Excerpt<\'a> { part: &\'a str }`), the annotation guarantees an `Excerpt` instance can NEVER outlive the string slice stored inside `part`. And `\'static` means a reference can live for the entire program duration (like string literals baked into the binary).',
        code: `struct Excerpt<'a> {
    part: &'a str,
}
impl<'a> Excerpt<'a> {
    // Rule 3 infers output lifetime = lifetime of &self!
    fn first_line(&self) -> &str { self.part }
}`,
      },
    ],
    comparison: {
      title: 'Returned Reference Outliving the Shorter Input (`E0597`)',
      errorCode: 'E0597',
      brokenCode: `let s1 = String::from("long string");
let result;
{
    let s2 = String::from("xyz");
    result = longest(&s1, &s2); // borrows s2!
} // <-- s2 DROPPED here!
println!("{result}"); // ERROR: result might point into dead s2!`,
      compilerMessage: `error[E0597]: 's2' does not live long enough
note: borrow later used here -> println!("{result}");`,
      fixedCode: `let s1 = String::from("long string");
{
    let s2 = String::from("xyz");
    let result = longest(&s1, &s2);
    println!("Longest: {result}"); // used while BOTH s1 and s2 live!
}`,
      whyItWorks:
        'Using `result` inside the inner scope (or returning an owned `String` when needed outside) respects the intersection lifetime `\'a`.',
    },
    watchOut: {
      title: 'Don’t slap `\'static` on every lifetime error!',
      body: 'When the compiler mentions `\'static`, it almost never means you should leak memory—usually you meant to return an owned `String` instead of `&str`, or tighten a borrow scope.',
    },
    playground: {
      title: 'Generic Lifetimes in Functions & Structs',
      code: `fn longest<'a>(x: &'a str, y: &'a str) -> &'a str {
    if x.len() >= y.len() { x } else { y }
}

// Only depends on first parameter -> second doesn't need 'a!
fn pick_first<'a>(first: &'a str, _ignored: &str) -> &'a str {
    first
}

struct Highlight<'a> {
    snippet: &'a str,
}

fn main() {
    let outer = String::from("Borrow checker proves safety");
    let chosen;
    {
        let temp = String::from("short");
        let longer = longest(&outer, &temp);
        println!("Inside scope, longer = '{longer}'");

        // pick_first ONLY borrows outer, so chosen outlives temp cleanly!
        chosen = pick_first(&outer, &temp);
    }
    let h = Highlight { snippet: chosen };
    println!("Outside scope, highlight = '{}'", h.snippet);
}`,
      tryItPrompt:
        'Look at `pick_first`: because `_ignored` has its own independent lifetime, `chosen` safely outlives `temp`! Try changing `_ignored: &str` to `_ignored: &\'a str` and hit Run to see the compiler catch the tighter constraint.',
    },
    challenge: {
      title: 'Add the Missing Lifetime Annotations',
      goal: 'Annotate `longer_title` and `Quote` with `\'a` so the code compiles and prints the winning quote.',
      brokenCode: `struct Quote {
    text: &str,
}

fn longer_title(a: &str, b: &str) -> &str {
    if a.len() >= b.len() { a } else { b }
}

fn main() {
    let t1 = String::from("Rust Lifetimes");
    let t2 = String::from("Ownership");
    let best = Quote { text: longer_title(&t1, &t2) };
    assert_eq!(best.text, "Rust Lifetimes");
    println!("Best: {}", best.text);
}`,
      hint: 'Add `<\'a>` to `struct Quote<\'a> { text: &\'a str }` and `fn longer_title<\'a>(a: &\'a str, b: &\'a str) -> &\'a str`.',
      solutionCode: `struct Quote<'a> {
    text: &'a str,
}

fn longer_title<'a>(a: &'a str, b: &'a str) -> &'a str {
    if a.len() >= b.len() { a } else { b }
}

fn main() {
    let t1 = String::from("Rust Lifetimes");
    let t2 = String::from("Ownership");
    let best = Quote { text: longer_title(&t1, &t2) };
    assert_eq!(best.text, "Rust Lifetimes");
    println!("Best: {}", best.text);
}`,
    },
    quiz: [
      {
        id: 'ch10-3-q1',
        prompt: 'What does adding `\'a` to `fn longest<\'a>(x: &\'a str, y: &\'a str) -> &\'a str` actually change at runtime?',
        options: [
          'It extends the shorter string’s lifetime until the end of `main()`',
          'Nothing at runtime—lifetimes are purely compile-time contracts erased completely before machine code generation',
          'It adds reference counting to both slices',
          'It moves both strings to the heap',
        ],
        correctIndex: 1,
        explanation:
          'Lifetimes exist solely for compile-time verification; they have zero runtime representation or cost.',
      },
      {
        id: 'ch10-3-q2',
        prompt: 'Why does `fn first_word(s: &str) -> &str` compile WITHOUT explicit `\'a` annotations?',
        options: [
          'Because `&str` is always `\'static`',
          'Lifetime Elision Rule 2: there is exactly one input reference, so its lifetime is automatically assigned to the output',
          'Because `first_word` clones the string',
          'Because functions returning `&str` never need lifetimes',
        ],
        correctIndex: 1,
        explanation:
          'When there is only one input lifetime, there is zero ambiguity—so the compiler elides `\'a` automatically.',
      },
      {
        id: 'ch10-3-q3',
        prompt: 'What does `struct Excerpt<\'a> { part: &\'a str }` guarantee?',
        options: [
          '`part` is stored in static memory forever',
          'An `Excerpt` instance cannot outlive the string data referenced by `part`',
          '`Excerpt` owns the underlying `String`',
          '`Excerpt` can only hold string literals',
        ],
        correctIndex: 1,
        explanation:
          'Struct lifetime parameters tie the struct’s validity to the data its borrowed fields point to.',
      },
      {
        id: 'ch10-3-q4',
        prompt: 'If a function ALWAYS returns its first argument `x` and never `y`, which signature is MORE flexible for callers?',
        options: [
          '`fn keep_first<\'a>(x: &\'a str, y: &\'a str) -> &\'a str`',
          '`fn keep_first<\'a>(x: &\'a str, y: &str) -> &\'a str`',
          '`fn keep_first(x: &\'static str, y: &\'static str) -> &\'static str`',
          'They have identical caller restrictions',
        ],
        correctIndex: 1,
        explanation:
          'Not tying `y` to `\'a` allows `y` to live in a much shorter inner scope while the returned reference keeps borrowing `x`!',
      },
    ],
  },
  {
    slug: 'ch11-1-automated-testing',
    chapterNumber: 11,
    chapterTitle: 'Writing Automated Tests',
    sectionCode: '11.1',
    trackId: 'real-world',
    title: 'Automated Testing: `#[test]`, Assertions & Test Organization',
    subtitle: 'Unit tests, integration tests in `tests/`, `Result` tests, and `cargo test` flags.',
    readMinutes: 4,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch11-00-testing.html',
    bigIdea:
      'Testing is a first-class feature of `rustc` and Cargo. Place white-box unit tests inside `#[cfg(test)] mod tests` right next to private code, and black-box integration tests inside top-level `tests/*.rs`.',
    underTheHood:
      'When you run `cargo test`, Cargo compiles a special test harness binary that executes all `#[test]` functions in parallel across threads and captures their `stdout` unless a test fails (or you pass `-- --show-output`). Because tests run in parallel by default, shared mutable state or temp files can collide unless you isolate state or pass `-- --test-threads=1`.',
    sections: [
      {
        heading: 'Every Essential Testing Tool in One Glance',
        body: 'Master these built-in attributes and macros to test any Rust crate thoroughly:',
        bullets: [
          '`assert!(cond, "custom msg: {val}")` — fails with formatted context on `false`.',
          '`assert_eq!(left, right)` / `assert_ne!` — requires `PartialEq + Debug` and prints both sides clearly.',
          '`#[should_panic(expected = "substring")]` — ensures a panic happens for the RIGHT reason.',
          '`#[ignore]` — skips slow tests until you run `cargo test -- --ignored`.',
          'Returning `Result<(), String>` from a `#[test]` lets you use `?` inside tests cleanly!',
        ],
      },
      {
        heading: 'Unit Tests vs. Integration Tests (`tests/`)',
        body: 'Every file directly inside `tests/` is compiled as its own external crate importing your library (`use my_crate::...`), verifying your exact public API. Shared helpers belong in `tests/common/mod.rs` so Cargo doesn’t treat them as a standalone test suite.',
      },
    ],
    comparison: {
      title: 'Overly Broad `#[should_panic]` Masking an Unrelated Bug',
      errorCode: 'False Positive',
      brokenCode: `#[test]
#[should_panic] // Passes even if an unrelated index-out-of-bounds panics!
fn rejects_too_large() {
    let _ = Guess::new(200);
}`,
      compilerMessage: `Risk: If Guess::new accidentally panics with "division by zero", the test still passes!`,
      fixedCode: `#[test]
#[should_panic(expected = "less than or equal to 100")]
fn rejects_too_large() {
    let _ = Guess::new(200);
}`,
      whyItWorks:
        'Adding `expected = "..."` verifies that the panic message contains your expected reason, preventing silent false-positive tests.',
    },
    watchOut: {
      title: 'Binary-only crates (`src/main.rs` only) cannot have `tests/` integration tests',
      body: 'Integration tests in `tests/` can only import library crates (`src/lib.rs`). That’s a major reason Chapter 12 puts core logic in `src/lib.rs` and keeps `src/main.rs` tiny!',
    },
    playground: {
      title: 'Assertions, Custom Failure Messages & `Result`-Style Checks',
      code: `#[derive(Debug, PartialEq)]
struct Rect { w: u32, h: u32 }

impl Rect {
    fn can_hold(&self, other: &Rect) -> bool {
        self.w > other.w && self.h > other.h
    }
}

fn check_suite() -> Result<(), String> {
    let big = Rect { w: 10, h: 8 };
    let small = Rect { w: 5, h: 4 };

    assert!(big.can_hold(&small), "Expected {big:?} to hold {small:?}");
    assert!(!small.can_hold(&big));
    assert_eq!(big.w * big.h, 80);

    if big.w == 0 {
        return Err(String::from("width must be positive"));
    }
    Ok(())
}

fn main() {
    check_suite().expect("test suite failed");
    println!("All checks passed cleanly!");
}`,
      tryItPrompt:
        'Change `small` to `Rect { w: 12, h: 4 }` and click Run to see how the custom `assert!` message prints both `{big:?}` and `{small:?}`.',
    },
    challenge: {
      title: 'Fix the Broken Logic Failing the Test Assertions',
      goal: 'Fix the off-by-one bug in `is_valid_score` and derive the missing traits on `Grade` so `assert_eq!` compiles and passes.',
      brokenCode: `struct Grade {
    letter: char,
}

fn is_valid_score(n: i32) -> bool {
    n > 0 && n < 100
}

fn to_grade(score: i32) -> Grade {
    let letter = if score >= 90 { 'A' } else { 'B' };
    Grade { letter }
}

fn main() {
    assert!(is_valid_score(0));
    assert!(is_valid_score(100));
    assert!(!is_valid_score(101));
    assert_eq!(to_grade(95), Grade { letter: 'A' });
    println!("All unit checks passed!");
}`,
      hint: 'Add `#[derive(Debug, PartialEq)]` on `Grade` (required by `assert_eq!`) and change `is_valid_score` to `(0..=100).contains(&n)`.',
      solutionCode: `#[derive(Debug, PartialEq)]
struct Grade {
    letter: char,
}

fn is_valid_score(n: i32) -> bool {
    (0..=100).contains(&n)
}

fn to_grade(score: i32) -> Grade {
    let letter = if score >= 90 { 'A' } else { 'B' };
    Grade { letter }
}

fn main() {
    assert!(is_valid_score(0));
    assert!(is_valid_score(100));
    assert!(!is_valid_score(101));
    assert_eq!(to_grade(95), Grade { letter: 'A' });
    println!("All unit checks passed!");
}`,
    },
    quiz: [
      {
        id: 'ch11-1-q1',
        prompt: 'Which two traits must a custom struct implement to be compared with `assert_eq!(a, b)`?',
        options: [
          '`Copy` and `Display`',
          '`PartialEq` and `Debug`',
          '`Ord` and `Clone`',
          '`Default` and `Send`',
        ],
        correctIndex: 1,
        explanation:
          '`assert_eq!` needs `PartialEq` to check equality (`==`) and `Debug` to print both left and right values if the test fails.',
      },
      {
        id: 'ch11-1-q2',
        prompt: 'In `cargo test -- --show-output`, what does the `--` separator mean?',
        options: [
          'It disables all compiler optimizations',
          'Arguments before `--` go to `cargo test`; arguments after `--` go to the compiled test runner binary',
          'It runs only ignored tests',
          'It skips unit tests',
        ],
        correctIndex: 1,
        explanation:
          'Cargo passes flags after `--` straight to the test binary (like `--show-output`, `--test-threads=1`, or `--ignored`).',
      },
      {
        id: 'ch11-1-q3',
        prompt: 'Why should shared helper code for integration tests live in `tests/common/mod.rs` instead of `tests/common.rs`?',
        options: [
          '`tests/common.rs` fails to compile',
          'Cargo treats every top-level `tests/*.rs` file as a separate test suite, whereas subdirectories like `tests/common/mod.rs` are not run as test binaries',
          'Subdirectories run faster',
          'Only `mod.rs` files can define `pub fn`',
        ],
        correctIndex: 1,
        explanation:
          'Putting shared helpers in `tests/common/mod.rs` prevents Cargo from printing an empty `running 0 tests` suite for `common`.',
      },
      {
        id: 'ch11-1-q4',
        prompt: 'Can you annotate a `Result`-returning test with `#[should_panic]`?',
        options: [
          'Yes, it checks for `Err` automatically',
          'No—for `Result` tests, assert `assert!(value.is_err())` directly instead of using `#[should_panic]`',
          'Only if the error type is `String`',
          'Yes, in Rust 2024',
        ],
        correctIndex: 1,
        explanation:
          '`Result` tests fail by returning `Err`, not by panicking—so use `assert!(res.is_err())` to test expected error paths.',
      },
    ],
  },
  {
    slug: 'ch12-1-cli-minigrep',
    chapterNumber: 12,
    chapterTitle: 'An I/O Project: Building a CLI',
    sectionCode: '12.1',
    trackId: 'real-world',
    title: 'CLI Architecture (`minigrep`): Thin `main.rs`, `lib.rs` & `stderr`',
    subtitle: 'Designing clean, testable Rust CLIs with argument iterators, env vars, and error streams.',
    readMinutes: 4,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch12-00-an-io-project.html',
    bigIdea:
      'Keep `src/main.rs` as a thin shell (parse config, call `lib::run`, write errors to `eprintln!`, exit with code 1). Move all parsing and search logic into `src/lib.rs` where it is modular, reusable, and 100% unit-testable.',
    underTheHood:
      'In Chapter 12, notice how `Config::build(args)` evolves from cloning strings out of `&[String]` to accepting an owned iterator `impl Iterator<Item = String>` (Chapter 13 upgrade!). Taking `std::env::args()` by iterator transfers ownership of each argument `String` directly into `Config` with **zero `.clone()` allocations**!',
    sections: [
      {
        heading: 'Separation of Concerns in a Rust CLI',
        body: 'Follow this battle-tested 3-part blueprint for every CLI you write in Rust:',
        bullets: [
          '`Config::build(args)` — validates CLI args and environment flags (`env::var("IGNORE_CASE").is_ok()`), returning `Result<Config, &\'static str>`.',
          '`run(config) -> Result<(), Box<dyn Error>>` — performs I/O (`fs::read_to_string`) and delegates to pure functions.',
          '`search<\'a>(query: &str, contents: &\'a str) -> Vec<&\'a str>` — pure, zero-I/O function tested via TDD.',
        ],
      },
      {
        heading: 'Standard Output vs. Standard Error (`eprintln!`)',
        body: 'Always send data results to `stdout` (`println!`) and error diagnostics to `stderr` (`eprintln!`). That way `minigrep to poem.txt > matches.txt` saves clean matches to the file while still printing usage errors to the terminal!',
      },
    ],
    comparison: {
      title: 'Mixing Error Messages into `stdout` vs. Separating `stderr`',
      errorCode: 'CLI Design Bug',
      brokenCode: `if let Err(e) = run(config) {
    println!("Application error: {e}"); // Pollutes piped stdout files!
    process::exit(1);
}`,
      compilerMessage: `When user runs: minigrep foo missing.txt > out.txt
out.txt silently gets "Application error: No such file" instead of showing it on screen!`,
      fixedCode: `if let Err(e) = run(config) {
    eprintln!("Application error: {e}"); // Writes cleanly to stderr!
    process::exit(1);
}`,
      whyItWorks:
        '`eprintln!` routes diagnostics to `stderr` (fd 2), keeping `stdout` (fd 1) purely for program output.',
    },
    watchOut: {
      title: 'Remember `args[0]` is the executable path!',
      body: '`std::env::args()` always yields the program’s own binary name first, so call `args.next();` once to skip it before reading the user’s first argument.',
    },
    playground: {
      title: 'Zero-Clone `Config::build` + TDD `search` Engine',
      code: `struct Config {
    query: String,
    ignore_case: bool,
}

impl Config {
    fn build(mut args: impl Iterator<Item = String>, ignore_case: bool) -> Result<Self, &'static str> {
        args.next(); // skip binary name
        let query = args.next().ok_or("Missing search query argument")?;
        Ok(Self { query, ignore_case })
    }
}

fn search<'a>(query: &str, contents: &'a str, ignore_case: bool) -> Vec<&'a str> {
    let needle = if ignore_case { query.to_lowercase() } else { query.to_string() };
    contents
        .lines()
        .filter(|line| {
            if ignore_case {
                line.to_lowercase().contains(&needle)
            } else {
                line.contains(&needle)
            }
        })
        .collect()
}

fn main() {
    let fake_args = ["minigrep", "RuSt"].into_iter().map(String::from);
    let cfg = Config::build(fake_args, true).unwrap();

    let poem = "Rust:\\nsafe, fast, productive.\\nPick three.\\nTrust me.";
    let matches = search(&cfg.query, poem, cfg.ignore_case);
    println!("Matches for '{}' (ignore_case={}): {:?}", cfg.query, cfg.ignore_case, matches);
}`,
      tryItPrompt:
        'Change `ignore_case` from `true` to `false` and query to `"duct"` to test case-sensitive matching.',
    },
    challenge: {
      title: 'Fix `Config::build` Missing-Arg Handling & Lifetime',
      goal: 'Fix `Config::build` to skip `args[0]` and return `Err` when missing, and add the right lifetime on `search_lines`.',
      brokenCode: `struct Config {
    query: String,
}

impl Config {
    fn build(mut args: impl Iterator<Item = String>) -> Result<Self, &'static str> {
        let query = args.next().ok_or("missing query")?;
        Ok(Self { query })
    }
}

fn search_lines(query: &str, contents: &str) -> Vec<&str> {
    contents.lines().filter(|l| l.contains(query)).collect()
}

fn main() {
    let args = ["minigrep", "fast"].into_iter().map(String::from);
    let cfg = Config::build(args).unwrap();
    assert_eq!(cfg.query, "fast");

    let text = "safe\\nfast\\nproductive";
    assert_eq!(search_lines(&cfg.query, text), vec!["fast"]);
    println!("CLI test passed!");
}`,
      hint: 'Call `args.next();` inside `Config::build` to skip `"minigrep"`, and tie the returned slices in `search_lines<\'a>(query: &str, contents: &\'a str) -> Vec<&\'a str>` to `contents`.',
      solutionCode: `struct Config {
    query: String,
}

impl Config {
    fn build(mut args: impl Iterator<Item = String>) -> Result<Self, &'static str> {
        args.next();
        let query = args.next().ok_or("missing query")?;
        Ok(Self { query })
    }
}

fn search_lines<'a>(query: &str, contents: &'a str) -> Vec<&'a str> {
    contents.lines().filter(|l| l.contains(query)).collect()
}

fn main() {
    let args = ["minigrep", "fast"].into_iter().map(String::from);
    let cfg = Config::build(args).unwrap();
    assert_eq!(cfg.query, "fast");

    let text = "safe\\nfast\\nproductive";
    assert_eq!(search_lines(&cfg.query, text), vec!["fast"]);
    println!("CLI test passed!");
}`,
    },
    quiz: [
      {
        id: 'ch12-1-q1',
        prompt: 'Why does `Config::build` accept `impl Iterator<Item = String>` instead of `&[String]`?',
        options: [
          '`&[String]` cannot be indexed in Rust',
          'Taking owned `String` values directly from the iterator avoids unnecessary `.clone()` heap allocations',
          'Iterators automatically read files from disk',
          '`std::env::args()` returns a `HashMap`',
        ],
        correctIndex: 1,
        explanation:
          'Consuming the `args` iterator moves each argument `String` straight into `Config` with zero cloning.',
      },
      {
        id: 'ch12-1-q2',
        prompt: 'What does `std::env::var("IGNORE_CASE").is_ok()` check?',
        options: [
          'Whether `IGNORE_CASE` equals `"true"` specifically',
          'Whether the `IGNORE_CASE` environment variable is set to any valid Unicode value (regardless of its content)',
          'Whether the OS is case-insensitive',
          'Whether command-line args contain `--ignore-case`',
        ],
        correctIndex: 1,
        explanation:
          '`.is_ok()` returns `true` whenever the env var is present, making `IGNORE_CASE=1 cargo run ...` work cleanly.',
      },
      {
        id: 'ch12-1-q3',
        prompt: 'Why should `src/main.rs` delegate core CLI logic to `src/lib.rs`?',
        options: [
          'Because `main.rs` cannot call `std::fs`',
          'Because `lib.rs` functions are cleanly testable via both unit and integration tests without spawning subprocesses',
          'Because Cargo refuses to build without `lib.rs`',
          'To skip borrow checking in `lib.rs`',
        ],
        correctIndex: 1,
        explanation:
          'Keeping `main.rs` minimal makes almost 100% of your program directly unit- and integration-testable.',
      },
      {
        id: 'ch12-1-q4',
        prompt: 'What exit code convention does `std::process::exit(1)` signal to the shell?',
        options: [
          'Normal success',
          'Failure / non-zero error exit so scripts and CI pipelines detect the error',
          'Restart the program automatically',
          'Flush stdout without exiting',
        ],
        correctIndex: 1,
        explanation:
          'Exit code 0 signals success; non-zero codes like 1 tell shells, pipes, and CI tools that the command failed.',
      },
    ],
  },
  {
    slug: 'ch13-1-closures-fn-traits',
    chapterNumber: 13,
    chapterTitle: 'Functional Features: Iterators & Closures',
    sectionCode: '13.1',
    trackId: 'real-world',
    title: 'Closures: Environment Capture & `Fn` / `FnMut` / `FnOnce`',
    subtitle: 'How `rustc` compiles closures into anonymous structs and automatically picks the least-restrictive capture mode.',
    readMinutes: 5,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch13-01-closures.html',
    bigIdea:
      'Closures are anonymous functions that capture variables from their surrounding scope. Under the hood, `rustc` generates a tiny hidden struct holding only the captured references/values—choosing immutable borrow, mutable borrow, or move automatically.',
    underTheHood:
      'Why are there THREE closure traits (`FnOnce`, `FnMut`, `Fn`)? Every closure implements `FnOnce` (callable at least once—even if it moves/consumes captured values). Closures that mutate captured variables without moving them out also implement `FnMut` (callable multiple times via `&mut self`). Closures that only read captured values (or capture nothing) implement all three: `Fn`, `FnMut`, and `FnOnce`! Every closure has its own unique anonymous type, so two identical-looking closures have distinct concrete types unless coerced to a function pointer `fn(...)`.',
    sections: [
      {
        heading: 'How Closures Capture Your Environment',
        body: 'Rust captures variables in the least-restrictive way your closure body needs:',
        bullets: [
          'Read only → captures `&x` (allows other readers simultaneously).',
          'Mutate inside closure → captures `&mut x` (requires exclusive borrow until closure’s last call!).',
          'Consume or `move |...|` → takes ownership of `x` (essential when sending closures to another thread or returning them from a function).',
        ],
      },
      {
        heading: 'Type Inference Locks on First Use',
        body: 'Unlike `fn`, closures infer parameter and return types from the FIRST call site—after that, calling the same closure with a different type is a compile error!',
        code: `let echo = |x| x;
let s = echo(String::from("hi")); // locks echo to String -> String
// let n = echo(5);               // ERROR: expected String, found integer!`,
      },
    ],
    comparison: {
      title: 'Mutating While an `FnMut` Closure Holds `&mut` (`E0502`)',
      errorCode: 'E0502',
      brokenCode: `let mut list = vec![1, 2];
let mut push_it = || list.push(3); // captures &mut list!
println!("{list:?}");              // ERROR: list is mutably borrowed by push_it
push_it();`,
      compilerMessage: `error[E0502]: cannot borrow 'list' as immutable because it is also borrowed as mutable`,
      fixedCode: `let mut list = vec![1, 2];
let mut push_it = || list.push(3);
push_it();                         // last use of push_it -> &mut borrow ends!
println!("{list:?}");`,
      whyItWorks:
        'Just like regular references under NLL, once `push_it()` finishes its final call, its `&mut list` capture ends and reading `list` is safe again.',
    },
    watchOut: {
      title: '`move` does NOT automatically make a closure `FnOnce`!',
      body: 'A `move || println!("{name}")` closure *owns* `name`, yet only *reads* it when called—so it STILL implements `Fn` and can be called many times! What makes a closure strictly `FnOnce` is moving a captured value *out* of the closure body (like `drop(name)`).',
    },
    playground: {
      title: 'Comparing `Fn`, `FnMut`, and `FnOnce` in Action',
      code: `fn call_twice<F: FnMut()>(mut f: F) {
    f();
    f();
}

fn run_once<F: FnOnce() -> String>(f: F) -> String {
    f()
}

fn main() {
    // 1. FnMut: mutates captured counter
    let mut hits = 0;
    call_twice(|| {
        hits += 1;
        println!("Hit #{hits}");
    });
    println!("Total hits = {hits}");

    // 2. FnOnce: moves owned String OUT of the closure
    let secret = String::from("one-time-token");
    let consumed = run_once(move || secret);
    println!("Consumed once: {consumed}");
}`,
      tryItPrompt:
        'Try passing `move || secret` to `call_twice` instead of `run_once` and read why `rustc` tells you it only implements `FnOnce`!',
    },
    challenge: {
      title: 'Fix the Closure Trait Bound & Borrow Timing',
      goal: 'Change `apply_three_times` to accept `FnMut` and fix the borrow timing in `main` so `total == 15`.',
      brokenCode: `fn apply_three_times<F: Fn(i32)>(f: F) {
    for n in [2, 5, 8] {
        f(n);
    }
}

fn main() {
    let mut total = 0;
    let mut add = |x| total += x;
    println!("Starting total: {total}");
    apply_three_times(add);
    assert_eq!(total, 15);
    println!("Final total: {total}");
}`,
      hint: '`add` mutates `total`, so `apply_three_times` must take `mut f: F` with `F: FnMut(i32)`, and print `"Starting total"` BEFORE defining `add` (or remove the premature print).',
      solutionCode: `fn apply_three_times<F: FnMut(i32)>(mut f: F) {
    for n in [2, 5, 8] {
        f(n);
    }
}

fn main() {
    let mut total = 0;
    println!("Starting total: {total}");
    let add = |x| total += x;
    apply_three_times(add);
    assert_eq!(total, 15);
    println!("Final total: {total}");
}`,
    },
    quiz: [
      {
        id: 'ch13-1-q1',
        prompt: 'What determines whether a closure implements `Fn`, `FnMut`, or only `FnOnce`?',
        options: [
          'Whether you write the `move` keyword before `||`',
          'What the closure BODY does with its captured values (reads only -> `Fn`, mutates -> `FnMut`, moves out -> `FnOnce`)',
          'How many parameters the closure takes',
          'Whether the closure returns `()`',
        ],
        correctIndex: 1,
        explanation:
          'The `Fn*` traits reflect how the closure *uses* captured values when called, not merely whether `move` transferred ownership into it.',
      },
      {
        id: 'ch13-1-q2',
        prompt: 'Which `Fn` trait is the MOST permissive bound to accept in a function that only calls the callback once (like `Option::unwrap_or_else`)?',
        options: ['`Fn`', '`FnMut`', '`FnOnce`', '`fn()` function pointer'],
        correctIndex: 2,
        explanation:
          'Every closure (including `Fn` and `FnMut`) implements `FnOnce`, so accepting `FnOnce` allows callers to pass the widest possible variety of closures.',
      },
      {
        id: 'ch13-1-q3',
        prompt: 'Why does `let id = |x| x; id(1); id("hi");` fail to compile?',
        options: [
          'Closures cannot return their input',
          'Closures are not generic—the first call `id(1)` locks `id`’s concrete type to integers',
          'Closures cannot take `&str`',
          'You forgot `mut` on `id`',
        ],
        correctIndex: 1,
        explanation:
          'A closure infers one concrete type per parameter from its first usage; write a generic `fn id<T>(x: T) -> T` when you need polymorphism.',
      },
      {
        id: 'ch13-1-q4',
        prompt: 'How are closures represented in memory at runtime?',
        options: [
          'Always heap-allocated like JavaScript functions',
          'As a zero-overhead compiler-generated stack struct containing only the captured variables/references',
          'As a hash map of variable names',
          'As a dynamic `Box<dyn Any>`',
        ],
        correctIndex: 1,
        explanation:
          'Closures compile to plain stack structs with inlined call methods—carrying zero heap allocation unless you explicitly box them.',
      },
    ],
  },
  {
    slug: 'ch13-2-iterators-zero-cost',
    chapterNumber: 13,
    chapterTitle: 'Functional Features: Iterators & Closures',
    sectionCode: '13.2',
    trackId: 'real-world',
    title: 'Lazy Iterators, Adapters & Zero-Cost Pipelines',
    subtitle: 'The `Iterator` trait, `.iter()` vs `.into_iter()`, lazy evaluation, and why chains beat hand-written loops.',
    readMinutes: 5,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch13-02-iterators.html',
    bigIdea:
      'Every Rust iterator implements one tiny trait method: `fn next(&mut self) -> Option<Self::Item>`. Adapters like `.map()`, `.filter()`, and `.zip()` are **lazy** zero-allocation wrappers that LLVM fuses into tight, bounds-check-free machine loops.',
    underTheHood:
      'In Python or JavaScript, `arr.filter(...).map(...)` allocates a brand-new intermediate array at every single step. In Rust, `v.iter().filter(...).map(...).sum()` allocates **ZERO intermediate vectors**! Each `.next()` call pulls a single item straight through the fused pipeline—and LLVM inlines every closure and unrolls the loop, often running *faster* than a manual `for i in 0..v.len()` loop (which still pays bounds checks).',
    sections: [
      {
        heading: 'The 3 Iteration Methods You Must Know',
        body: 'Always pick the right ownership mode at the start of a pipeline:',
        bullets: [
          '`v.iter()` — borrows elements immutably (`Item = &T`); `v` stays intact.',
          '`v.iter_mut()` — borrows elements mutably (`Item = &mut T`); mutates `v` in place.',
          '`v.into_iter()` — **consumes** `v` and yields owned values (`Item = T`); great when transforming and moving elements without cloning.',
        ],
      },
      {
        heading: 'Building Your Own Custom `Iterator`',
        body: 'Implementing just `type Item` and `fn next(&mut self)` immediately unlocks over **70 free methods** from the standard library (`.zip()`, `.skip()`, `.take()`, `.fold()`, `.enumerate()`, `.sum()`, `.collect()`).',
        code: `struct Countdown(u32);
impl Iterator for Countdown {
    type Item = u32;
    fn next(&mut self) -> Option<u32> {
        if self.0 == 0 { None } else { let cur = self.0; self.0 -= 1; Some(cur) }
    }
}`,
      },
    ],
    comparison: {
      title: 'Forgetting a Consumer on a Lazy Iterator (Compiler Warning)',
      errorCode: 'unused_must_use',
      brokenCode: `let nums = vec![1, 2, 3];
nums.iter().map(|x| x * 2); // WARNING: does NOTHING at runtime!`,
      compilerMessage: `warning: unused 'Map' that must be used
note: iterators are lazy and do nothing unless consumed`,
      fixedCode: `let nums = vec![1, 2, 3];
let doubled: Vec<i32> = nums.iter().map(|x| x * 2).collect();`,
      whyItWorks:
        'Calling a consuming adapter (`.collect()`, `.sum()`, `.count()`, `.for_each()`) actually drives `.next()` until the iterator finishes.',
    },
    watchOut: {
      title: '`.collect()` needs a target type hint',
      body: 'Because `.collect()` can build a `Vec`, `HashSet`, `String`, or even `Result<Vec<T>, E>`, specify the type via `let out: Vec<_> = ...collect();` or turbofish `.collect::<Vec<_>>()`.',
    },
    playground: {
      title: 'Custom Iterator + Fused Zero-Allocation Pipeline',
      code: `struct Fib {
    curr: u64,
    next: u64,
}

impl Fib {
    fn new() -> Self { Self { curr: 0, next: 1 } }
}

impl Iterator for Fib {
    type Item = u64;
    fn next(&mut self) -> Option<u64> {
        let val = self.curr;
        let new_next = self.curr + self.next;
        self.curr = self.next;
        self.next = new_next;
        Some(val)
    }
}

fn main() {
    // Infinite iterator -> cleanly bounded lazily with .take()!
    let even_fibs: Vec<u64> = Fib::new()
        .take(12)
        .filter(|n| n % 2 == 0)
        .collect();

    println!("Even Fibonacci numbers (first 12 terms): {even_fibs:?}");
    println!("Sum: {}", even_fibs.iter().sum::<u64>());
}`,
      tryItPrompt:
        'Use `.skip(2).take(5)` on `Fib::new()` and chain `.zip(1..)` to pair each term with its 1-based position!',
    },
    challenge: {
      title: 'Fix the Lazy Pipeline & `.collect()` Type',
      goal: 'Consume the iterator pipeline properly to collect squared even numbers from `1..=6` into `[4, 16, 36]`.',
      brokenCode: `fn main() {
    let nums = vec![1, 2, 3, 4, 5, 6];
    let result = nums
        .iter()
        .filter(|x| x % 2 == 0)
        .map(|x| x * x);

    assert_eq!(result, vec![4, 16, 36]);
    println!("Squared evens: {result:?}");
}`,
      hint: 'In `.filter(|&&x| x % 2 == 0)` (or use `.into_iter()`), dereference properly and add `.collect::<Vec<i32>>()` at the end!',
      solutionCode: `fn main() {
    let nums = vec![1, 2, 3, 4, 5, 6];
    let result: Vec<i32> = nums
        .into_iter()
        .filter(|x| x % 2 == 0)
        .map(|x| x * x)
        .collect();

    assert_eq!(result, vec![4, 16, 36]);
    println!("Squared evens: {result:?}");
}`,
    },
    quiz: [
      {
        id: 'ch13-2-q1',
        prompt: 'How many intermediate `Vec` allocations does `v.iter().filter(|x| **x > 0).map(|x| x * 2).sum::<i32>()` make?',
        options: ['Two (one for `filter`, one for `map`)', 'One', 'Zero—adapters pull elements lazily without allocating intermediate collections', 'One per element'],
        correctIndex: 2,
        explanation:
          'Rust iterator adapters are lazy structs composed at compile time, performing zero heap allocations.',
      },
      {
        id: 'ch13-2-q2',
        prompt: 'What is the ONLY required method you must write when implementing `std::iter::Iterator`?',
        options: ['`collect`', '`next(&mut self) -> Option<Self::Item>`', '`into_iter`', '`len`'],
        correctIndex: 1,
        explanation:
          'All other 70+ iterator methods have default implementations built directly on top of `next()`.',
      },
      {
        id: 'ch13-2-q3',
        prompt: 'What does `for item in my_vec` (without `&`) call under the hood?',
        options: [
          '`my_vec.iter()` (borrows)',
          '`my_vec.into_iter()` (takes ownership and moves elements out of `my_vec`)',
          '`my_vec.clone()`',
          '`my_vec.iter_mut()`',
        ],
        correctIndex: 1,
        explanation:
          'Iterating a collection by value calls `.into_iter()`, consuming `my_vec`. Write `for item in &my_vec` when you want to keep `my_vec` afterward.',
      },
      {
        id: 'ch13-2-q4',
        prompt: 'Why can an infinite iterator (like `Fib::new()` or `0..`) safely be used with `.take(10).collect()`?',
        options: [
          'Rust caps all iterators at 1,000 elements',
          'Because iterators are lazy—`.take(10)` only calls `.next()` 10 times and then returns `None`',
          'Because `collect` runs in a background thread with a timeout',
          'Only in debug builds',
        ],
        correctIndex: 1,
        explanation:
          'Pull-based laziness means elements are computed on demand; `.take(10)` stops asking after 10 items.',
      },
    ],
  },
];
