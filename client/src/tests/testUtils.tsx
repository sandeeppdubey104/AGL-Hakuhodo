import { ApolloClient, ApolloProvider, InMemoryCache } from "@apollo/client";
import { render } from "@testing-library/react";
import type { ReactElement } from "react";

export function renderWithApollo(ui: ReactElement) {
  const client = new ApolloClient({ uri: "/graphql", cache: new InMemoryCache() });
  return render(<ApolloProvider client={client}>{ui}</ApolloProvider>);
}
