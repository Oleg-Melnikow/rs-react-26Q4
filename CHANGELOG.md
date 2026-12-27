# Decision log — Mini-shop (Task 3)

## 2026-12-27 — State library for cart and app state

- **Did:** Selected Redux Toolkit for the cart and app state approach.
- **Options considered:** Redux Toolkit (RTK) and Zustand.
- **Decision & justification:** Redux Toolkit was chosen for predictable architecture, clear actions/reducers/selectors, Immer-protected updates, Redux DevTools, and consistency with RTK Query for the next module.
- **Concepts explained:** RTK provides createSlice-based reducers/selectors, immutable updates through Immer, Redux DevTools debugging, and a Redux ecosystem pairing with RTK Query.
- **TODO:** Revisit the exact cart store shape and persistence approach at their respective implementation decision points.
- **Skills used:** /log-decision
