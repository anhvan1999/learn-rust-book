import React from 'react';
import type { DiagramId } from '@/data/types';
import styles from './ConceptDiagram.module.css';

interface ConceptDiagramProps {
  id: DiagramId;
}

export function ConceptDiagram({ id }: ConceptDiagramProps) {
  switch (id) {
    case 'stack-heap-move':
      return (
        <figure className={styles.figure}>
          <figcaption className={styles.caption}>
            Visual Model · Ownership Move (`let s2 = s1;`)
          </figcaption>
          <div className={styles.splitGrid}>
            <div className={styles.panel}>
              <div className={styles.panelTitle}>Stack Frame</div>
              <div className={`${styles.memBox} ${styles.memInvalid}`}>
                <div className={styles.memHeader}>
                  <code>s1</code> <span className={styles.badgeErr}>moved / invalid</span>
                </div>
                <div className={styles.memRow}><span>ptr</span><code>0x7f1a</code></div>
                <div className={styles.memRow}><span>len</span><code>5</code></div>
                <div className={styles.memRow}><span>cap</span><code>5</code></div>
              </div>
              <div className={`${styles.memBox} ${styles.memActive}`}>
                <div className={styles.memHeader}>
                  <code>s2</code> <span className={styles.badgeOk}>sole owner</span>
                </div>
                <div className={styles.memRow}><span>ptr</span><code>0x7f1a →</code></div>
                <div className={styles.memRow}><span>len</span><code>5</code></div>
                <div className={styles.memRow}><span>cap</span><code>5</code></div>
              </div>
            </div>
            <div className={styles.panel}>
              <div className={styles.panelTitle}>Heap Memory (0x7f1a)</div>
              <div className={styles.byteStrip}>
                {['h', 'e', 'l', 'l', 'o'].map((ch, i) => (
                  <div key={i} className={styles.byteCell}>
                    <span className={styles.byteIdx}>{i}</span>
                    <code>{ch}</code>
                  </div>
                ))}
              </div>
              <p className={styles.note}>
                Only the 24-byte stack header is copied—zero heap copy! Invalidating <code>s1</code> guarantees the heap buffer is freed <strong>once</strong> when <code>s2</code> drops.
              </p>
            </div>
          </div>
        </figure>
      );

    case 'borrow-nll':
      return (
        <figure className={styles.figure}>
          <figcaption className={styles.caption}>
            Visual Model · Non-Lexical Lifetimes (NLL) Borrow Timeline
          </figcaption>
          <div className={styles.timeline}>
            <div className={styles.timeRow}>
              <code>let mut s = String::from(&quot;hi&quot;);</code>
              <span className={styles.barOwner}>owner alive</span>
            </div>
            <div className={styles.timeRow}>
              <code>let r1 = &amp;s; let r2 = &amp;s;</code>
              <span className={styles.barShared}>shared borrows (&amp;T) active</span>
            </div>
            <div className={styles.timeRow}>
              <code>println!(&quot;&#123;r1&#125; &#123;r2&#125;&quot;);</code>
              <span className={styles.barSharedEnd}>last use → shared borrows END here</span>
            </div>
            <div className={styles.timeRow}>
              <code>let r3 = &amp;mut s; r3.push(&apos;!&apos;);</code>
              <span className={styles.barMut}>exclusive &amp;mut T safe now!</span>
            </div>
          </div>
        </figure>
      );

    case 'slice-fat-pointer':
      return (
        <figure className={styles.figure}>
          <figcaption className={styles.caption}>
            Visual Model · String Slice (`&amp;str`) Fat Pointer View
          </figcaption>
          <div className={styles.splitGrid}>
            <div className={styles.panel}>
              <div className={styles.panelTitle}>Stack · `word: &amp;str` (16 bytes)</div>
              <div className={`${styles.memBox} ${styles.memActive}`}>
                <div className={styles.memRow}><span>ptr</span><code>heap + 6 bytes →</code></div>
                <div className={styles.memRow}><span>len</span><code>4 bytes</code></div>
              </div>
            </div>
            <div className={styles.panel}>
              <div className={styles.panelTitle}>Heap · Owned by `s: String`</div>
              <div className={styles.byteStrip}>
                {['h', 'e', 'l', 'l', 'o', ' ', 'r', 'u', 's', 't'].map((ch, i) => (
                  <div
                    key={i}
                    className={`${styles.byteCell} ${i >= 6 ? styles.byteHighlight : ''}`}
                  >
                    <span className={styles.byteIdx}>{i}</span>
                    <code>{ch === ' ' ? '␣' : ch}</code>
                  </div>
                ))}
              </div>
              <p className={styles.note}>
                <code>&amp;s[6..10]</code> borrows bytes 6–9 in-place with zero allocation. Because it borrows <code>s</code>, the compiler stops <code>s.clear()</code> while <code>word</code> is still in use.
              </p>
            </div>
          </div>
        </figure>
      );

    case 'enum-option-layout':
      return (
        <figure className={styles.figure}>
          <figcaption className={styles.caption}>
            Visual Model · Tagged Union Layout (`Option&lt;i32&gt;` vs Null-Pointer Optimization)
          </figcaption>
          <div className={styles.flowRow}>
            <div className={styles.flowCard}>
              <span className={styles.flowTag}>Some(42)</span>
              <div className={styles.byteStrip}>
                <div className={`${styles.byteCell} ${styles.byteHighlight}`}>
                  <span className={styles.byteIdx}>tag</span>
                  <code>1</code>
                </div>
                <div className={styles.byteCell}>
                  <span className={styles.byteIdx}>val</span>
                  <code>42</code>
                </div>
              </div>
            </div>
            <div className={styles.flowCard}>
              <span className={styles.flowTag}>None</span>
              <div className={styles.byteStrip}>
                <div className={styles.byteCell}>
                  <span className={styles.byteIdx}>tag</span>
                  <code>0</code>
                </div>
                <div className={styles.byteCell}>
                  <span className={styles.byteIdx}>val</span>
                  <code>—</code>
                </div>
              </div>
            </div>
            <div className={styles.flowCard}>
              <span className={styles.flowTag}>Option&lt;&amp;T&gt;</span>
              <p className={styles.note}>
                Since <code>&amp;T</code> can never be 0, Rust stores <code>None</code> as 0x0 — <strong>zero extra tag bytes!</strong>
              </p>
            </div>
          </div>
        </figure>
      );

    case 'vec-reallocation':
      return (
        <figure className={styles.figure}>
          <figcaption className={styles.caption}>
            Visual Model · Why Pushing to a Full `Vec&lt;T&gt;` Invalidates Existing Element References
          </figcaption>
          <div className={styles.flowRow}>
            <div className={styles.flowCard}>
              <span className={styles.flowTag}>1. Full (len=2, cap=2)</span>
              <div className={styles.byteStrip}>
                <div className={`${styles.byteCell} ${styles.byteHighlight}`}><span className={styles.byteIdx}>0</span><code>10</code></div>
                <div className={styles.byteCell}><span className={styles.byteIdx}>1</span><code>20</code></div>
              </div>
              <p className={styles.note}><code>first = &amp;v[0]</code> points to Old Addr</p>
            </div>
            <div className={styles.flowArrow}>→ push(30) →</div>
            <div className={styles.flowCard}>
              <span className={styles.flowTag}>2. Reallocated (len=3, cap=4)</span>
              <div className={styles.byteStrip}>
                <div className={styles.byteCell}><span className={styles.byteIdx}>0</span><code>10</code></div>
                <div className={styles.byteCell}><span className={styles.byteIdx}>1</span><code>20</code></div>
                <div className={styles.byteCell}><span className={styles.byteIdx}>2</span><code>30</code></div>
                <div className={styles.byteCell}><span className={styles.byteIdx}>3</span><code>_</code></div>
              </div>
              <p className={styles.note}>Old memory freed! Borrow checker stops <code>first</code> from dangling.</p>
            </div>
          </div>
        </figure>
      );

    case 'utf8-string':
      return (
        <figure className={styles.figure}>
          <figcaption className={styles.caption}>
            Visual Model · UTF-8 Variable-Width Bytes in `String::from(&quot;Aé🦀&quot;)`
          </figcaption>
          <div className={styles.byteStrip}>
            <div className={styles.byteCell}><span className={styles.byteIdx}>b0 · 1B</span><code>&apos;A&apos;</code></div>
            <div className={`${styles.byteCell} ${styles.byteHighlight}`}><span className={styles.byteIdx}>b1–b2 · 2B</span><code>&apos;é&apos;</code></div>
            <div className={styles.byteCell}><span className={styles.byteIdx}>b3–b6 · 4B</span><code>&apos;🦀&apos;</code></div>
          </div>
          <p className={styles.note}>
            <code>.len()</code> is <strong>7 bytes</strong>, while <code>.chars().count()</code> is <strong>3 Unicode scalars</strong>. That is why <code>s[1]</code> is forbidden—byte index 2 lands right inside <code>&apos;é&apos;</code>!
          </p>
        </figure>
      );

    case 'result-railway':
      return (
        <figure className={styles.figure}>
          <figcaption className={styles.caption}>
            Visual Model · Railway Error Propagation with `?`
          </figcaption>
          <div className={styles.timeline}>
            <div className={styles.timeRow}>
              <code>read_file()?</code>
              <span className={styles.barShared}>Ok(text) ──▶ continues to next line</span>
            </div>
            <div className={styles.timeRow}>
              <code>parse_cfg()?</code>
              <span className={styles.barShared}>Ok(cfg)  ──▶ returns Ok(cfg)</span>
            </div>
            <div className={styles.timeRow}>
              <code>Any step Err(e)?</code>
              <span className={styles.barMut}>Err(e.into()) ──▶ exits function immediately!</span>
            </div>
          </div>
        </figure>
      );

    case 'monomorphization':
      return (
        <figure className={styles.figure}>
          <figcaption className={styles.caption}>
            Visual Model · Compile-Time Monomorphization (Zero Runtime Cost)
          </figcaption>
          <div className={styles.flowRow}>
            <div className={styles.flowCard}>
              <span className={styles.flowTag}>Source Code</span>
              <code>fn max&lt;T: Ord&gt;(a: T, b: T) -&gt; T</code>
              <p className={styles.note}>Write once, reuse for any ordered type.</p>
            </div>
            <div className={styles.flowArrow}>rustc compiles →</div>
            <div className={styles.flowCard}>
              <span className={styles.flowTag}>Generated Machine Code</span>
              <div className={styles.stackList}>
                <code>fn max_i32(a: i32, b: i32) -&gt; i32</code>
                <code>fn max_str(a: &amp;str, b: &amp;str) -&gt; &amp;str</code>
              </div>
              <p className={styles.note}>No boxing, no vtable lookup—identical speed to hand-written functions.</p>
            </div>
          </div>
        </figure>
      );

    case 'lifetime-overlap':
      return (
        <figure className={styles.figure}>
          <figcaption className={styles.caption}>
            Visual Model · Generic Lifetime `&apos;a` = Overlapping Scope Intersection
          </figcaption>
          <div className={styles.timeline}>
            <div className={styles.timeRow}>
              <code>outer: String</code>
              <span className={styles.barOwner}>───────────── lives full outer block ─────────────</span>
            </div>
            <div className={styles.timeRow}>
              <code>inner: String</code>
              <span className={styles.barShared}>─────── lives inner block only ───────</span>
            </div>
            <div className={styles.timeRow}>
              <code>res: &amp;&apos;a str</code>
              <span className={styles.barMut}>valid ONLY inside shorter overlapping region (&apos;a)</span>
            </div>
          </div>
        </figure>
      );

    case 'smart-pointers-matrix':
      return (
        <figure className={styles.figure}>
          <figcaption className={styles.caption}>
            Decision Map · Choosing the Right Smart Pointer in Rust
          </figcaption>
          <div className={styles.matrixGrid}>
            <div className={styles.flowCard}>
              <span className={styles.flowTag}>Box&lt;T&gt;</span>
              <p className={styles.note}><strong>1 owner</strong> · Heap · Compile-time borrows. Use for recursive types &amp; trait objects.</p>
            </div>
            <div className={styles.flowCard}>
              <span className={styles.flowTag}>Rc&lt;T&gt;</span>
              <p className={styles.note}><strong>N owners</strong> · Single thread · Immutable by default. Cheap ref-count clone.</p>
            </div>
            <div className={styles.flowCard}>
              <span className={styles.flowTag}>RefCell&lt;T&gt;</span>
              <p className={styles.note}><strong>1 owner</strong> · Single thread · Runtime-checked interior mutability.</p>
            </div>
            <div className={styles.flowCard}>
              <span className={styles.flowTag}>Arc&lt;Mutex&lt;T&gt;&gt;</span>
              <p className={styles.note}><strong>N owners</strong> · Multi-thread · Atomic ref-count + mutual exclusion lock.</p>
            </div>
          </div>
        </figure>
      );

    case 'channel-vs-mutex':
      return (
        <figure className={styles.figure}>
          <figcaption className={styles.caption}>
            Visual Model · Message Passing (`mpsc`) vs. Shared State (`Arc&lt;Mutex&lt;T&gt;&gt;`)
          </figcaption>
          <div className={styles.splitGrid}>
            <div className={styles.panel}>
              <div className={styles.panelTitle}>mpsc Channel (Ownership Transfer)</div>
              <p className={styles.note}>
                <code>tx1.send(msg)</code> &amp; <code>tx2.send(msg)</code> → <strong>move ownership</strong> into queue → single <code>rx.recv()</code>. Zero shared mutation!
              </p>
            </div>
            <div className={styles.panel}>
              <div className={styles.panelTitle}>Arc&lt;Mutex&lt;T&gt;&gt; (Guarded Shared State)</div>
              <p className={styles.note}>
                Multiple threads hold <code>Arc::clone</code> → call <code>.lock()</code> → get exclusive <code>MutexGuard</code> → unlocks automatically on <code>Drop</code>.
              </p>
            </div>
          </div>
        </figure>
      );

    case 'async-poll-loop':
      return (
        <figure className={styles.figure}>
          <figcaption className={styles.caption}>
            Visual Model · Cooperative Async Execution (`Future::poll`)
          </figcaption>
          <div className={styles.flowRow}>
            <div className={styles.flowCard}>
              <span className={styles.flowTag}>1. Executor Polls</span>
              <code>fut.poll(&amp;mut cx)</code>
            </div>
            <div className={styles.flowArrow}>→</div>
            <div className={styles.flowCard}>
              <span className={styles.flowTag}>2a. Poll::Pending</span>
              <p className={styles.note}>Registers <code>Waker</code> &amp; yields thread to other tasks.</p>
            </div>
            <div className={styles.flowArrow}>or</div>
            <div className={styles.flowCard}>
              <span className={styles.flowTag}>2b. Poll::Ready(val)</span>
              <p className={styles.note}>Task completes and returns output!</p>
            </div>
          </div>
        </figure>
      );

    case 'vtable-dyn':
      return (
        <figure className={styles.figure}>
          <figcaption className={styles.caption}>
            Visual Model · Dynamic Dispatch Fat Pointer (`Box&lt;dyn Draw&gt;`)
          </figcaption>
          <div className={styles.splitGrid}>
            <div className={styles.panel}>
              <div className={styles.panelTitle}>Fat Pointer (16 bytes)</div>
              <div className={`${styles.memBox} ${styles.memActive}`}>
                <div className={styles.memRow}><span>data_ptr</span><code>→ Button &#123; label &#125;</code></div>
                <div className={styles.memRow}><span>vtable_ptr</span><code>→ Button&apos;s Draw table</code></div>
              </div>
            </div>
            <div className={styles.panel}>
              <div className={styles.panelTitle}>Button Vtable (Static Read-Only)</div>
              <div className={styles.stackList}>
                <code>drop_in_place: fn(*mut ())</code>
                <code>size: 24, align: 8</code>
                <code>draw: Button::draw</code>
              </div>
            </div>
          </div>
        </figure>
      );

    case 'threadpool-arch':
      return (
        <figure className={styles.figure}>
          <figcaption className={styles.caption}>
            Visual Model · Chapter 21 Bounded `ThreadPool` Architecture
          </figcaption>
          <div className={styles.flowRow}>
            <div className={styles.flowCard}>
              <span className={styles.flowTag}>Main Thread</span>
              <code>pool.execute(job)</code>
              <p className={styles.note}>Sends <code>Box&lt;dyn FnOnce() + Send&gt;</code> via <code>mpsc::Sender</code></p>
            </div>
            <div className={styles.flowArrow}>→</div>
            <div className={styles.flowCard}>
              <span className={styles.flowTag}>Shared Queue</span>
              <code>Arc&lt;Mutex&lt;Receiver&gt;&gt;</code>
              <p className={styles.note}>Lock drops right after <code>.recv()</code></p>
            </div>
            <div className={styles.flowArrow}>→</div>
            <div className={styles.flowCard}>
              <span className={styles.flowTag}>Workers 0..N</span>
              <p className={styles.note}>Run jobs in parallel; exit cleanly when <code>Sender</code> drops</p>
            </div>
          </div>
        </figure>
      );
  }
}
