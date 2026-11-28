
import { NavLink } from "react-router-dom";

function Navbar() {
  return (
    <nav className="navbar">
      <h2 className="logo">TripSplit</h2>

      <div className="nav-links">
        <NavLink to="/" end>
          Expenses
        </NavLink>

        <NavLink to="/expenses/new">
          + Add Expense
        </NavLink>
      </div>
    </nav>
  );
}

export default Navbar;
