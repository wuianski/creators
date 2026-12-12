import "server-only";

export class GraphQLRequestError extends Error {
  constructor(message, { status, errors } = {}) {
    super(message);
    this.name = "GraphQLRequestError";
    this.status = status;
    this.errors = errors;
  }
}

// The Odoo backend returns the string "false" for empty fields.
function nullifyOdooFalse(value) {
  if (value === "false") return null;
  if (Array.isArray(value)) return value.map(nullifyOdooFalse);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, nullifyOdooFalse(v)]),
    );
  }
  return value;
}

/**
 * POST a query to the backend GraphQL API.
 * Callers own caching: wrap calls in a `"use cache"` function with `cmsCache`.
 *
 * @template TData
 * @param {string} query
 * @param {Record<string, unknown>} [variables]
 * @returns {Promise<TData>}
 */
export async function graphqlRequest(query, variables) {
  const endpoint = process.env.GRAPHQL_ENDPOINT;
  const apiKey = process.env.GRAPHQL_API_KEY;

  if (!endpoint || !apiKey) {
    throw new GraphQLRequestError(
      "GRAPHQL_ENDPOINT and GRAPHQL_API_KEY must be set (see .env.example)",
    );
  }

  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-API-Key": apiKey,
    },
    body: JSON.stringify({ query, variables }),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new GraphQLRequestError(
      `GraphQL request failed: ${res.status} ${res.statusText}`,
      { status: res.status },
    );
  }

  const { data, errors } = await res.json();

  if (errors?.length) {
    throw new GraphQLRequestError(
      `GraphQL errors: ${errors.map((e) => e.message).join("; ")}`,
      { status: res.status, errors },
    );
  }

  return nullifyOdooFalse(data);
}
