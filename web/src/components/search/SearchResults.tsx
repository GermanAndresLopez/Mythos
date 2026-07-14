import type { MythSearchResult } from "../../types/database";
import MythCard from "./MythCard";

interface Props {
  results: MythSearchResult[];
}

export default function SearchResults({ results }: Props) {
  return (
    <div className="mt-6 space-y-6">
      {results.map((myth) => (
        <MythCard key={myth.id} myth={myth} />
      ))}
    </div>
  );
}
