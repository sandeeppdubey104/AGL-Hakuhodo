import { ApolloClient, ApolloProvider, InMemoryCache } from "@apollo/client";
import { CssBaseline, ThemeProvider, createTheme } from "@mui/material";
import { CarsPage } from "./pages/CarsPage";

const client = new ApolloClient({
  uri: import.meta.env.VITE_GRAPHQL_URL ?? "/graphql",
  cache: new InMemoryCache(),
});

const theme = createTheme({
  palette: {
    mode: "light",
    primary: { main: "#0b57d0", dark: "#073b91" },
    background: { default: "#f4f7fb", paper: "#ffffff" },
  },
  shape: { borderRadius: 14 },
  typography: {
    fontFamily: 'Inter, "Segoe UI", sans-serif',
    h1: { fontWeight: 800, letterSpacing: "-0.04em" },
    h2: { fontWeight: 750, letterSpacing: "-0.025em" },
    button: { fontWeight: 700, textTransform: "none" },
  },
});

export default function App() {
  return (
    <ApolloProvider client={client}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <CarsPage />
      </ThemeProvider>
    </ApolloProvider>
  );
}
