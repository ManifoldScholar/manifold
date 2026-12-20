import { collaboratorsAPI } from "api";
import resourceLoader from "lib/react-router/loaders/resourceLoader";

export const loader = resourceLoader(() => collaboratorsAPI.roles());
