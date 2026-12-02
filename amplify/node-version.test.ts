import { App, CfnResource, NestedStack, Stack } from 'aws-cdk-lib';
import { Template } from 'aws-cdk-lib/assertions';
import { Code, Function, Runtime, RuntimeFamily } from 'aws-cdk-lib/aws-lambda';
import type { Construct } from 'constructs';
import { describe, expect, it } from 'vitest';
import { raiseNodeVersion } from './node-version';

const makeStack = () => new Stack(new App(), 'Backend');

/** A Lambda function with an empty inline handler, on the runtime given. */
function lambda(scope: Construct, id: string, runtime: Runtime) {
  return new Function(scope, id, {
    runtime,
    handler: 'index.handler',
    code: Code.fromInline('exports.handler = async () => {}'),
  });
}

/** A function made as a raw `AWS::Lambda::Function` resource, as the CDK makes its own providers. */
function rawLambda(scope: Construct, id: string, runtime: string) {
  return new CfnResource(scope, id, {
    type: 'AWS::Lambda::Function',
    properties: {
      Runtime: runtime,
      Handler: 'index.handler',
      Role: 'arn:aws:iam::123456789012:role/function',
      Code: { ZipFile: 'exports.handler = async () => {}' },
    },
  });
}

/** Each function's runtime in the synthesized template of a stack, by the id it was given. */
function runtimes(stack: Stack): Record<string, string> {
  const functions = Template.fromStack(stack).findResources('AWS::Lambda::Function');
  return Object.fromEntries(
    Object.entries(functions).map(([id, resource]) => [
      id.replace(/[0-9A-F]{8}$/, ''),
      resource.Properties.Runtime,
    ]),
  );
}

// The first synthesis in a test worker loads much of the CDK, which can take over Vitest's usual
// five seconds while the whole suite runs at once.
describe("the backend's Node.js version", { timeout: 30_000 }, () => {
  it('raises a function on Node.js 22 to Node.js 24', () => {
    const backend = makeStack();
    lambda(backend, 'sendTexts', Runtime.NODEJS_22_X);
    raiseNodeVersion(backend);

    expect(runtimes(backend)).toEqual({ sendTexts: 'nodejs24.x' });
  });

  it('leaves a function on Node.js 24 as it is', () => {
    const backend = makeStack();
    lambda(backend, 'tableManager', Runtime.NODEJS_24_X);
    raiseNodeVersion(backend);

    expect(runtimes(backend)).toEqual({ tableManager: 'nodejs24.x' });
  });

  it('leaves a function on a newer Node.js as it is, never lowering it', () => {
    const backend = makeStack();
    const nodejs26 = new Runtime('nodejs26.x', RuntimeFamily.NODEJS, { supportsInlineCode: true });
    lambda(backend, 'newer', nodejs26);
    raiseNodeVersion(backend);

    expect(runtimes(backend)).toEqual({ newer: 'nodejs26.x' });
  });

  it('leaves a function on another language as it is', () => {
    const backend = makeStack();
    lambda(backend, 'bucketDeployment', Runtime.PYTHON_3_13);
    raiseNodeVersion(backend);

    expect(runtimes(backend)).toEqual({ bucketDeployment: 'python3.13' });
  });

  it('raises a function made as a raw resource, and leaves one on another language beside it', () => {
    const backend = makeStack();
    rawLambda(backend, 'autoDeleteObjects', 'nodejs22.x');
    rawLambda(backend, 'bucketDeployment', 'python3.13');
    raiseNodeVersion(backend);

    expect(runtimes(backend)).toEqual({
      autoDeleteObjects: 'nodejs24.x',
      bucketDeployment: 'python3.13',
    });
  });

  it('raises a function in a nested stack', () => {
    const backend = makeStack();
    const data = new NestedStack(backend, 'data');
    lambda(data, 'calendarCommands', Runtime.NODEJS_22_X);
    raiseNodeVersion(backend);

    expect(runtimes(data)).toEqual({ calendarCommands: 'nodejs24.x' });
  });

  it('raises a function made after it is applied, as Amplify makes its branch linker', () => {
    const backend = makeStack();
    raiseNodeVersion(backend);
    lambda(backend, 'branchLinker', Runtime.NODEJS_22_X);
    const later = new NestedStack(backend, 'function');
    lambda(later, 'addedLater', Runtime.NODEJS_20_X);

    expect(runtimes(backend)).toEqual({ branchLinker: 'nodejs24.x' });
    expect(runtimes(later)).toEqual({ addedLater: 'nodejs24.x' });
  });
});
