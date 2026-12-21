import { useCallback } from "react";
import { useSearchParams } from "react-router";
import { identity, pickBy } from "lodash-es";

/*
 * The dashboard shows two lists, each with its own search, filters and page.
 * They live in the URL under a prefix ("projects.keyword", "journals.page"),
 * so the dashboard's loader can read them.
 */

export const PROJECT_FILTER_PARAMS = [
  {
    label: "Search…",
    name: "keyword",
    value: ""
  },
  {
    label: "Draft",
    name: "draft",
    value: "",
    options: [
      { label: "All projects", value: "" },
      { label: "Only draft projects", value: "true" },
      { label: "Only published projects", value: "false" }
    ]
  },
  {
    label: "Creator",
    name: "with_creator_role",
    value: "",
    options: [
      { label: "Created by anyone", value: "" },
      { label: "Created by me", value: "true" }
    ]
  },
  {
    label: "Order",
    name: "order",
    value: "updated_at DESC",
    options: [
      { label: "Most recently updated", value: "updated_at ASC" },
      { label: "Alphabetical by title", value: "sort_title ASC" },
      { label: "Newest projects first", value: "created_at DESC" },
      { label: "Oldest projects first", value: "created_at ASC" },
      { label: "Most recently published", value: "publication_date DESC" }
    ]
  }
];

export const JOURNAL_FILTER_PARAMS = [
  {
    label: "Search...",
    name: "keyword",
    value: ""
  },
  {
    label: "Draft",
    name: "draft",
    value: "",
    options: [
      { label: "All journals", value: "" },
      { label: "Only draft journals", value: "true" },
      { label: "Only published journals", value: "false" }
    ]
  },
  {
    label: "Order",
    name: "order",
    value: "updated_at DESC",
    options: [
      { label: "Most recently updated", value: "updated_at ASC" },
      { label: "Alphabetical by title", value: "sort_title ASC" },
      { label: "Newest journals first", value: "created_at DESC" },
      { label: "Oldest journals first", value: "created_at ASC" }
    ]
  }
];

const PER_PAGE = 5;

function initialValues(params) {
  return Object.fromEntries(params.map(p => [p.name, p.value || ""]));
}

function keyFor(params, name) {
  const param = params.find(p => p.name === name);
  return param?.as || param?.name || name;
}

function readValues(searchParams, prefix, params) {
  const values = initialValues(params);
  Object.keys(values).forEach(name => {
    const value = searchParams.get(`${prefix}.${name}`);
    if (value !== null) values[name] = value;
  });
  return values;
}

function readPage(searchParams, prefix) {
  return parseInt(searchParams.get(`${prefix}.page`), 10) || 1;
}

/** For the loader: the API filters and pagination of one dashboard list. */
export function readDashboardList(url, prefix, params, defaultFilters) {
  return {
    filters: {
      ...defaultFilters,
      ...pickBy(readValues(url.searchParams, prefix, params), identity)
    },
    pagination: { number: readPage(url.searchParams, prefix), size: PER_PAGE }
  };
}

/** For a list component: its values, and setters that update the URL. */
export function useDashboardList(prefix, params) {
  const [searchParams, setSearchParams] = useSearchParams();
  const values = readValues(searchParams, prefix, params);

  const update = useCallback(
    changes =>
      setSearchParams(
        prev => {
          const next = new URLSearchParams(prev);
          Object.entries(changes).forEach(([name, value]) => {
            const key = `${prefix}.${name}`;
            if (value === null) next.delete(key);
            else next.set(key, value);
          });
          return next;
        },
        { replace: true, preventScrollReset: true }
      ),
    [setSearchParams, prefix]
  );

  const setParam = useCallback(
    (paramLike, value) => {
      const name = typeof paramLike === "object" ? paramLike.name : paramLike;
      const key = keyFor(params, name);
      const initial = initialValues(params)[key] ?? "";
      update({ [key]: value === initial ? null : value, page: null });
    },
    [params, update]
  );

  const reset = useCallback(
    () =>
      update(
        Object.fromEntries(
          [...params.map(p => keyFor(params, p.name)), "page"].map(k => [
            k,
            null
          ])
        )
      ),
    [params, update]
  );

  const setPageNumber = useCallback(
    page => update({ page: page > 1 ? String(page) : null }),
    [update]
  );

  return {
    values,
    searchParams: pickBy(values, identity),
    initialSearchParams: pickBy(initialValues(params), identity),
    setParam,
    reset,
    setPageNumber
  };
}
