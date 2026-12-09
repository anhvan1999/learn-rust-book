import type { Lesson } from '../types';

export const foundationsLessons: Lesson[] = [
  {
    slug: 'ch01-getting-started',
    chapterNumber: 1,
    trackId: 'foundations',
    title: 'Getting Started & Cargo',
    subtitle: 'Your first program, macros, and why Cargo is your best friend.',
    readMinutes: 3,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch01-00-getting-started.html',
    bigIdea:
      'Every Rust executable starts in fn main(). You rarely invoke rustc directly—instead, Cargo manages your project layout, dependencies, builds, and tests with one consistent CLI.',
    sections: [
      {
        heading: 'Anatomy of Hello, World!',
        body: 'Rust is an ahead-of-time compiled language: once compiled, the binary runs standalone without needing Rust installed. Notice the exclamation mark on println!—that means it is a macro, not an ordinary function.',
        code: `fn main() {
    println!("Hello, Rust 2024!");
}`,
        bullets: [
          'fn main() is always the entry point of a binary crate.',
          'Statements end with semicolons (;).',
          'Macros like println! end with ! and expand at compile time.',
        ],
      },
      {
        heading: 'The 4 Cargo Commands You Use Daily',
        body: 'Cargo creates projects, downloads libraries (called crates) from crates.io, and compiles your code. A Cargo.toml file at the project root holds your package metadata and edition = "2024".',
        bullets: [
          'cargo new my_app — scaffolds a ready-to-build project.',
          'cargo check — verifies your code compiles fast without producing a binary.',
          'cargo run — compiles and executes in one step.',
          'cargo build --release — builds with full optimizations for production.',
        ],
      },
    ],
    watchOut: {
      title: 'Don’t forget the ! on println!',
      body: 'Writing println("hi") fails because println is a macro, not a function. Macros can accept a variable number of arguments and check format placeholders like {} at compile time.',
    },
    playground: {
      title: 'Try formatting output with println!',
      code: `fn main() {
    let language = "Rust";
    let edition = 2024;

    println!("Welcome to {language} ({edition} Edition)!");
    println!("2 + 2 = {}", 2 + 2);
}`,
      tryItPrompt:
        'Add a new variable called `goal` with your own message and print it using `{goal}` inside `println!`.',
    },
    quiz: [
      {
        id: 'ch01-q1',
        prompt: 'What does the exclamation mark (!) in println!("Hi") indicate?',
        options: [
          'The function can fail and panic at runtime',
          'It is a macro call rather than a regular function call',
          'It forces the output to flush stderr',
          'It marks an unsafe memory operation',
        ],
        correctIndex: 1,
        explanation:
          'In Rust, identifiers followed by ! invoke macros. Macros expand into Rust code at compile time and enable features like compile-time format string validation.',
      },
      {
        id: 'ch01-q2',
        prompt:
          'Which Cargo command is fastest when you only want to verify that your code compiles?',
        options: ['cargo build --release', 'cargo run', 'cargo check', 'cargo init'],
        correctIndex: 2,
        explanation:
          'cargo check skips generating the final executable machine code, making it much faster for tight edit-compile feedback loops.',
      },
      {
        id: 'ch01-q3',
        prompt: 'Where does Cargo store your project name, edition, and dependencies?',
        options: ['src/main.rs', 'Cargo.toml', 'rust-toolchain.json', 'package.rs'],
        correctIndex: 1,
        explanation:
          'Cargo.toml is the manifest file at the root of every Cargo package. Cargo.lock records exact resolved dependency versions.',
      },
    ],
  },
  {
    slug: 'ch02-guessing-game',
    chapterNumber: 2,
    trackId: 'foundations',
    title: 'The Guessing Game Mindset',
    subtitle: 'Mutability, Result handling, Ordering, and match in one tiny program.',
    readMinutes: 4,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch02-00-guessing-game-tutorial.html',
    bigIdea:
      'Chapter 2 introduces Rust’s core habits early: variables are immutable unless marked mut, fallible operations return a Result you must handle, and match forces you to cover every possible case.',
    sections: [
      {
        heading: 'Immutable by Default, Explicit mut',
        body: 'In Rust, let x = 5 creates a binding you cannot reassign. Adding mut signals both to the compiler and future readers that this value is meant to change.',
        code: `let secret = 42;        // immutable
let mut attempts = 0;   // mutable
attempts += 1;`,
      },
      {
        heading: 'Handling Fallible Operations & Comparing Values',
        body: 'Parsing text into a number can fail (what if someone types "abc"?), so .parse() returns a Result<u32, _>. Comparing two numbers with .cmp() returns std::cmp::Ordering—an enum with Less, Greater, and Equal.',
        code: `use std::cmp::Ordering;

match guess.cmp(&secret) {
    Ordering::Less => println!("Too small!"),
    Ordering::Greater => println!("Too big!"),
    Ordering::Equal => println!("You win!"),
}`,
        bullets: [
          'Shadowing lets you reuse the name `guess` when converting from &str to u32.',
          'match checks exhaustiveness: forgetting Ordering::Equal is a compile error.',
        ],
      },
    ],
    watchOut: {
      title: 'Ignoring Result triggers compiler warnings (or bugs)',
      body: 'Rust does not have exceptions. Whenever a method returns Result (like io::stdin().read_line or str::parse), handle Ok and Err explicitly using match or .expect("message") instead of assuming success.',
    },
    playground: {
      title: 'Simulated Guessing Game with match & parse',
      code: `use std::cmp::Ordering;

fn main() {
    let secret: u32 = 57;
    let inputs = ["30", "oops", "82", "57"];

    for raw in inputs {
        let guess: u32 = match raw.trim().parse() {
            Ok(num) => num,
            Err(_) => {
                println!("Skipping invalid input: '{raw}'");
                continue;
            }
        };

        print!("Guess {guess}: ");
        match guess.cmp(&secret) {
            Ordering::Less => println!("Too small!"),
            Ordering::Greater => println!("Too big!"),
            Ordering::Equal => {
                println!("Spot on! You win!");
                break;
            }
        }
    }
}`,
      tryItPrompt:
        'Change `secret` to `82` or add your own guesses to `inputs`, then run the program to watch how `match` handles both invalid strings and valid numbers.',
    },
    quiz: [
      {
        id: 'ch02-q1',
        prompt: 'What happens if you omit one of the three Ordering variants in a match on guess.cmp(&secret)?',
        options: [
          'It compiles and returns () for the missing case',
          'It panics at runtime when that case occurs',
          'The code fails to compile because match must be exhaustive',
          'It silently falls through to the next arm',
        ],
        correctIndex: 2,
        explanation:
          'Rust enforces exhaustive pattern matching at compile time so you can never accidentally forget to handle a branch.',
      },
      {
        id: 'ch02-q2',
        prompt: 'Why does the guessing game write `let guess: u32 = ...` after already declaring `let mut guess = String::new()`?',
        options: [
          'It mutates the String in place into an integer',
          'It uses variable shadowing to reuse the name with a new type',
          'It is a syntax error in Rust 2024',
          'It converts both variables into a tuple',
        ],
        correctIndex: 1,
        explanation:
          'Shadowing lets you declare a new variable with the same name and even a different type—avoiding awkward names like guess_str and guess_num.',
      },
      {
        id: 'ch02-q3',
        prompt: 'What type does `"42".parse::<u32>()` return?',
        options: ['u32', 'Option<u32>', 'Result<u32, ParseIntError>', 'Ordering'],
        correctIndex: 2,
        explanation:
          'Parsing can fail with a specific reason (like invalid digits or overflow), so Rust returns Result<T, E>.',
      },
    ],
  },
  {
    slug: 'ch03-common-concepts',
    chapterNumber: 3,
    trackId: 'foundations',
    title: 'Variables, Types & Control Flow',
    subtitle: 'Shadowing, scalar & compound types, expressions vs statements, and loops.',
    readMinutes: 5,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch03-00-common-programming-concepts.html',
    bigIdea:
      'Rust is statically typed and expression-oriented: almost everything—including blocks {} and if/else—evaluates to a value, which makes functions and control flow remarkably clean.',
    sections: [
      {
        heading: 'Mutability, Constants & Shadowing',
        body: 'Constants (const) require an explicit type annotation and are evaluated at compile time. Shadowing with a new let binding creates a brand-new variable (and can even change its type), whereas mut mutates the same variable in place.',
        bullets: [
          'Scalars: integers (i32, u64, usize), floats (f64), bool, and 4-byte Unicode char.',
          'Compounds: tuples (let p = (10, "ok");) and fixed-length arrays ([1, 2, 3]).',
        ],
      },
      {
        heading: 'Statements vs. Expressions',
        body: 'This is a classic Rust "aha!" moment: expressions return a value and have NO trailing semicolon. Adding a semicolon turns an expression into a statement that evaluates to the empty unit type ().',
        code: `fn square(n: i32) -> i32 {
    n * n // expression -> implicitly returned!
}

let label = if square(4) > 10 { "big" } else { "small" };`,
      },
      {
        heading: 'Loops That Return Values',
        body: 'Rust gives you loop (infinite until break), while, and for. A loop can even return a value directly via break value;, and for x in 1..=5 cleanly iterates ranges without off-by-one indexing bugs.',
      },
    ],
    watchOut: {
      title: 'The sneaky semicolon on the last line of a function',
      body: 'If you write `fn add(a: i32, b: i32) -> i32 { a + b; }`, the trailing semicolon makes the function return `()` instead of `i32`, causing a type mismatch error. Remove the semicolon to return the expression.',
    },
    playground: {
      title: 'Expressions, Tuples & Returning from loop',
      code: `fn celsius_to_fahrenheit(c: f64) -> f64 {
    c * 9.0 / 5.0 + 32.0
}

fn main() {
    let temps = [0.0, 20.0, 37.0];
    for c in temps {
        let f = celsius_to_fahrenheit(c);
        let feel = if c >= 30.0 { "hot" } else if c >= 15.0 { "mild" } else { "cold" };
        println!("{c:.1}°C = {f:.1}°F ({feel})");
    }

    // Returning a value directly from a loop
    let mut counter = 0;
    let doubled = loop {
        counter += 1;
        if counter == 5 {
            break counter * 2;
        }
    };
    println!("Loop returned: {doubled}");
}`,
      tryItPrompt:
        'Try adding a semicolon after `c * 9.0 / 5.0 + 32.0` and hit Run to read the exact Rust compiler hint.',
    },
    quiz: [
      {
        id: 'ch03-q1',
        prompt: 'What happens when you compile this function?',
        code: `fn five() -> i32 {
    5;
}`,
        options: [
          'It returns 5',
          'It returns 0',
          'It fails to compile because the body evaluates to () instead of i32',
          'It compiles with a warning and returns 5',
        ],
        correctIndex: 2,
        explanation:
          'Adding a semicolon turns the expression 5 into a statement returning the unit type (), which mismatches the declared return type i32.',
      },
      {
        id: 'ch03-q2',
        prompt: 'Which statement is true about `if` in Rust?',
        options: [
          'The condition can be any non-zero integer like `if 1 {}`',
          'Each arm of an `if / else` expression assigned to a variable must evaluate to the same type',
          '`if` cannot be used on the right side of a `let` statement',
          'Parentheses around the condition are required',
        ],
        correctIndex: 1,
        explanation:
          'Rust conditions must be strictly bool, and because `if` is an expression, all branches must produce a single known compile-time type when yielding a value.',
      },
      {
        id: 'ch03-q3',
        prompt: 'How do you access the second element of `let pair = (10, "rust");`?',
        options: ['pair[1]', 'pair.1', 'pair->1', 'pair.get(1)'],
        correctIndex: 1,
        explanation:
          'Tuple fields are accessed by dot notation with their zero-based index (pair.0, pair.1), or by destructuring `let (n, s) = pair;`.',
      },
    ],
  },
  {
    slug: 'ch04-ownership',
    chapterNumber: 4,
    trackId: 'foundations',
    title: 'Understanding Ownership',
    subtitle: 'Rust’s signature superpower: memory safety with zero garbage collector.',
    readMinutes: 5,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch04-00-understanding-ownership.html',
    bigIdea:
      'Every value in Rust has exactly one owner. When that owner goes out of scope, the value is automatically freed—and you can lend access safely via immutable (&T) or exclusive mutable (&mut T) references.',
    sections: [
      {
        heading: 'The 3 Ownership Rules & Move Semantics',
        body: 'Simple stack-only types like i32 or bool implement Copy, so assigning them duplicates the bits. Heap-allocated types like String move ownership instead, preventing double-free bugs.',
        bullets: [
          'Each value in Rust has a single owner.',
          'There can only be one owner at a time.',
          'When the owner goes out of scope, the value is dropped (freed).',
        ],
        code: `let s1 = String::from("hello");
let s2 = s1; // ownership MOVES to s2; s1 is no longer valid!
println!("{s2}");`,
      },
      {
        heading: 'References & Borrowing Rules',
        body: 'Passing a value by reference (&s) lets a function read it without taking ownership. To prevent data races at compile time, Rust enforces one crystal-clear rule:',
        bullets: [
          'At any given time, you may have EITHER any number of immutable references (&T) OR exactly one mutable reference (&mut T).',
          'References must always be valid—no dangling pointers allowed.',
        ],
      },
      {
        heading: 'Slices (&str and &[T])',
        body: 'A slice borrows a contiguous portion of a collection without copying data. Prefer accepting &str in function parameters instead of &String—it works for both string literals and String values!',
      },
    ],
    watchOut: {
      title: 'Read the borrow checker like a teammate',
      body: 'If you see "borrow of moved value", you either meant to pass a reference (&x) instead of transferring ownership, or you intentionally wanted an independent copy (.clone()).',
    },
    playground: {
      title: 'Ownership, Borrowing & Slices in Action',
      code: `fn first_word(s: &str) -> &str {
    match s.find(' ') {
        Some(idx) => &s[..idx],
        None => s,
    }
}

fn shout(text: &mut String) {
    text.push_str("!!!");
}

fn main() {
    let mut greeting = String::from("hello rustacean");
    // Immutable borrow for a slice
    let word = first_word(&greeting);
    println!("First word: {word}");

    // word is no longer used after this line, so a mutable borrow is now allowed!
    shout(&mut greeting);
    println!("Shouted: {greeting}");
}`,
      tryItPrompt:
        'Try moving `println!("First word: {word}");` to AFTER `shout(&mut greeting);` and click Run to watch the borrow checker prevent a subtle bug!',
    },
    quiz: [
      {
        id: 'ch04-q1',
        prompt: 'Will this code compile?',
        code: `let a = String::from("rust");
let b = a;
println!("{a}");`,
        options: [
          'Yes, it prints "rust"',
          'No, ownership of the String moved from `a` to `b`',
          'Yes, String automatically clones on assignment',
          'Only if `a` is declared with `mut`',
        ],
        correctIndex: 1,
        explanation:
          'String owns heap memory and does not implement Copy. Assigning `a` to `b` moves ownership, invalidating `a` so the heap buffer can never be freed twice.',
      },
      {
        id: 'ch04-q2',
        prompt: 'Which combination of active references to the same value is legal at the same time?',
        options: [
          'Two `&mut T` references',
          'One `&T` and one `&mut T` reference',
          'Three `&T` immutable references',
          'None—you can only ever have one reference at a time',
        ],
        correctIndex: 2,
        explanation:
          'Multiple readers (&T) can safely coexist simultaneously. A mutable reference (&mut T) requires exclusive access with no other overlapping readers or writers.',
      },
      {
        id: 'ch04-q3',
        prompt: 'Why is `fn print_len(s: &str)` generally better than `fn print_len(s: &String)`?',
        options: [
          '&str is mutable while &String is not',
          '&str accepts both string literals and borrowed String values via deref coercion',
          '&String copies the heap buffer every call',
          '&str allocates memory on the heap automatically',
        ],
        correctIndex: 1,
        explanation:
          'Accepting &str (a string slice) makes your API more flexible because callers can pass string literals ("hi"), slices (&s[0..2]), or &String seamlessly.',
      },
    ],
  },
  {
    slug: 'ch05-structs',
    chapterNumber: 5,
    trackId: 'foundations',
    title: 'Structs & Methods',
    subtitle: 'Grouping related data cleanly and attaching behavior with impl blocks.',
    readMinutes: 4,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch05-00-structs.html',
    bigIdea:
      'Structs let you give meaningful names to bundled data, while impl blocks attach methods (&self, &mut self, self) and constructors (like Type::new) directly to that type.',
    sections: [
      {
        heading: 'Defining & Updating Structs',
        body: 'Named-field structs make code self-documenting. Rust also gives you field-init shorthand (when variable and field names match) and struct update syntax (..other) to copy remaining fields.',
        code: `#[derive(Debug)]
struct Rectangle {
    width: u32,
    height: u32,
}`,
        bullets: [
          'Add #[derive(Debug)] so you can inspect structs with println!("{rect:?}").',
          'Tuple structs like `struct Color(u8, u8, u8);` give distinct types to tuples.',
        ],
      },
      {
        heading: 'Methods vs. Associated Functions',
        body: 'Inside an impl block, functions taking &self, &mut self, or self are methods called with dot syntax (rect.area()). Functions without self are associated functions called with :: (like Rectangle::square(10)).',
        code: `impl Rectangle {
    fn square(size: u32) -> Self {
        Self { width: size, height: size }
    }
    fn area(&self) -> u32 {
        self.width * self.height
    }
}`,
      },
    ],
    watchOut: {
      title: 'Struct update syntax (..user1) can move fields',
      body: 'Writing `User { email: new_email, ..user1 }` moves any non-Copy fields (like String username) out of `user1`, leaving `user1` partially moved. Copy fields like bool or u64 are simply copied.',
    },
    playground: {
      title: 'Rectangle Struct with Methods & Constructor',
      code: `#[derive(Debug)]
struct Rectangle {
    width: u32,
    height: u32,
}

impl Rectangle {
    fn square(size: u32) -> Self {
        Self { width: size, height: size }
    }

    fn area(&self) -> u32 {
        self.width * self.height
    }

    fn can_hold(&self, other: &Rectangle) -> bool {
        self.width > other.width && self.height > other.height
    }

    fn scale(&mut self, factor: u32) {
        self.width *= factor;
        self.height *= factor;
    }
}

fn main() {
    let mut card = Rectangle { width: 8, height: 5 };
    let stamp = Rectangle::square(4);

    println!("Card: {card:?}, area = {}", card.area());
    println!("Can card hold stamp? {}", card.can_hold(&stamp));

    card.scale(2);
    println!("Scaled card area = {}", card.area());
}`,
      tryItPrompt:
        'Add a `perimeter(&self) -> u32` method inside `impl Rectangle` and print the perimeter of `stamp`.',
    },
    quiz: [
      {
        id: 'ch05-q1',
        prompt: 'What does `&self` mean as the first parameter of a method inside `impl Rectangle`?',
        options: [
          'It takes ownership of the Rectangle and drops it when the method ends',
          'It is shorthand for `self: &Self`, immutably borrowing the struct instance',
          'It allows mutating the struct fields freely',
          'It makes the method callable only with `Rectangle::method()`',
        ],
        correctIndex: 1,
        explanation:
          '&self borrows the instance immutably so callers keep ownership and can keep using the struct afterward.',
      },
      {
        id: 'ch05-q2',
        prompt: 'What attribute lets you print a struct using `{:?}` or `{:#?}`?',
        options: ['#[derive(Display)]', '#[derive(Debug)]', '#[printable]', '#[format(debug)]'],
        correctIndex: 1,
        explanation:
          'Deriving the Debug trait auto-generates formatting logic for {:?} (compact) and {:#?} (pretty-printed) debug output.',
      },
      {
        id: 'ch05-q3',
        prompt: 'How do you call an associated function like `fn square(size: u32) -> Self` defined in `impl Rectangle`?',
        options: [
          'rect.square(5)',
          'Rectangle::square(5)',
          'new Rectangle(5)',
          'Rectangle->square(5)',
        ],
        correctIndex: 1,
        explanation:
          'Associated functions that do not take self are namespaced under the type and called with the :: syntax.',
      },
    ],
  },
  {
    slug: 'ch06-enums-pattern-matching',
    chapterNumber: 6,
    trackId: 'foundations',
    title: 'Enums, Option & Pattern Matching',
    subtitle: 'Data-carrying variants, eliminating null bugs, match, if let, and let...else.',
    readMinutes: 5,
    bookUrl: 'https://doc.rust-lang.org/stable/book/ch06-00-enums.html',
    bigIdea:
      'Rust enums are tagged unions: each variant can carry its own data. Combined with Option<T> (no null!) and exhaustive match, invalid states become impossible to represent.',
    sections: [
      {
        heading: 'Enums That Hold Data',
        body: 'Unlike C-style integer enums, each variant in a Rust enum can store different types and amounts of data—unit, tuple, or struct-like fields.',
        code: `enum Message {
    Quit,
    Move { x: i32, y: i32 },
    Write(String),
}`,
      },
      {
        heading: 'Option<T> Replaces Null',
        body: 'Rust has no null keyword. When a value might be absent, you use Option<T> which is either Some(T) or None. The compiler refuses to let you use a T until you handle the None case!',
      },
      {
        heading: 'Concise Matching: if let & let...else',
        body: 'When you only care about one pattern, if let avoids boilerplate match arms. Rust 2024 also shines with let...else for clean early returns when a pattern doesn’t match.',
        code: `fn greet_user(name: Option<&str>) {
    let Some(user) = name else {
        println!("Hello, guest!");
        return;
    };
    println!("Welcome back, {user}!");
}`,
      },
    ],
    watchOut: {
      title: 'The else block in `let...else` MUST diverge',
      body: 'In `let Some(x) = opt else { ... };`, the else block cannot fall through—it must exit the surrounding scope via return, break, continue, or panic!.',
    },
    playground: {
      title: 'Data Enums, Option & let...else',
      code: `enum Coin {
    Penny,
    Nickel,
    Dime,
    Quarter(String), // state name
}

fn value_in_cents(coin: &Coin) -> u8 {
    match coin {
        Coin::Penny => 1,
        Coin::Nickel => 5,
        Coin::Dime => 10,
        Coin::Quarter(state) => {
            println!("  (Quarter from {state}!)");
            25
        }
    }
}

fn bonus_tip(maybe_cents: Option<u8>) -> u8 {
    let Some(cents) = maybe_cents else {
        return 0;
    };
    cents + 5
}

fn main() {
    let wallet = [
        Coin::Dime,
        Coin::Quarter(String::from("Oregon")),
        Coin::Penny,
    ];
    let total: u8 = wallet.iter().map(value_in_cents).sum();
    println!("Total cents: {total}");
    println!("With bonus: {}", bonus_tip(Some(total)));
    println!("Empty bonus: {}", bonus_tip(None));
}`,
      tryItPrompt:
        'Add a `HalfDollar` variant worth 50 cents to `Coin`—notice how `match` immediately reminds you to update `value_in_cents`.',
    },
    quiz: [
      {
        id: 'ch06-q1',
        prompt: 'Why can’t you add `let x: i8 = 5; let y: Option<i8> = Some(5); let sum = x + y;` directly?',
        options: [
          'i8 does not support addition',
          'Option<i8> is a different type from i8 and must be safely unwrapped or matched first',
          'Some(5) is stored on the heap',
          'You must import Option manually',
        ],
        correctIndex: 1,
        explanation:
          'Option<i8> forces you to handle the possibility of None before treating the inner value as a guaranteed i8—eliminating null-pointer crashes.',
      },
      {
        id: 'ch06-q2',
        prompt: 'When is `let Some(val) = opt else { return; };` especially useful?',
        options: [
          'When you want to bind `val` in the current scope and exit early if the pattern fails',
          'When you want to match all 10 variants of a large enum',
          'When you want to loop infinitely',
          'Only inside unsafe blocks',
        ],
        correctIndex: 0,
        explanation:
          'let...else keeps the happy path un-indented while guaranteeing the else block diverges (e.g. return/break/continue) if the pattern does not match.',
      },
      {
        id: 'ch06-q3',
        prompt: 'What does `_ => ()` do as the last arm of a `match` expression?',
        options: [
          'It matches any remaining value without binding it and does nothing',
          'It throws an exception for unmatched values',
          'It matches only Option::None',
          'It prevents the code from compiling',
        ],
        correctIndex: 0,
        explanation:
          'The underscore _ is a catch-all wildcard pattern, and () is the empty unit value.',
      },
    ],
  },
];
