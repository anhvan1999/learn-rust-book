import type { Lesson } from '../types';

export const foundationsBLessons: Lesson[] = [
  {
    slug: 'ch04-1-what-is-ownership',
    chapterNumber: 4,
    chapterTitle: 'Understanding Ownership',
    sectionCode: '4.1',
    trackId: 'foundations',
    title: 'What Is Ownership? Stack, Heap, Move & Copy',
    subtitle: 'How Rust guarantees zero memory leaks and zero double-frees without a garbage collector.',
    readMinutes: 6,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch04-01-what-is-ownership.html',
    bigIdea:
      'Every value in Rust has one owner. When that owner leaves scope, Rust inserts an automatic `drop()` call to free its resources deterministically—no manual `free()`, no garbage-collector pauses.',
    underTheHood:
      'A `String` consists of a 24-byte stack header (`ptr`, `len`, `capacity`) pointing to a heap buffer of UTF-8 bytes. When you write `let s2 = s1;`, Rust copies only those 24 stack bytes and marks `s1` as **moved** at compile time. Why? If both `s1` and `s2` stayed valid, both would call `drop()` on the same heap pointer at scope exit—a catastrophic **double-free** vulnerability! Meanwhile, plain stack types with no heap resources (`i32`, `bool`, `f64`, `char`, tuples of `Copy` types) implement the `Copy` trait, so assigning them simply duplicates their stack bits cheaply.',
    diagram: 'stack-heap-move',
    sections: [
      {
        heading: 'The 3 Ownership Laws',
        body: 'Memorize these three rules—nearly every borrow-checker message in Rust traces back to them:',
        bullets: [
          'Each value in Rust has a single owner.',
          'There can only be one owner at a time.',
          'When the owner goes out of scope, the value is automatically dropped (freed in reverse order of creation).',
        ],
      },
      {
        heading: 'Move vs. Copy vs. Clone',
        body: 'Passing a non-`Copy` value (like `String` or `Vec<T>`) to a function ALSO moves ownership into the function’s parameter! If you genuinely need two independent heap buffers, call `.clone()` explicitly so expensive heap copies are always visible in your code.',
        code: `let a = 10;
let b = a;             // i32 is Copy -> both a and b remain valid!

let s1 = String::from("rust");
let s2 = s1.clone();   // explicit deep copy -> both s1 and s2 own separate buffers`,
      },
    ],
    comparison: {
      title: 'Use After Move (`E0382`)',
      errorCode: 'E0382',
      brokenCode: `fn consume(s: String) {
    println!("Consumed: {s}");
}
fn main() {
    let name = String::from("Ferris");
    consume(name);
    println!("Still here? {name}"); // ERROR!
}`,
      compilerMessage: `error[E0382]: borrow of moved value: 'name'
note: move occurs because 'name' has type 'String', which does not implement 'Copy'`,
      fixedCode: `fn inspect(s: &str) {
    println!("Inspected: {s}");
}
fn main() {
    let name = String::from("Ferris");
    inspect(&name);
    println!("Still here! {name}");
}`,
      whyItWorks:
        'Borrowing via `&str` lets `inspect` read the string without taking ownership, or you can call `consume(name.clone())` if the callee truly needs its own owned `String`.',
    },
    watchOut: {
      title: 'Copy and Drop are mutually exclusive',
      body: 'Rust forbids any type that implements `Drop` (owns a heap buffer, file handle, or socket) from also implementing `Copy`. That’s why `String` can never accidentally perform hidden deep copies on assignment.',
    },
    playground: {
      title: 'Stack Copy vs. Heap Move & Explicit Clone',
      code: `fn take_ownership(text: String) {
    println!("Owned inside function: {text}");
    // text is dropped right here!
}

fn main() {
    // Copy type on stack
    let x = 42;
    let y = x;
    println!("Copy integers: x={x}, y={y}");

    // Move type on heap
    let s1 = String::from("ownership");
    let s2 = s1.clone(); // explicit deep heap copy
    take_ownership(s1);  // s1 moved & dropped inside take_ownership
    println!("s2 is still alive: {s2}");
}`,
      tryItPrompt:
        'Try adding `println!("{s1}");` right after `take_ownership(s1);` and hit Run to inspect the full `E0382` diagnostic.',
    },
    challenge: {
      title: 'Fix the Double-Use Move Error',
      goal: 'Fix the ownership move bug so both `greeting` and `loud` are printed and the assertion passes.',
      brokenCode: `fn make_loud(mut s: String) -> String {
    s.push_str("!!!");
    s
}

fn main() {
    let greeting = String::from("hello rust");
    let loud = make_loud(greeting);
    assert_eq!(greeting, "hello rust");
    assert_eq!(loud, "hello rust!!!");
    println!("{greeting} -> {loud}");
}`,
      hint: 'Since `make_loud` needs its own owned `String` to mutate and return, pass `greeting.clone()` so `greeting` stays valid!',
      solutionCode: `fn make_loud(mut s: String) -> String {
    s.push_str("!!!");
    s
}

fn main() {
    let greeting = String::from("hello rust");
    let loud = make_loud(greeting.clone());
    assert_eq!(greeting, "hello rust");
    assert_eq!(loud, "hello rust!!!");
    println!("{greeting} -> {loud}");
}`,
    },
    quiz: [
      {
        id: 'ch04-1-q1',
        prompt: 'What actually happens in memory during `let s2 = s1;` where `s1` is a `String`?',
        options: [
          'The heap characters are copied to a second buffer',
          'Only the stack header (`ptr`, `len`, `cap`) is copied and `s1` is marked invalid at compile time',
          'A reference count is incremented atomically',
          'Both `s1` and `s2` remain valid until runtime GC runs',
        ],
        correctIndex: 1,
        explanation:
          'A move is a shallow stack copy plus compile-time invalidation of the source binding—O(1) cost and zero risk of double-free.',
      },
      {
        id: 'ch04-1-q2',
        prompt: 'Which of these types implements the `Copy` trait?',
        options: [
          '`String`',
          '`Vec<i32>`',
          '`(i32, bool, char)`',
          '`(i32, String)`',
        ],
        correctIndex: 2,
        explanation:
          'A tuple implements `Copy` if and only if every element inside it implements `Copy`. `(i32, String)` is NOT `Copy` because `String` owns heap data.',
      },
      {
        id: 'ch04-1-q3',
        prompt: 'When does Rust free the heap memory owned by a local `String` variable?',
        options: [
          'During the next garbage collection sweep',
          'Deterministically when the variable that owns it goes out of scope (via `Drop`)',
          'Only when you manually call `free(s)`',
          'When the entire program exits',
        ],
        correctIndex: 1,
        explanation:
          'Rust inserts `drop()` automatically at the closing brace `}` of the owner’s scope—deterministic RAII cleanup.',
      },
      {
        id: 'ch04-1-q4',
        prompt: 'Why does passing `s: String` by value to `fn print_it(s: String)` stop the caller from using `s` afterward?',
        options: [
          'Functions always clear their arguments to zero',
          'Passing a non-Copy type by value moves ownership into the function parameter, which drops when the function returns',
          'Because `String` is immutable',
          'Because `println!` consumes the stack frame',
        ],
        correctIndex: 1,
        explanation:
          'Function arguments follow the exact same move semantics as `let` assignments. Pass `&str` or `&String` when you only want to lend access.',
      },
    ],
  },
  {
    slug: 'ch04-2-borrowing-nll',
    chapterNumber: 4,
    chapterTitle: 'Understanding Ownership',
    sectionCode: '4.2',
    trackId: 'foundations',
    title: 'References, Borrowing & Non-Lexical Lifetimes',
    subtitle: 'Aliasing XOR Mutability, preventing data races at compile time, and how NLL makes borrowing natural.',
    readMinutes: 6,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch04-02-references-and-borrowing.html',
    bigIdea:
      'Borrowing lets you use a value without taking ownership. Rust’s golden safety rule is **Aliasing XOR Mutability**: at any point in time, you can have many readers (`&T`) OR one exclusive writer (`&mut T`), never both overlapping.',
    underTheHood:
      'Think about what causes a data race or iterator invalidation in C++/Java/Python: one piece of code reads a pointer while another mutates or reallocates the underlying data. By outlawing simultaneous shared + mutable references *at compile time*, Rust prevents both single-threaded aliasing bugs and multi-threaded data races with the exact same rule! Thanks to **Non-Lexical Lifetimes (NLL)**, a borrow ends at its **last point of use**—not at the closing `}` brace—making sequential read-then-write code effortless.',
    diagram: 'borrow-nll',
    sections: [
      {
        heading: 'Shared (`&T`) vs. Exclusive (`&mut T`) Borrows',
        body: 'Thinking of `&T` as a **shared reference** and `&mut T` as an **exclusive reference** makes Rust click much faster than "immutable vs mutable":',
        bullets: [
          'Many `&T` references can coexist freely because nobody is changing the data underneath them.',
          'An `&mut T` guarantees you are the ONLY active handle to that data right now—so mutation is 100% safe.',
          'Rust forbids returning a reference to a local variable (`fn dangle() -> &String`), eliminating dangling pointers forever.',
        ],
      },
      {
        heading: 'How Non-Lexical Lifetimes (NLL) Work',
        body: 'In early Rust, borrows lasted until the end of the `{}` block. Today’s borrow checker tracks the exact control-flow graph: the moment your last read of `r1` finishes, you are immediately free to take `&mut s` on the very next line!',
        code: `let mut s = String::from("hello");
let r1 = &s;
let r2 = &s;
println!("{r1} and {r2}"); // <-- last use of r1 and r2!

let r3 = &mut s;           // 100% legal thanks to NLL!
r3.push_str(", world");`,
      },
    ],
    comparison: {
      title: 'Overlapping Shared and Mutable Borrows (`E0502`)',
      errorCode: 'E0502',
      brokenCode: `fn main() {
    let mut s = String::from("hello");
    let r1 = &s;
    let r2 = &mut s; // ERROR: s is still borrowed by r1!
    println!("{r1} / {r2}");
}`,
      compilerMessage: `error[E0502]: cannot borrow 's' as mutable because it is also borrowed as immutable
note: immutable borrow later used here -> println!("{r1} / {r2}");`,
      fixedCode: `fn main() {
    let mut s = String::from("hello");
    let r1 = &s;
    println!("Before: {r1}"); // r1 ends here

    let r2 = &mut s;
    r2.push_str("!");
    println!("After:  {r2}");
}`,
      whyItWorks:
        'Finishing all uses of `r1` before creating `r2 = &mut s` keeps the read and write regions disjoint, satisfying Aliasing XOR Mutability.',
    },
    watchOut: {
      title: 'A reference can never outlive the data it points to',
      body: 'If you try to return `&local_string` from a function, `local_string` is dropped at the closing brace, leaving a dangling pointer. Return the owned `String` directly instead—moves are cheap!',
    },
    playground: {
      title: 'NLL Borrow Regions & Mutating Through `&mut`',
      code: `fn append_tag(target: &mut String, tag: &str) {
    target.push_str(" [");
    target.push_str(tag);
    target.push(']');
}

fn main() {
    let mut title = String::from("Rust Borrowing");

    // Multiple shared readers at once
    let view_a = &title;
    let view_b = &title;
    println!("Readers see: '{view_a}' | len={}", view_b.len());
    // Both shared borrows end right here!

    // Exclusive mutable borrow is now safe
    append_tag(&mut title, "NLL");
    println!("Updated title: {title}");
}`,
      tryItPrompt:
        'Try moving `println!("Readers see: {view_a}");` AFTER `append_tag(&mut title, "NLL");` and read the exact `E0502` borrow-checker explanation.',
    },
    challenge: {
      title: 'Fix the Borrow Conflict & Dangling Reference',
      goal: 'Fix `make_badge` (return an owned `String`) and reorder the borrows in `main` so the code compiles and asserts cleanly.',
      brokenCode: `fn make_badge(name: &str) -> &String {
    let badge = format!("Rustacean: {name}");
    &badge
}

fn main() {
    let mut badge = make_badge("Ada");
    let preview = &badge;
    badge.push_str(" ★");
    println!("Preview: {preview}");
    assert_eq!(badge, "Rustacean: Ada ★");
}`,
      hint: 'Return `String` (not `&String`) from `make_badge`, and print `preview` BEFORE mutating `badge` with `.push_str()`.',
      solutionCode: `fn make_badge(name: &str) -> String {
    let badge = format!("Rustacean: {name}");
    badge
}

fn main() {
    let mut badge = make_badge("Ada");
    let preview = &badge;
    println!("Preview: {preview}");
    badge.push_str(" ★");
    assert_eq!(badge, "Rustacean: Ada ★");
}`,
    },
    quiz: [
      {
        id: 'ch04-2-q1',
        prompt: 'Why does the following code COMPILE in modern Rust (thanks to Non-Lexical Lifetimes)?',
        code: `let mut s = String::from("hi");
let r = &s;
println!("{r}");
s.push('!');`,
        options: [
          'Because `String::push` doesn’t need `&mut self`',
          'Because the borrow `r` ends at its last use (`println!`), before `s.push` takes `&mut s`',
          'Because `println!` takes ownership of `r`',
          'It does NOT compile',
        ],
        correctIndex: 1,
        explanation:
          'Under NLL, `r` is never used after `println!`, so the shared borrow ends before the mutable borrow for `s.push(\'!\')` begins.',
      },
      {
        id: 'ch04-2-q2',
        prompt: 'Which set of simultaneous references to the same variable violates Rust’s borrow rules?',
        options: [
          'Four immutable references `&s`',
          'One mutable reference `&mut s` alone',
          'One immutable reference `&s` and one mutable reference `&mut s` used across the same lines',
          'Zero references',
        ],
        correctIndex: 2,
        explanation:
          'Aliasing XOR Mutability forbids having an active reader while a writer can modify or reallocate the underlying data.',
      },
      {
        id: 'ch04-2-q3',
        prompt: 'Why is `fn dangle() -> &String { let s = String::from("hi"); &s }` rejected by the compiler?',
        options: [
          'Because `String::from` cannot be called inside helper functions',
          'Because `s` is dropped when `dangle` returns, so `&s` would point to freed stack/heap memory',
          'Because functions cannot return references',
          'Because `s` is not marked `mut`',
        ],
        correctIndex: 1,
        explanation:
          'Rust’s lifetime checker guarantees references can never dangle. Return `String` by value to transfer ownership out cleanly.',
      },
      {
        id: 'ch04-2-q4',
        prompt: 'Does creating a reference `let r = &s;` move ownership of `s`?',
        options: [
          'Yes, `s` becomes invalid',
          'No—`s` remains the owner, and `r` merely borrows read access temporarily',
          'Yes, unless `s` implements `Copy`',
          'Only if `r` is passed to another function',
        ],
        correctIndex: 1,
        explanation:
          'References never own the data they point to; when `r` goes out of scope, nothing is dropped.',
      },
    ],
  },
  {
    slug: 'ch04-3-slices-fat-pointers',
    chapterNumber: 4,
    chapterTitle: 'Understanding Ownership',
    sectionCode: '4.3',
    trackId: 'foundations',
    title: 'Slices (`&str`, `&[T]`) & Fat Pointers',
    subtitle: 'Borrowing contiguous views into strings and arrays with zero allocation and total safety.',
    readMinutes: 5,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch04-03-slices.html',
    bigIdea:
      'A slice (`&str` or `&[T]`) is a lightweight 2-word "fat pointer" `(ptr, len)` borrowing a window into an existing `String`, `Vec<T>`, or array. Because the compiler ties the slice to its owner, the underlying data can never silently change out from under you.',
    underTheHood:
      'Suppose you stored a raw byte index `let end = 5;` for the first word of a `String`, then called `s.clear()`. That index `5` is now stale and completely out of sync with `s`! Returning a slice `&s[..5]` instead binds the borrow directly to `s` in the type system: calling `s.clear()` while the slice is still alive becomes a **compile-time error**! String literals like `"hello"` are also `&\'static str` slices pointing directly into the binary’s read-only data segment.',
    diagram: 'slice-fat-pointer',
    sections: [
      {
        heading: 'Why `&str` Beats `&String` (and `&[T]` Beats `&Vec<T>`)',
        body: 'Thanks to deref coercion, a function accepting `&str` seamlessly accepts `&String`, string slices (`&s[0..4]`), AND string literals (`"hi"`). Similarly, `&[i32]` accepts `&Vec<i32>`, `&[i32; 5]`, and sub-slices!',
        code: `fn first_word(s: &str) -> &str {
    match s.find(' ') {
        Some(idx) => &s[..idx],
        None => s,
    }
}`,
      },
      {
        heading: 'Array & Vector Slices (`&[T]`)',
        body: 'Slices aren’t just for text! `&nums[1..4]` creates a zero-copy view over elements 1, 2, and 3 of any array or `Vec`.',
        bullets: [
          '`&s[..n]` starts at index 0; `&s[n..]` goes to the end; `&s[..]` borrows the entire range.',
          'String slice indices MUST fall on valid UTF-8 character boundaries (never mid-emoji or mid-accent).',
        ],
      },
    ],
    comparison: {
      title: 'Stale Index Bug vs. Compiler-Checked Slice Borrow',
      errorCode: 'E0502',
      brokenCode: `let mut s = String::from("hello world");
let word = &s[..5];
s.clear(); // ERROR: cannot mutate s while slice \`word\` borrows it!
println!("word = {word}");`,
      compilerMessage: `error[E0502]: cannot borrow 's' as mutable because it is also borrowed as immutable`,
      fixedCode: `let mut s = String::from("hello world");
let word = &s[..5];
println!("word = {word}"); // slice borrow finishes here
s.clear();                 // safe to clear now!`,
      whyItWorks:
        'Using `&str` instead of a bare `usize` turns a sneaky runtime bug (stale index after `clear()`) into an impossible compile-time error.',
    },
    watchOut: {
      title: 'Slicing inside a multi-byte UTF-8 character panics!',
      body: '`"🦀"` is 4 bytes long, so `&"🦀"[0..1]` panics at runtime because byte 1 is in the middle of the character. Always find boundaries using `.find()`, `.char_indices()`, or `.split()`.',
    },
    playground: {
      title: 'Zero-Copy `&str` and `&[i32]` Slices',
      code: `fn first_word(s: &str) -> &str {
    match s.find(' ') {
        Some(idx) => &s[..idx],
        None => s,
    }
}

fn sum_slice(nums: &[i32]) -> i32 {
    nums.iter().sum()
}

fn main() {
    let owned = String::from("fearless concurrency");
    let literal = "zero cost abstractions";

    // One function works for both &String and &str literals!
    println!("From String:  {}", first_word(&owned));
    println!("From literal: {}", first_word(literal));

    let data = [10, 20, 30, 40, 50];
    let middle = &data[1..4]; // [20, 30, 40]
    println!("Middle slice {middle:?} sums to {}", sum_slice(middle));
    println!("Size of &str fat pointer: {} bytes", std::mem::size_of::<&str>());
}`,
      tryItPrompt:
        'Call `sum_slice(&vec![1, 2, 3, 4])` inside `main()` to see `&Vec<i32>` coerce automatically to `&[i32]`.',
    },
    challenge: {
      title: 'Generalize API to Slices & Fix Borrow Order',
      goal: 'Change `last_word` to accept `&str` (so it works on string literals too) and fix the `clear()` borrow order.',
      brokenCode: `fn last_word(s: &String) -> &str {
    match s.rfind(' ') {
        Some(idx) => &s[idx + 1..],
        None => s,
    }
}

fn main() {
    let mut sentence = String::from("learn rust deeply");
    let w1 = last_word(&sentence);
    sentence.clear();
    let w2 = last_word("rust slices");
    assert_eq!(w1, "deeply");
    assert_eq!(w2, "slices");
    println!("{w1}, {w2}");
}`,
      hint: 'Change `s: &String` to `s: &str`, and finish using `w1` (e.g. assert/print) BEFORE calling `sentence.clear()`.',
      solutionCode: `fn last_word(s: &str) -> &str {
    match s.rfind(' ') {
        Some(idx) => &s[idx + 1..],
        None => s,
    }
}

fn main() {
    let mut sentence = String::from("learn rust deeply");
    let w1 = last_word(&sentence);
    assert_eq!(w1, "deeply");
    println!("w1 = {w1}");
    sentence.clear();

    let w2 = last_word("rust slices");
    assert_eq!(w2, "slices");
    println!("w2 = {w2}");
}`,
    },
    quiz: [
      {
        id: 'ch04-3-q1',
        prompt: 'What two pieces of data does a `&str` or `&[T]` slice store on the stack?',
        options: [
          'A pointer, length, AND capacity (3 words)',
          'A pointer to the starting element and a length (2 words — a "fat pointer")',
          'A copy of the elements plus a reference count',
          'Only a single raw memory address',
        ],
        correctIndex: 1,
        explanation:
          'Slices do not own capacity—they only view existing memory via `(ptr, len)` (16 bytes on 64-bit platforms).',
      },
      {
        id: 'ch04-3-q2',
        prompt: 'What is the type of the string literal `let s = "hello";`?',
        options: ['`String`', '`&String`', '`&str` (specifically `&\'static str`)', '`[char; 5]`'],
        correctIndex: 2,
        explanation:
          'String literals are baked into the compiled binary and accessed through an immutable `&\'static str` slice.',
      },
      {
        id: 'ch04-3-q3',
        prompt: 'Why should library functions accept `nums: &[i32]` rather than `nums: &Vec<i32>`?',
        options: [
          '`&[i32]` allows modifying the vector’s capacity',
          '`&[i32]` accepts `&Vec<i32>`, fixed arrays `&[i32; N]`, and sub-slices with zero extra work',
          '`&Vec<i32>` copies the entire vector on every call',
          '`&[i32]` skips bounds checks automatically',
        ],
        correctIndex: 1,
        explanation:
          'Accepting slices makes your APIs maximally reusable across vectors, arrays, and sub-ranges via deref coercion.',
      },
      {
        id: 'ch04-3-q4',
        prompt: 'How does returning `&str` from `first_word(&s)` prevent stale-index bugs?',
        options: [
          'It copies the first word into a new heap `String`',
          'The slice holds an immutable borrow on `s`, so the compiler prevents mutating or clearing `s` while the slice is still in use',
          'It locks `s` with a runtime mutex',
          'It disables `s.clear()` permanently',
        ],
        correctIndex: 1,
        explanation:
          'Binding the return slice to the input’s borrow turns stale-index logic bugs into compile-time errors.',
      },
    ],
  },
  {
    slug: 'ch05-1-defining-structs',
    chapterNumber: 5,
    chapterTitle: 'Using Structs',
    sectionCode: '5.1',
    trackId: 'foundations',
    title: 'Defining Structs, Field Ownership & Update Syntax',
    subtitle: 'Named structs, tuple structs, partial moves with `..other`, and `#[derive(Debug)]`.',
    readMinutes: 4,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch05-01-defining-structs.html',
    bigIdea:
      'Structs let you give domain names to bundled data. Unlike classes in GC languages, a struct usually **owns** its data (`String`, `Vec`) so its fields stay valid for the exact lifetime of the struct itself.',
    underTheHood:
      'Rust’s compiler is free to reorder struct fields in memory to minimize alignment padding (unlike C unless you add `#[repr(C)]`). Also watch how struct update syntax (`User { email: new_email, ..user1 }`) works: it copies `Copy` fields like `u64` or `bool`, and **moves** non-`Copy` fields like `String`, leaving `user1` partially moved (you can still read `user1.active`, just not `user1.username`!).',
    sections: [
      {
        heading: 'Three Flavors of Structs',
        body: 'Rust gives you three concise struct styles depending on how much structure you need:',
        bullets: [
          'Named-field struct: `struct User { name: String, active: bool }` — best for domain models.',
          'Tuple struct: `struct Color(u8, u8, u8);` — creates a distinct nominal type (can’t accidentally pass a `Point` where a `Color` is expected!).',
          'Unit-like struct: `struct AlwaysEqual;` — zero bytes at runtime, handy for implementing traits without storing state.',
        ],
      },
      {
        heading: 'Field Init Shorthand & `dbg!` Macro',
        body: 'When a variable shares the same name as a struct field, write `User { email, username, active: true }`. And remember `dbg!(&rect)`—it prints file, line number, expression, and pretty-printed value to `stderr`, and returns ownership!',
      },
    ],
    comparison: {
      title: 'Partial Move Trap in Struct Update Syntax (`E0382`)',
      errorCode: 'E0382',
      brokenCode: `struct User { name: String, visits: u32 }
let u1 = User { name: "Kai".into(), visits: 5 };
let u2 = User { visits: 6, ..u1 }; // moves u1.name!
println!("{}", u1.name);           // ERROR: u1.name was moved`,
      compilerMessage: `error[E0382]: borrow of moved value: 'u1.name'`,
      fixedCode: `struct User { name: String, visits: u32 }
let u1 = User { name: "Kai".into(), visits: 5 };
let u2 = User { name: "Maya".into(), ..u1 }; // only copies u1.visits (Copy)!
println!("{} & {}", u1.name, u2.name);`,
      whyItWorks:
        'When all fields taken from `..u1` implement `Copy`, `u1` remains 100% usable. Otherwise clone non-Copy fields explicitly if you still need `u1`.',
    },
    watchOut: {
      title: 'Mutability belongs to the whole struct binding',
      body: 'Rust does not allow marking only one field `mut` in a struct definition. Declare `let mut user = ...` to mutate any of its fields.',
    },
    playground: {
      title: 'Named Structs, Tuple Structs & Update Syntax',
      code: `#[derive(Debug)]
struct Color(u8, u8, u8);

#[derive(Debug)]
struct Profile {
    username: String,
    level: u32,
    theme: Color,
}

fn build_profile(username: String) -> Profile {
    Profile {
        username, // field init shorthand!
        level: 1,
        theme: Color(196, 73, 29),
    }
}

fn main() {
    let mut p1 = build_profile(String::from("rustacean"));
    p1.level += 1;

    let p2 = Profile {
        username: String::from("ferris"),
        theme: Color(36, 106, 73),
        ..p1 // copies Copy field p1.level!
    };

    println!("p1 = {p1:?}");
    println!("p2 = {p2:#?}");
}`,
      tryItPrompt:
        'Remove `theme: Color(36, 106, 73),` from `p2` and hit Run—why does `p1` become invalid? (Hint: `Color` doesn’t derive `Copy` yet!)',
    },
    challenge: {
      title: 'Fix the Struct Partial Move & Debug Printing',
      goal: 'Derive `Debug` and `Clone`/`Copy` appropriately so both `a` and `b` can be printed and asserted without move errors.',
      brokenCode: `struct Point(i32, i32);

struct BoxItem {
    label: String,
    origin: Point,
}

fn main() {
    let a = BoxItem { label: String::from("Alpha"), origin: Point(1, 2) };
    let b = BoxItem { label: String::from("Beta"), ..a };
    println!("a = {a:?}, b = {b:?}");
    assert_eq!(a.origin.0, b.origin.0);
}`,
      hint: 'Add `#[derive(Debug, Copy, Clone)]` to `Point` and `#[derive(Debug)]` to `BoxItem`.',
      solutionCode: `#[derive(Debug, Copy, Clone)]
struct Point(i32, i32);

#[derive(Debug)]
struct BoxItem {
    label: String,
    origin: Point,
}

fn main() {
    let a = BoxItem { label: String::from("Alpha"), origin: Point(1, 2) };
    let b = BoxItem { label: String::from("Beta"), ..a };
    println!("a = {a:?}, b = {b:?}");
    assert_eq!(a.origin.0, b.origin.0);
}`,
    },
    quiz: [
      {
        id: 'ch05-1-q1',
        prompt: 'If `struct Color(u8, u8, u8);` and `struct Point(u8, u8, u8);` have identical field types, can you pass a `Point` to a function expecting `Color`?',
        options: [
          'Yes, Rust uses structural duck typing for tuple structs',
          'No—each tuple struct is its own distinct nominal type',
          'Yes, as long as both derive `Copy`',
          'Only if you cast with `as`',
        ],
        correctIndex: 1,
        explanation:
          'Tuple structs create distinct types at zero runtime cost—preventing mix-ups like passing RGB colors where XYZ coordinates are expected.',
      },
      {
        id: 'ch05-1-q2',
        prompt: 'Can you mark just ONE field inside a `struct` definition as `mut`?',
        options: [
          'Yes: `struct User { mut age: u32 }`',
          'No—mutability is controlled at the binding level (`let mut user = ...`)',
          'Only for integer fields',
          'Only inside `unsafe` structs',
        ],
        correctIndex: 1,
        explanation:
          'Rust attaches mutability to the owner or `&mut` reference, not individual struct fields (for interior mutability, use `Cell`/`RefCell`).',
      },
      {
        id: 'ch05-1-q3',
        prompt: 'What happens to `u1` after `let u2 = User { active: false, ..u1 };` if `u1` has a `String` field `email`?',
        options: [
          '`u1.email` is cloned automatically',
          '`u1.email` is moved into `u2`, so `u1` as a whole (and `u1.email`) can no longer be used',
          'The code always fails to compile',
          '`u1.email` becomes an empty string',
        ],
        correctIndex: 1,
        explanation:
          'Struct update syntax uses move semantics for non-Copy fields just like `=` assignment.',
      },
      {
        id: 'ch05-1-q4',
        prompt: 'Where does the `dbg!(&x)` macro write its output?',
        options: [
          'Standard output (`stdout`)',
          'Standard error (`stderr`), along with file/line info, while returning `&x`',
          'A file named `debug.log`',
          'Nowhere unless `--release` is passed',
        ],
        correctIndex: 1,
        explanation:
          '`dbg!` prints to `stderr` with exact source location and passes the expression’s value right through, so you can drop it mid-expression!',
      },
    ],
  },
  {
    slug: 'ch05-2-methods-impl',
    chapterNumber: 5,
    chapterTitle: 'Using Structs',
    sectionCode: '5.2',
    trackId: 'foundations',
    title: 'Methods, Self Receivers & Associated Functions',
    subtitle: 'Choosing between `&self`, `&mut self`, and `self`, plus automatic referencing.',
    readMinutes: 4,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch05-03-method-syntax.html',
    bigIdea:
      'An `impl` block attaches behavior directly to a struct or enum. Every method declares its exact ownership contract in its first parameter: read-only (`&self`), mutating (`&mut self`), or consuming (`self`).',
    underTheHood:
      'In C/C++, you constantly juggle `.` vs `->` depending on whether you have a value or a pointer. Rust eliminates `->` using **automatic referencing and dereferencing**: when you write `rect.area()`, `rustc` looks at `area`’s receiver (`&self`, `&mut self`, or `self`) and automatically inserts `&`, `&mut`, or `*` so the receiver matches cleanly!',
    sections: [
      {
        heading: 'The 3 Method Receivers Explained',
        body: 'Pick the least-restrictive receiver your method actually needs:',
        bullets: [
          '`&self` (shorthand for `self: &Self`) — reads fields without modifying or consuming the struct. Most common!',
          '`&mut self` — mutates fields in place (caller must hold a `mut` binding or `&mut`).',
          '`self` — takes ownership and consumes the struct! Great for builder `.build()` methods or state transitions where reusing the old object should be illegal.',
        ],
      },
      {
        heading: 'Associated Functions (Constructors) & Multiple `impl` Blocks',
        body: 'Functions inside `impl Type` without a `self` parameter are associated functions called with `::` (like `Rectangle::square(10)` or `String::from("hi")`). A type can even have multiple `impl` blocks—super useful later with generic trait bounds.',
        code: `impl Rectangle {
    fn square(size: u32) -> Self {
        Self { width: size, height: size }
    }
    fn into_square_area(self) -> u32 { // consumes self!
        self.width * self.height
    }
}`,
      },
    ],
    comparison: {
      title: 'Using `self` by Value When You Meant `&self` (`E0382`)',
      errorCode: 'E0382',
      brokenCode: `impl Counter {
    fn value(self) -> u32 { self.n } // consumes Counter!
}
let c = Counter { n: 5 };
println!("{}", c.value());
println!("{}", c.value()); // ERROR: c was moved on first call!`,
      compilerMessage: `error[E0382]: use of moved value: 'c'`,
      fixedCode: `impl Counter {
    fn value(&self) -> u32 { self.n } // borrows Counter!
}
let c = Counter { n: 5 };
println!("{} and {}", c.value(), c.value());`,
      whyItWorks:
        'Using `&self` borrows `c` immutably so callers can inspect `c.value()` as many times as they want.',
    },
    watchOut: {
      title: 'Getter methods can share a field’s exact name',
      body: 'Rust allows `fn width(&self) -> u32 { self.width }` alongside field `width`. `rect.width()` calls the method while `rect.width` accesses the field—letting you keep fields private and expose clean read-only getters.',
    },
    playground: {
      title: 'All Three Receivers: `&self`, `&mut self` & Consuming `self`',
      code: `#[derive(Debug)]
struct Builder {
    title: String,
    pages: u32,
}

impl Builder {
    fn new(title: &str) -> Self {
        Self { title: title.to_string(), pages: 0 }
    }

    fn add_pages(&mut self, count: u32) {
        self.pages += count;
    }

    fn summary(&self) -> String {
        format!("'{}' ({} pages)", self.title, self.pages)
    }

    // Consuming self: finalizes the builder so it can't be mutated afterward!
    fn finish(self) -> String {
        format!("PUBLISHED: {} [{}p]", self.title, self.pages)
    }
}

fn main() {
    let mut draft = Builder::new("Rust Deep Dive");
    draft.add_pages(120);
    println!("Draft: {}", draft.summary());

    let book = draft.finish();
    println!("{book}");
}`,
      tryItPrompt:
        'Try calling `draft.add_pages(10);` AFTER `let book = draft.finish();` to see how consuming `self` enforces one-way finalization at compile time!',
    },
    challenge: {
      title: 'Fix the Receiver Contracts on `BankAccount`',
      goal: 'Fix `balance` and `deposit` receivers so you can deposit twice, check balance twice, and close the account cleanly.',
      brokenCode: `struct BankAccount {
    cents: i64,
}

impl BankAccount {
    fn new(initial: i64) -> Self {
        Self { cents: initial }
    }
    fn balance(self) -> i64 {
        self.cents
    }
    fn deposit(&self, amount: i64) {
        self.cents += amount;
    }
}

fn main() {
    let mut acct = BankAccount::new(100);
    acct.deposit(50);
    acct.deposit(25);
    assert_eq!(acct.balance(), 175);
    println!("Final balance: {} cents", acct.balance());
}`,
      hint: '`balance` should borrow `&self` (not consume `self`), and `deposit` needs `&mut self` to modify `self.cents`.',
      solutionCode: `struct BankAccount {
    cents: i64,
}

impl BankAccount {
    fn new(initial: i64) -> Self {
        Self { cents: initial }
    }
    fn balance(&self) -> i64 {
        self.cents
    }
    fn deposit(&mut self, amount: i64) {
        self.cents += amount;
    }
}

fn main() {
    let mut acct = BankAccount::new(100);
    acct.deposit(50);
    acct.deposit(25);
    assert_eq!(acct.balance(), 175);
    println!("Final balance: {} cents", acct.balance());
}`,
    },
    quiz: [
      {
        id: 'ch05-2-q1',
        prompt: 'Why does Rust not need a `->` operator like C++ when calling methods on a `&Rectangle`?',
        options: [
          'Rust pointers cannot call methods',
          'Rust performs automatic referencing and dereferencing on method receivers',
          'All structs are automatically boxed',
          'Methods are expanded as macros',
        ],
        correctIndex: 1,
        explanation:
          'When calling `r.area()`, Rust automatically adjusts `r` with `&`, `&mut`, or `*` to match the method’s declared `self` receiver.',
      },
      {
        id: 'ch05-2-q2',
        prompt: 'When is taking `self` by value (consuming `self`) in a method genuinely useful?',
        options: [
          'For every getter method',
          'When transforming or finalizing a value so the caller cannot accidentally keep using the old state',
          'Whenever the struct has more than 3 fields',
          'Never—it is always an error',
        ],
        correctIndex: 1,
        explanation:
          'Consuming `self` shines in builders (`build(self)`), conversions (`into_bytes(self)`), and type-state transitions.',
      },
      {
        id: 'ch05-2-q3',
        prompt: 'Inside `impl Rectangle`, what does the capitalized keyword `Self` refer to?',
        options: [
          'The current instance variable',
          'An alias for the type being implemented (`Rectangle`)',
          'The parent module',
          'A static lifetime',
        ],
        correctIndex: 1,
        explanation:
          '`Self` (capital S) is the type alias (`Rectangle`), while `self` (lowercase s) is the instance parameter.',
      },
      {
        id: 'ch05-2-q4',
        prompt: 'Can a single struct have more than one `impl` block?',
        options: [
          'No, all methods must be in one `impl` block',
          'Yes—multiple `impl` blocks for the same type are valid and commonly used for traits or conditional generic methods',
          'Only across different crates',
          'Only for tuple structs',
        ],
        correctIndex: 1,
        explanation:
          'Multiple `impl` blocks are completely legal and become essential when implementing traits or specialized generic blocks.',
      },
    ],
  },
  {
    slug: 'ch06-1-enums-option',
    chapterNumber: 6,
    chapterTitle: 'Enums and Pattern Matching',
    sectionCode: '6.1',
    trackId: 'foundations',
    title: 'Data-Carrying Enums & Eliminating Null (`Option<T>`)',
    subtitle: 'Algebraic sum types, tagged unions, and how Rust prevents the billion-dollar null mistake.',
    readMinutes: 5,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch06-01-defining-an-enum.html',
    bigIdea:
      'A Rust `enum` says a value is **one of several possible variants**, and each variant can carry its own custom data. That lets `Option<T>` replace `null` completely—making absence explicit in the type system.',
    underTheHood:
      'In memory, an enum is a **tagged union**: a small discriminant tag byte plus enough space for its largest variant. Better yet, Rust applies the **Null-Pointer Optimization (NPO)**: because references (`&T`) and `Box<T>` can never be zero, `Option<&T>` and `Option<Box<T>>` use `0x0` to represent `None`—so `Option<&T>` is the EXACT same 8-byte size as a raw pointer in C, with 100% compile-time null safety!',
    diagram: 'enum-option-layout',
    sections: [
      {
        heading: 'Putting Data Directly Inside Enum Variants',
        body: 'Instead of wrapping an enum inside a struct with dummy fields, attach each variant’s exact payload right in the enum:',
        code: `enum IpAddr {
    V4(u8, u8, u8, u8),
    V6(String),
}

enum Event {
    Click { x: i32, y: i32 },
    KeyPress(char),
    Quit,
}`,
      },
      {
        heading: 'Why `Option<T>` Eliminates NullPointerExceptions',
        body: 'In languages with `null`, *every* reference might secretly be null, so any method call can crash at runtime. In Rust, a `User` is GUARANTEED to exist, while an `Option<User>` explicitly tells the compiler to force you to handle `None` before touching the inner `User`.',
        bullets: [
          '`Option`, `Some`, and `None` are in the prelude—no `use` statement needed!',
          'Handy combinators: `.unwrap_or(default)`, `.map(|x| ...)`, `.is_some()`.',
        ],
      },
    ],
    comparison: {
      title: 'Treating `Option<i32>` Like a Plain `i32` (`E0277`)',
      errorCode: 'E0277',
      brokenCode: `let base: i32 = 10;
let bonus: Option<i32> = Some(5);
let total = base + bonus; // ERROR: cannot add Option<i32> to i32!`,
      compilerMessage: `error[E0277]: cannot add 'Option<i32>' to 'i32'`,
      fixedCode: `let base: i32 = 10;
let bonus: Option<i32> = Some(5);
let total = base + bonus.unwrap_or(0); // Explicitly handles None!`,
      whyItWorks:
        'By keeping `Option<T>` a distinct type from `T`, Rust forces you to choose what happens when `bonus` is `None` before doing math.',
    },
    watchOut: {
      title: 'Type annotation needed for standalone `None`',
      body: 'Writing `let empty = None;` fails if Rust cannot infer `T` from later usage, because `Option<T>` could be `Option<i32>`, `Option<String>`, etc. Annotate `let empty: Option<i32> = None;`.',
    },
    playground: {
      title: 'Enums with Methods, Option Combinators & NPO Proof',
      code: `enum Shape {
    Circle(f64),
    Rect { w: f64, h: f64 },
}

impl Shape {
    fn area(&self) -> f64 {
        match self {
            Shape::Circle(r) => std::f64::consts::PI * r * r,
            Shape::Rect { w, h } => w * h,
        }
    }
}

fn find_first_even(nums: &[i32]) -> Option<i32> {
    nums.iter().copied().find(|n| n % 2 == 0)
}

fn main() {
    let shapes = [Shape::Circle(2.0), Shape::Rect { w: 3.0, h: 4.0 }];
    for s in &shapes {
        println!("Area = {:.2}", s.area());
    }

    let doubled = find_first_even(&[1, 3, 8, 9]).map(|n| n * 2);
    println!("Doubled first even: {doubled:?}");

    // Proof of Null-Pointer Optimization: Option<&i32> == size of &i32!
    println!(
        "size(&i32)={} bytes, size(Option<&i32>)={} bytes",
        std::mem::size_of::<&i32>(),
        std::mem::size_of::<Option<&i32>>()
    );
}`,
      tryItPrompt:
        'Test `find_first_even(&[1, 3, 5]).map(|n| n * 2).unwrap_or(-1)` and see how `.map` safely skips `None` without panicking.',
    },
    challenge: {
      title: 'Fix the Option Math & Missing Variant Data',
      goal: 'Handle `Option<i32>` safely in `safe_divide` and compute the final result without panicking on division by zero.',
      brokenCode: `fn safe_divide(a: i32, b: i32) -> Option<i32> {
    if b == 0 {
        None
    } else {
        a / b
    }
}

fn main() {
    let ok_val = safe_divide(20, 4) + 5;
    let zero_val = safe_divide(20, 0).unwrap_or(-1);
    assert_eq!(ok_val, 10);
    assert_eq!(zero_val, -1);
    println!("ok={ok_val}, zero={zero_val}");
}`,
      hint: 'Wrap `a / b` in `Some(a / b)`, and unwrap `safe_divide(20, 4)` safely using `.unwrap_or(0)` before adding `5`.',
      solutionCode: `fn safe_divide(a: i32, b: i32) -> Option<i32> {
    if b == 0 {
        None
    } else {
        Some(a / b)
    }
}

fn main() {
    let ok_val = safe_divide(20, 4).unwrap_or(0) + 5;
    let zero_val = safe_divide(20, 0).unwrap_or(-1);
    assert_eq!(ok_val, 10);
    assert_eq!(zero_val, -1);
    println!("ok={ok_val}, zero={zero_val}");
}`,
    },
    quiz: [
      {
        id: 'ch06-1-q1',
        prompt: 'Why is `std::mem::size_of::<Option<&i32>>()` equal to `std::mem::size_of::<&i32>()`?',
        options: [
          'Because `Option` is stored on the heap',
          'Null-Pointer Optimization: since `&i32` can never be null (0x0), Rust uses 0x0 to encode `None` with zero extra bytes',
          'Because `Option` drops the reference when `None`',
          'They are not equal; `Option<&i32>` is always twice as large',
        ],
        correctIndex: 1,
        explanation:
          'Rust exploits non-null niches in `&T`, `Box<T>`, and `NonZero*` types to make `Option` completely zero-overhead in memory.',
      },
      {
        id: 'ch06-1-q2',
        prompt: 'Can you define `impl` methods on an `enum` just like on a `struct`?',
        options: [
          'No, only structs support `impl` blocks',
          'Yes—enums support methods and associated functions inside `impl MyEnum { ... }`',
          'Only if the enum has no fields inside its variants',
          'Only via traits',
        ],
        correctIndex: 1,
        explanation:
          'Enums are first-class types in Rust—`Option::map` and `Result::unwrap_or` are themselves `impl` methods on enums!',
      },
      {
        id: 'ch06-1-q3',
        prompt: 'What does `Some(3).map(|x| x + 1)` return, and what does `None.map(|x: i32| x + 1)` return?',
        options: [
          '`4` and panics',
          '`Some(4)` and `None`',
          '`Some(4)` and `Some(0)`',
          '`Ok(4)` and `Err(())`',
        ],
        correctIndex: 1,
        explanation:
          '`.map()` transforms the value inside `Some`, and passes `None` through untouched without executing the closure.',
      },
      {
        id: 'ch06-1-q4',
        prompt: 'How does Rust eliminate null-pointer exceptions?',
        options: [
          'By checking every pointer for null at runtime',
          'By having no `null` value at all and forcing nullable values to be wrapped in `Option<T>`',
          'By replacing null with empty strings or 0 automatically',
          'By forbidding references to heap objects',
        ],
        correctIndex: 1,
        explanation:
          'When a type is `T` (not `Option<T>`), the compiler guarantees it is never absent—turning runtime null crashes into compile-time checks.',
      },
    ],
  },
  {
    slug: 'ch06-2-match-if-let-else',
    chapterNumber: 6,
    chapterTitle: 'Enums and Pattern Matching',
    sectionCode: '6.2',
    trackId: 'foundations',
    title: 'Exhaustive match, if let & Rust 2024 let...else',
    subtitle: 'Choosing the right pattern-matching tool so your control flow stays flat and exhaustive.',
    readMinutes: 5,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch06-03-if-let.html',
    bigIdea:
      'Use `match` when you want the compiler to enforce handling **every** variant. Reach for `if let` when you only care about one variant, and **`let...else`** when you want to unwrap a pattern cleanly and return early if it fails.',
    underTheHood:
      'A common anti-pattern in nested `match` or `if let` code is "rightward drift" (4–5 levels of indentation). Rust’s `let Some(x) = expr else { return ...; };` solves this: the `else` block is type-checked to have the **never type (`!`)**—meaning it MUST exit the scope (`return`, `break`, `continue`, or `panic!`). Because the `else` branch can never fall through, `rustc` guarantees `x` is initialized for every remaining line in the outer scope!',
    sections: [
      {
        heading: 'When to Use Each Construct',
        body: 'Pick the cleanest matching construct for the job:',
        bullets: [
          '`match value { ... }` — best when every variant matters; adding a new enum variant later automatically flags every `match` that needs updating!',
          '`if let Some(x) = opt { ... }` — concise syntax sugar for a single-arm `match` ignoring `_ => ()`.',
          '`let Some(x) = opt else { return Err(...); };` — keeps the happy path completely flat without nested braces.',
        ],
      },
      {
        heading: 'Wildcard `_` vs. Named Catch-All `other`',
        body: 'Use `other => handle(other)` as the final arm of a `match` when you still want the unmatched value; use `_ => ()` when you want to explicitly ignore all remaining cases without binding a variable.',
        code: `fn describe_port(port: Option<u16>) -> String {
    let Some(p) = port else {
        return String::from("using default port 8080");
    };
    format!("listening on port {p}")
}`,
      },
    ],
    comparison: {
      title: 'Non-Diverging `let...else` Block (`E0308`)',
      errorCode: 'E0308',
      brokenCode: `fn greet(name: Option<&str>) {
    let Some(user) = name else {
        println!("Guest!"); // ERROR: falls through instead of diverging!
    };
    println!("Hi {user}");
}`,
      compilerMessage: `error[E0308]: 'else' clause of 'let...else' does not diverge
note: expected '!', found '()'`,
      fixedCode: `fn greet(name: Option<&str>) {
    let Some(user) = name else {
        println!("Guest!");
        return; // diverges cleanly!
    };
    println!("Hi {user}");
}`,
      whyItWorks:
        'Adding `return;` guarantees control never reaches `println!("Hi {user}")` when `name` is `None`.',
    },
    watchOut: {
      title: 'Watch out for wildcard `_` hiding future enum variants',
      body: 'If you put `_ => ...` in a `match` on your own enum, adding a new variant next month will silently hit `_` instead of giving you a helpful compiler reminder. List variants explicitly whenever possible!',
    },
    playground: {
      title: 'Comparing `match`, `if let`, and `let...else` Side by Side',
      code: `enum Command {
    Ping,
    SetTimeout(u32),
    Rename(String),
}

fn extract_timeout_ms(cmd: &Command) -> Option<u32> {
    let Command::SetTimeout(secs) = cmd else {
        return None;
    };
    Some(secs * 1000)
}

fn main() {
    let cmds = [
        Command::Ping,
        Command::SetTimeout(3),
        Command::Rename(String::from("worker-1")),
    ];

    for cmd in &cmds {
        // 1. Exhaustive match
        match cmd {
            Command::Ping => println!("-> PONG"),
            Command::SetTimeout(s) => println!("-> Timeout set to {s}s"),
            Command::Rename(name) => println!("-> Renamed to {name}"),
        }

        // 2. Concise if let for one case
        if let Some(ms) = extract_timeout_ms(cmd) {
            println!("   (That is {ms} milliseconds!)");
        }
    }
}`,
      tryItPrompt:
        'Add a `Command::Shutdown` variant and click Run to see `match` catch the unhandled variant immediately.',
    },
    challenge: {
      title: 'Refactor to Flat `let...else` & Fix Exhaustiveness',
      goal: 'Fix the diverging `let...else` in `parse_discount` and handle all `Tier` variants so the assertions pass.',
      brokenCode: `enum Tier { Free, Pro, Enterprise }

fn base_discount(tier: Tier) -> u8 {
    match tier {
        Tier::Free => 0,
        Tier::Pro => 15,
    }
}

fn parse_discount(code: Option<&str>) -> u8 {
    let Some(raw) = code else {
        println!("No promo code");
    };
    raw.parse().unwrap_or(0)
}

fn main() {
    assert_eq!(base_discount(Tier::Enterprise), 30);
    assert_eq!(parse_discount(Some("20")), 20);
    assert_eq!(parse_discount(None), 0);
    println!("All discount checks passed!");
}`,
      hint: 'Add `Tier::Enterprise => 30,` to `base_discount`, and add `return 0;` inside the `let...else` block in `parse_discount`.',
      solutionCode: `enum Tier { Free, Pro, Enterprise }

fn base_discount(tier: Tier) -> u8 {
    match tier {
        Tier::Free => 0,
        Tier::Pro => 15,
        Tier::Enterprise => 30,
    }
}

fn parse_discount(code: Option<&str>) -> u8 {
    let Some(raw) = code else {
        println!("No promo code");
        return 0;
    };
    raw.parse().unwrap_or(0)
}

fn main() {
    assert_eq!(base_discount(Tier::Enterprise), 30);
    assert_eq!(parse_discount(Some("20")), 20);
    assert_eq!(parse_discount(None), 0);
    println!("All discount checks passed!");
}`,
    },
    quiz: [
      {
        id: 'ch06-2-q1',
        prompt: 'What requirement MUST the `else` block of `let Some(x) = opt else { ... };` satisfy?',
        options: [
          'It must evaluate to the same type as `x`',
          'It must diverge (exit via `return`, `break`, `continue`, or `panic!`)',
          'It must be a single line with no semicolon',
          'It can only be used inside `fn main()`',
        ],
        correctIndex: 1,
        explanation:
          'Diverging guarantees `x` is always bound in the code that follows `let...else`.',
      },
      {
        id: 'ch06-2-q2',
        prompt: 'What is the trade-off of replacing `match` with `if let`?',
        options: [
          '`if let` is slower at runtime',
          'You gain brevity for a single pattern, but give up compiler exhaustiveness checking for other variants',
          '`if let` moves ownership while `match` borrows',
          '`if let` cannot bind inner values from enum variants',
        ],
        correctIndex: 1,
        explanation:
          '`if let` intentionally ignores all non-matching variants—ideal when you only care about one case, risky when you want compiler reminders for new variants.',
      },
      {
        id: 'ch06-2-q3',
        prompt: 'In a `match` expression, how do arms evaluate when multiple patterns could match?',
        options: [
          'All matching arms execute top-to-bottom',
          'Only the FIRST matching arm from top to bottom executes',
          'The compiler chooses the most specific arm regardless of order',
          'It panics on ambiguous arms',
        ],
        correctIndex: 1,
        explanation:
          'Match arms are checked strictly top-to-bottom and stop at the first match—always put catch-all `_` patterns last!',
      },
      {
        id: 'ch06-2-q4',
        prompt: 'Which expression is valid when matching `Option<i32>` and returning a new `Option<i32>`?',
        options: [
          '`match x { Some(i) => Some(i + 1), None => None }`',
          '`match x { Some(i) => i + 1, None => None }`',
          '`match x { Some(i) => Some(i + 1) }`',
          '`match x { None => 0, Some(i) => Some(i) }`',
        ],
        correctIndex: 0,
        explanation:
          'Every arm of `match` must evaluate to the same type (`Option<i32>`), and all variants (`Some` and `None`) must be covered.',
      },
    ],
  },
];
