import { Route, Switch } from "wouter";
import Home from "./pages/Home";

// Accounts are off; see AGENT.md › Accounts. Only add login/signup/protected
// routes after the user has enabled accounts (platform tool `enable_accounts`).
//
// Agent wires business routes here (wouter).
export default function App() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route>{() => <div className="p-8">Not found</div>}</Route>
    </Switch>
  );
}
