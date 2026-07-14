import type { MythSearchResult } from "../../types/database";
import AccountCard from "./AccountCard";
import HypothesisCard from "./HypothesisCard";

interface Props {
  myth: MythSearchResult;
}

export default function MythCard({ myth }: Props) {
  return (
    <div className="p-6 bg-gray-900 border border-gray-800 rounded-xl">
      <div className="flex items-start justify-between mb-3">
        <h3 className="text-xl font-bold text-amber-400">{myth.title}</h3>
        {myth.similarity !== undefined && (
          <span className="text-xs px-2 py-1 bg-indigo-900/50 text-indigo-300 rounded">
            {(myth.similarity * 100).toFixed(0)}% similar
          </span>
        )}
      </div>
      <p className="text-gray-400 mb-4">{myth.description}</p>
      <p className="text-sm font-medium text-gray-300 mb-3">
        {myth.accounts.length} civilizacion{myth.accounts.length !== 1 ? "es" : ""}
      </p>
      <div className="space-y-3">
        {myth.accounts.map((account) => (
          <AccountCard key={account.id} account={account} />
        ))}
      </div>
      <HypothesisCard mythId={myth.id} />
    </div>
  );
}
