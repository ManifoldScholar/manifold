import { useCallback } from "react";
import { useSearchParams } from "react-router";

export function readPageParam(searchParams, name = "page") {
  return parseInt(searchParams.get(name), 10) || 1;
}

/**
 * A page number kept in a search param, for a route whose loader reads it
 * (`readPageParam`). Pages with more than one list give each its own param.
 *
 *   const [page, setPage] = usePageParam("annotationsPage");
 */
export default function usePageParam(name = "page") {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = readPageParam(searchParams, name);

  const setPage = useCallback(
    number =>
      setSearchParams(
        prev => {
          const next = new URLSearchParams(prev);
          if (number > 1) next.set(name, String(number));
          else next.delete(name);
          return next;
        },
        { preventScrollReset: true }
      ),
    [setSearchParams, name]
  );

  return [page, setPage];
}
