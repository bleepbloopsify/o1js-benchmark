# o1js benchmarking (with profiling) Proof of Concept

Vibe-coded benchmarking with v8 profiler. (node context only).
For web context, we can use `puppeteer`, theoretically.

`pnpm benchmark`

```

> o1js-benchmark@1.0.0 benchmark /Users/leonchou/github/o1js-benchmark
> node --inspect --expose-gc dist/index.js

🚀 Starting o1js Circuit Opcode Benchmark
Using V8 inspection for detailed performance analysis


📊 Benchmarking: Circuit .compile()
  🔢 JS Opcodes Executed: 29,659,346
  ⏱️  Execution Time: 1255.85ms
  💾 Heap Change: 195.25 MB
  🌐 External Memory Change: 16.28 MB

📊 Benchmarking: Deployment Transaction Creation
  🔢 JS Opcodes Executed: 253,799
  ⏱️  Execution Time: 186.76ms
  💾 Heap Change: -136.69 MB
  🌐 External Memory Change: -16.24 MB

📊 Benchmarking: Deployment .prove()
  🔢 JS Opcodes Executed: 1,547
  ⏱️  Execution Time: 146.55ms
  💾 Heap Change: -14.90 MB
  🌐 External Memory Change: -0.00 MB

📊 Benchmarking: Multiply Transaction Creation
  🔢 JS Opcodes Executed: 109,840
  ⏱️  Execution Time: 182.18ms
  💾 Heap Change: -4.22 MB
  🌐 External Memory Change: -0.03 MB

📊 Benchmarking: Multiply .prove()
  🔢 JS Opcodes Executed: 3,550,544
  ⏱️  Execution Time: 9705.56ms
  💾 Heap Change: 14.60 MB
  🌐 External Memory Change: 0.09 MB

📊 Benchmarking: AddSquare Transaction Creation
  🔢 JS Opcodes Executed: 116,787
  ⏱️  Execution Time: 188.38ms
  💾 Heap Change: 3.89 MB
  🌐 External Memory Change: -0.02 MB

📊 Benchmarking: AddSquare .prove()
  🔢 JS Opcodes Executed: 815,712
  ⏱️  Execution Time: 7486.78ms
  💾 Heap Change: 19.91 MB
  🌐 External Memory Change: 0.05 MB

📊 Benchmarking: HashMultiply Transaction Creation
  🔢 JS Opcodes Executed: 136,633
  ⏱️  Execution Time: 196.97ms
  💾 Heap Change: -10.15 MB
  🌐 External Memory Change: -0.09 MB

📊 Benchmarking: HashMultiply .prove()
  🔢 JS Opcodes Executed: 799,049
  ⏱️  Execution Time: 6993.97ms
  💾 Heap Change: 17.94 MB
  🌐 External Memory Change: 0.05 MB

📊 Benchmarking: Complex Transaction Creation
  🔢 JS Opcodes Executed: 181,808
  ⏱️  Execution Time: 214.87ms
  💾 Heap Change: -20.13 MB
  🌐 External Memory Change: -0.10 MB

📊 Benchmarking: Complex .prove()
  🔢 JS Opcodes Executed: 878,654
  ⏱️  Execution Time: 7658.53ms
  💾 Heap Change: 30.99 MB
  🌐 External Memory Change: 0.44 MB

======================================================================
📈 BENCHMARK SUMMARY
======================================================================
1. Circuit .compile()
   JS Opcodes: 29,659,346
   Time: 1255.85ms
   Heap Impact: 195.25 MB

2. Deployment Transaction Creation
   JS Opcodes: 253,799
   Time: 186.76ms
   Heap Impact: -136.69 MB

3. Deployment .prove()
   JS Opcodes: 1,547
   Time: 146.55ms
   Heap Impact: -14.90 MB

4. Multiply Transaction Creation
   JS Opcodes: 109,840
   Time: 182.18ms
   Heap Impact: -4.22 MB

5. Multiply .prove()
   JS Opcodes: 3,550,544
   Time: 9705.56ms
   Heap Impact: 14.60 MB

6. AddSquare Transaction Creation
   JS Opcodes: 116,787
   Time: 188.38ms
   Heap Impact: 3.89 MB

7. AddSquare .prove()
   JS Opcodes: 815,712
   Time: 7486.78ms
   Heap Impact: 19.91 MB

8. HashMultiply Transaction Creation
   JS Opcodes: 136,633
   Time: 196.97ms
   Heap Impact: -10.15 MB

9. HashMultiply .prove()
   JS Opcodes: 799,049
   Time: 6993.97ms
   Heap Impact: 17.94 MB

10. Complex Transaction Creation
   JS Opcodes: 181,808
   Time: 214.87ms
   Heap Impact: -20.13 MB

11. Complex .prove()
   JS Opcodes: 878,654
   Time: 7658.53ms
   Heap Impact: 30.99 MB

🎯 Total JS Opcodes Executed: 36,503,719
⏱️  Total Execution Time: 34216.39ms
📊 Average Opcodes/ms: 1,066.849
```
