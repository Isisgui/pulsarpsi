import type { MODEL } from "../1-MODEL/index.ts";

const test: MODEL["PROCEDURE"]["test"] = {
  async runTest(test) {
    const layers = Object.entries(test ?? {});
    const slices = layers.reduce<
      {
        slicePath: string;
        sliceTest: MODEL["Data"]["Test"][string][string];
      }[]
    >(
      (allSlices, [layerName, layerTest]) => [
        ...allSlices,
        ...Object.entries(layerTest ?? {}).map(([sliceName, sliceTest]) => ({
          slicePath: `${layerName}.${sliceName}`,
          sliceTest,
        })),
      ],
      [],
    );
    const methods = slices.reduce<
      {
        methodPath: string;
        methodTest: MODEL["Data"]["Test"][string][string][string];
      }[]
    >(
      (allMethods, { slicePath, sliceTest }) => [
        ...allMethods,
        ...Object.entries(sliceTest ?? {}).map(([methodName, methodTest]) => ({
          methodPath: `${slicePath}.${methodName}`,
          methodTest,
        })),
      ],
      [],
    );

    const groups = [
      test,
      ...layers.map(([, layerTest]) => layerTest),
      ...slices.map(({ sliceTest }) => sliceTest),
    ];

    if (
      !groups.every((group) => group && typeof group == "object") ||
      !methods.every(({ methodTest }) => typeof methodTest == "function")
    ) {
      throw new Error(
        "test must map layers to slices to methods to test functions",
      );
    }

    const results = await methods.reduce(
      async (previousResults, { methodPath, methodTest }) => {
        const earlierResults = await previousResults;
        let assertions: [string, boolean][] = [["ERROR", false]];

        try {
          assertions = Object.entries(await methodTest());
        } catch (error) {
          console.log(`! - ${methodPath} ERROR:\n----------\n`, error);
        }

        if (assertions.length == 0) {
          return [...earlierResults, `➖ - ${methodPath} (skipped)`];
        }

        return [
          ...earlierResults,
          ...assertions.map(
            ([assertionName, passed]) =>
              `${passed === true ? "✅" : "❌"} - ${methodPath}.${assertionName}`,
          ),
        ];
      },
      Promise.resolve<string[]>([]),
    );
    const skippedTests = results.filter((result) => result.startsWith("➖"));
    const gradedTests = results.filter((result) => !result.startsWith("➖"));
    const passedTests = results.filter((result) => result.startsWith("✅"));

    return [
      ...gradedTests,
      ...skippedTests,
      `Score: ${passedTests.length} / ${gradedTests.length}`,
      ...(skippedTests.length > 0 ? [`Skipped: ${skippedTests.length}`] : []),
      ...(gradedTests.length > 0 && passedTests.length == gradedTests.length
        ? ["All tests passed! :)"]
        : []),
    ].join("\n");
  },
};

export default test;
