/** @type {import("@graphql-codegen/cli").CodegenConfig} */
const config = {
  overwrite: true,
  schema: "graphql/schema.graphql",
  documents: ["lib/graphql/queries/**/*.js"],
  generates: {
    "lib/graphql/__generated__/types.d.ts": {
      plugins: ["typescript", "typescript-operations"],
      config: {
        scalars: { DateTime: "string" },
        avoidOptionals: false,
      },
    },
  },
};

export default config;
