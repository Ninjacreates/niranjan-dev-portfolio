import { Route, Router, Switch } from "wouter";
import Home from "./pages/Home";

// Wouter must account for the repository subpath used by GitHub Pages.
// Vite sets BASE_URL to "/" locally and "/niranjan-dev-portfolio/" on Pages.
export default function App() {
  return (
    <Router base={import.meta.env.BASE_URL}>
      <Switch>
        <Route path="/" component={Home} />
        <Route>{() => <div className="p-8">Not found</div>}</Route>
      </Switch>
    </Router>
  );
}
