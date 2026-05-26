import { Link } from "react-router-dom";

const NotFound = () => {
  return (
    <main className="page center-page">
      <h1>Page not found</h1>
      <p>The page you are looking for does not exist.</p>
      <Link className="btn primary" to="/">
        Go home
      </Link>
    </main>
  );
};

export default NotFound;