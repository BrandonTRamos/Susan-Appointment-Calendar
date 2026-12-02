import { AspectPriority, Aspects, CfnResource } from 'aws-cdk-lib';
import { CfnFunction } from 'aws-cdk-lib/aws-lambda';
import type { IConstruct } from 'constructs';

/**
 * The Node.js major version every backend function runs on: the one place it is said. The tooling
 * stays on the version `.nvmrc` names, on purpose (README, "Node versions"). To move the functions
 * to the next version, change this.
 */
export const BACKEND_NODE_VERSION = 24;

/**
 * The backend's one rule for its functions' runtime, in place of a runtime on each function
 * definition. At synthesis, every Lambda function under `backendStack` whose runtime is a Node.js
 * older than `BACKEND_NODE_VERSION` is raised to it: ours, Amplify's own (such as its branch linker,
 * which Amplify fixes at an older Node.js), the CDK's own (made as raw `AWS::Lambda::Function`
 * resources), ones in nested stacks and ones made after this is called. A function on that version
 * or a newer one, or on another language, is left as it is. Nothing is lowered. `npm run synth`
 * checks the real backend, as a sandbox and as a branch deploy.
 */
export function raiseNodeVersion(backendStack: IConstruct): void {
  Aspects.of(backendStack).add(
    {
      visit(node) {
        const runtime = lambdaRuntime(node);
        if (!runtime) return;
        const major = nodeMajor(runtime.value);
        if (major !== undefined && major < BACKEND_NODE_VERSION)
          runtime.set(nodeRuntime(BACKEND_NODE_VERSION));
      },
    },
    { priority: AspectPriority.MUTATING },
  );
}

/** The runtime of a Lambda function resource, to read and to set; undefined for any other construct. */
function lambdaRuntime(
  node: IConstruct,
): { value: unknown; set(runtime: string): void } | undefined {
  if (node instanceof CfnFunction)
    return { value: node.runtime, set: (runtime) => (node.runtime = runtime) };
  if (CfnResource.isCfnResource(node) && node.cfnResourceType === 'AWS::Lambda::Function') {
    // A raw resource keeps the properties it was made with, unrendered.
    const properties = (node as unknown as { _cfnProperties: { Runtime?: unknown } })
      ._cfnProperties;
    return {
      value: properties.Runtime,
      set: (runtime) => node.addPropertyOverride('Runtime', runtime),
    };
  }
  return undefined;
}

/** The Lambda runtime name of a Node.js major version, such as `nodejs24.x`. */
function nodeRuntime(major: number): string {
  return `nodejs${major}.x`;
}

/**
 * The Node.js major version of a runtime name such as `nodejs22.x`; undefined for another language,
 * and for a runtime that is not a plain name. `npm run synth` reads the templates with it too.
 */
export function nodeMajor(runtime: unknown): number | undefined {
  const major = Number(/\d+/.exec(String(runtime))?.[0]);
  return Number.isInteger(major) && runtime === nodeRuntime(major) ? major : undefined;
}
