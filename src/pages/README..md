
# Trip Splitter

A React and TypeScript application that helps a group track shared trip expenses and calculate individual balances.

## Features

- Add expenses with description, amount, payer, date and category.
- Split expenses equally, by exact amounts or by percentages.
- View member balances and expense history.
- Filter expenses by category.
- Delete expenses with confirmation.
- Save data in localStorage so it remains after refreshing the page.

## Tech Stack

- React
- TypeScript
- Redux Toolkit
- React Router
- Vite
- CSS
- Vitest and React Testing Library

## How to Run

1. Clone this repository.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the development server:

   ```bash
   npm run dev
   ```

4. Open the local URL shown in the terminal.

## Project Decisions

1. **State management:** Redux Toolkit stores members and expenses because this data is shared across pages. Form-specific values remain in component state.
2. **Money calculations:** Amounts are stored as integer paise to avoid floating-point money errors. Splitting and balance calculations are kept in reusable TypeScript utility functions.
3. **Persistence:** localStorage is handled in the Redux store so expense changes survive page reloads. Sample data is used if saved data is unavailable or unreadable.

For equal splits, any remainder paise are assigned in the order members were selected.

## Testing

Run the tests using:

```bash
npm run test
```

The split and balance utility tests cover equal, exact and percentage splits, including the ₹100 split between three people.

Form-level automated tests are not yet implemented.

## Future Improvements


- Improve accessibility and add more edge-case tests.

## AI Usage

I used ChatGPT to understand the requirements, plan the project structure, debug errors and review implementation ideas. I reviewed and tested the generated suggestions and worked through the application code to understand its functionality.
