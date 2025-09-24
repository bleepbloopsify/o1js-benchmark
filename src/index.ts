import { Field, Mina, PrivateKey, AccountUpdate } from 'o1js';
import { SimpleCircuit } from './circuit';
import * as v8 from 'v8';
import * as inspector from 'inspector';

interface BenchmarkMetrics {
  operation: string;
  heapUsedBefore: number;
  heapUsedAfter: number;
  externalMemoryBefore: number;
  externalMemoryAfter: number;
  opcodeCount: number;
  compilationOpcodes?: number;
  proofGenerationOpcodes?: number;
  executionTime?: number;
}

class OpcodeBenchmark {
  private metrics: BenchmarkMetrics[] = [];
  private session: inspector.Session | null = null;
  private profilerData: any[] = [];

  constructor() {
    this.session = new inspector.Session();
    this.session.connect();
  }

  private getV8Stats() {
    const stats = v8.getHeapStatistics();
    return {
      heapUsed: stats.used_heap_size,
      externalMemory: stats.external_memory
    };
  }

  private async startProfiling(): Promise<void> {
    if (!this.session) return;
    
    // Enable profiler domain
    await new Promise<void>((resolve, reject) => {
      this.session!.post('Profiler.enable', (err) => {
        if (err) reject(err);
        else resolve();
      });
    });

    // Start precise coverage to track opcodes
    await new Promise<void>((resolve, reject) => {
      this.session!.post('Profiler.startPreciseCoverage', {
        callCount: true,
        detailed: true
      }, (err) => {
        if (err) reject(err);
        else resolve();
      });
    });

    // Start CPU profiler
    await new Promise<void>((resolve, reject) => {
      this.session!.post('Profiler.start', (err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  }

  private async stopProfiling(): Promise<number> {
    if (!this.session) return 0;

    let opcodeCount = 0;

    // Get precise coverage data
    const coverageData = await new Promise<any>((resolve, reject) => {
      this.session!.post('Profiler.takePreciseCoverage', (err, params) => {
        if (err) reject(err);
        else resolve(params);
      });
    });

    // Calculate opcode count from coverage data
    if (coverageData && coverageData.result) {
      for (const script of coverageData.result) {
        for (const func of script.functions) {
          for (const range of func.ranges) {
            opcodeCount += range.count || 0;
          }
        }
      }
    }

    // Stop CPU profiler
    const profile = await new Promise<any>((resolve, reject) => {
      this.session!.post('Profiler.stop', (err, params) => {
        if (err) reject(err);
        else resolve(params);
      });
    });

    // Add sample count from CPU profile as additional opcode estimate
    if (profile && profile.profile && profile.profile.samples) {
      opcodeCount += profile.profile.samples.length;
    }

    // Stop precise coverage
    await new Promise<void>((resolve, reject) => {
      this.session!.post('Profiler.stopPreciseCoverage', (err) => {
        if (err) reject(err);
        else resolve();
      });
    });

    return opcodeCount;
  }

  async benchmarkOperation(name: string, operation: () => Promise<void> | void): Promise<void> {
    console.log(`\n📊 Benchmarking: ${name}`);
    
    const statsBefore = this.getV8Stats();
    if (global.gc) global.gc();
    
    const startTime = performance.now();
    
    // Start V8 profiling to track opcodes
    await this.startProfiling();
    
    try {
      if (operation.constructor.name === 'AsyncFunction') {
        await (operation as () => Promise<void>)();
      } else {
        (operation as () => void)();
      }
    } finally {
      // Stop profiling and get opcode count
      const opcodeCount = await this.stopProfiling();
      const endTime = performance.now();
      const statsAfter = this.getV8Stats();

      const metric: BenchmarkMetrics = {
        operation: name,
        heapUsedBefore: statsBefore.heapUsed,
        heapUsedAfter: statsAfter.heapUsed,
        externalMemoryBefore: statsBefore.externalMemory,
        externalMemoryAfter: statsAfter.externalMemory,
        opcodeCount: opcodeCount,
        executionTime: endTime - startTime
      };

      this.metrics.push(metric);
      this.printMetric(metric);
    }
  }

  private printMetric(metric: BenchmarkMetrics): void {
    console.log(`  🔢 JS Opcodes Executed: ${metric.opcodeCount.toLocaleString()}`);
    console.log(`  ⏱️  Execution Time: ${metric.executionTime?.toFixed(2)}ms`);
    console.log(`  💾 Heap Change: ${((metric.heapUsedAfter - metric.heapUsedBefore) / 1024 / 1024).toFixed(2)} MB`);
    console.log(`  🌐 External Memory Change: ${((metric.externalMemoryAfter - metric.externalMemoryBefore) / 1024 / 1024).toFixed(2)} MB`);
  }

  printSummary(): void {
    console.log('\n' + '='.repeat(70));
    console.log('📈 BENCHMARK SUMMARY');
    console.log('='.repeat(70));
    
    this.metrics.forEach((metric, index) => {
      console.log(`${index + 1}. ${metric.operation}`);
      console.log(`   JS Opcodes: ${metric.opcodeCount.toLocaleString()}`);
      console.log(`   Time: ${metric.executionTime?.toFixed(2)}ms`);
      console.log(`   Heap Impact: ${((metric.heapUsedAfter - metric.heapUsedBefore) / 1024 / 1024).toFixed(2)} MB`);
      console.log('');
    });

    const totalOpcodes = this.metrics.reduce((sum, m) => sum + m.opcodeCount, 0);
    const totalTime = this.metrics.reduce((sum, m) => sum + (m.executionTime || 0), 0);
    console.log(`🎯 Total JS Opcodes Executed: ${totalOpcodes.toLocaleString()}`);
    console.log(`⏱️  Total Execution Time: ${totalTime.toFixed(2)}ms`);
    console.log(`📊 Average Opcodes/ms: ${(totalOpcodes / Math.max(totalTime, 1)).toLocaleString()}`);
  }

  cleanup(): void {
    if (this.session) {
      this.session.disconnect();
    }
  }
}

async function main() {
  console.log('🚀 Starting o1js Circuit Opcode Benchmark');
  console.log('Using V8 inspection for detailed performance analysis\n');

  const benchmark = new OpcodeBenchmark();
  
  // Initialize Mina local blockchain
  const Local = await Mina.LocalBlockchain({ proofsEnabled: true });
  Mina.setActiveInstance(Local);

  const deployerAccount = Local.testAccounts[0];
  const deployerAddress = deployerAccount.key.toPublicKey();
  const zkAppPrivateKey = PrivateKey.random();
  const zkAppAddress = zkAppPrivateKey.toPublicKey();

  let zkApp: SimpleCircuit;

  // Benchmark ONLY circuit compilation
  await benchmark.benchmarkOperation('Circuit .compile()', async () => {
    await SimpleCircuit.compile();
  });

  // Create the circuit instance (without benchmarking)
  zkApp = new SimpleCircuit(zkAppAddress);

  // Benchmark ONLY the proving for deployment
  let deploymentTxn: any;
  await benchmark.benchmarkOperation('Deployment Transaction Creation', async () => {
    deploymentTxn = await Mina.transaction(deployerAddress, async () => {
      AccountUpdate.fundNewAccount(deployerAddress);
      zkApp.deploy();
    });
  });

  await benchmark.benchmarkOperation('Deployment .prove()', async () => {
    await deploymentTxn.prove();
  });

  // Complete deployment
  await deploymentTxn.sign([deployerAccount.key, zkAppPrivateKey]).send();

  // Benchmark different method operations separately
  
  // Simple multiplication
  let multiplyTxn: any;
  await benchmark.benchmarkOperation('Multiply Transaction Creation', async () => {
    multiplyTxn = await Mina.transaction(deployerAddress, async () => {
      await zkApp.multiply(Field(7), Field(11));
    });
  });

  await benchmark.benchmarkOperation('Multiply .prove()', async () => {
    await multiplyTxn.prove();
  });
  await multiplyTxn.sign([deployerAccount.key]).send();

  // Addition and square
  let addSquareTxn: any;
  await benchmark.benchmarkOperation('AddSquare Transaction Creation', async () => {
    addSquareTxn = await Mina.transaction(deployerAddress, async () => {
      await zkApp.addAndSquare(Field(5), Field(3));
    });
  });

  await benchmark.benchmarkOperation('AddSquare .prove()', async () => {
    await addSquareTxn.prove();
  });
  await addSquareTxn.sign([deployerAccount.key]).send();

  // Hash and multiply (Poseidon operation)
  let hashMultiplyTxn: any;
  await benchmark.benchmarkOperation('HashMultiply Transaction Creation', async () => {
    hashMultiplyTxn = await Mina.transaction(deployerAddress, async () => {
      await zkApp.hashAndMultiply(Field(42), Field(3));
    });
  });

  await benchmark.benchmarkOperation('HashMultiply .prove()', async () => {
    await hashMultiplyTxn.prove();
  });
  await hashMultiplyTxn.sign([deployerAccount.key]).send();

  // Complex computation (most expensive)
  let complexTxn: any;
  await benchmark.benchmarkOperation('Complex Transaction Creation', async () => {
    complexTxn = await Mina.transaction(deployerAddress, async () => {
      await zkApp.complexComputation(Field(100));
    });
  });

  await benchmark.benchmarkOperation('Complex .prove()', async () => {
    await complexTxn.prove();
  });
  await complexTxn.sign([deployerAccount.key]).send();

  benchmark.printSummary();
  benchmark.cleanup();
}

// Handle errors gracefully
main().catch((error) => {
  console.error('❌ Benchmark failed:', error);
  process.exit(1);
});