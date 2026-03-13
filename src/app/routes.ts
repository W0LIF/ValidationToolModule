import { createBrowserRouter } from "react-router";
import Root from "./pages/Root";
import Home from "./pages/Home";
import TextLoader from "./pages/TextLoader";
import TextProcessor from "./pages/TextProcessor";
import ExerciseGenerator from "./pages/ExerciseGenerator";
import Validator from "./pages/Validator";
import Export from "./pages/Export";
import History from "./pages/History";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Root,
    children: [
      { index: true, Component: Home },
      { path: "load", Component: TextLoader },
      { path: "process", Component: TextProcessor },
      { path: "exercises", Component: ExerciseGenerator },
      { path: "validate", Component: Validator },
      { path: "export", Component: Export },
      { path: "history", Component: History },
    ],
  },
]);
