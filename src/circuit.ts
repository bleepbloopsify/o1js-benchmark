import { Field, SmartContract, method, Poseidon } from 'o1js';

export class SimpleCircuit extends SmartContract {

  @method async multiply(a: Field, b: Field) {
    const result = a.mul(b);
    result.assertEquals(result);
  }

  @method async addAndSquare(a: Field, b: Field) {
    const sum = a.add(b);
    const squared = sum.square();
    squared.assertEquals(squared);
  }

  @method async hashAndMultiply(input: Field, multiplier: Field) {
    const hashed = Poseidon.hash([input]);
    const result = hashed.mul(multiplier);
    result.assertEquals(result);
  }

  @method async complexComputation(input: Field) {
    let result = input;
    for (let i = 0; i < 5; i++) {
      result = Poseidon.hash([result, Field(i)]);
      result = result.mul(Field(2));
    }
    result.assertEquals(result);
  }
}