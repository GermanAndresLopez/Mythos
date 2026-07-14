import { useEffect, useState } from "react";
import { fetchHypothesis } from "../../lib/api";
import type { Hypothesis } from "../../types/database";

interface Props {
  mythId: string;
}

const FACTOR_LABELS: Record<string, string> = {
  independent_attestation: "Atestación independiente",
  motif_overlap: "Solapamiento de motivos",
  temporal_proximity: "Proximidad temporal",
  source_quality: "Calidad de fuentes",
};

const FACTOR_WEIGHTS: Record<string, number> = {
  independent_attestation: 0.35,
  motif_overlap: 0.30,
  temporal_proximity: 0.15,
  source_quality: 0.20,
};

function scoreColor(score: number): string {
  if (score > 0.65) return "text-green-400";
  if (score > 0.35) return "text-yellow-400";
  return "text-red-400";
}

function barColor(score: number): string {
  if (score > 0.65) return "bg-green-500";
  if (score > 0.35) return "bg-yellow-500";
  return "bg-red-500";
}

export default function HypothesisCard({ mythId }: Props) {
  const [hypothesis, setHypothesis] = useState<Hypothesis | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHypothesis(mythId)
      .then((data) => setHypothesis(data))
      .catch(() => setHypothesis(null))
      .finally(() => setLoading(false));
  }, [mythId]);

  if (loading) {
    return (
      <div className="mt-4 p-4 bg-gray-800/30 rounded-lg animate-pulse">
        <div className="h-4 bg-gray-700 rounded w-1/3" />
      </div>
    );
  }

  if (!hypothesis) return null;

  return (
    <div className="mt-4 p-4 bg-gray-800/50 border border-gray-700 rounded-lg">
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-sm font-semibold text-gray-300">
          Análisis de Hypothesis
        </h4>
        <span
          className={`text-lg font-bold ${scoreColor(hypothesis.confidence_score)}`}
        >
          {(hypothesis.confidence_score * 100).toFixed(0)}%
        </span>
      </div>

      <div className="w-full bg-gray-700 rounded-full h-2 mb-3">
        <div
          className={`h-2 rounded-full transition-all ${barColor(hypothesis.confidence_score)}`}
          style={{ width: `${hypothesis.confidence_score * 100}%` }}
        />
      </div>

      <p className="text-sm text-gray-400 mb-4">{hypothesis.summary}</p>

      <div className="grid grid-cols-2 gap-2">
        {Object.entries(hypothesis.factors).map(([key, value]) => (
          <div key={key} className="text-xs">
            <div className="flex justify-between text-gray-500 mb-0.5">
              <span>{FACTOR_LABELS[key]}</span>
              <span className="text-gray-400">
                {(value * 100).toFixed(0)}%
                <span className="text-gray-600 ml-1">
                  (×{FACTOR_WEIGHTS[key]})
                </span>
              </span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-1">
              <div
                className="h-1 rounded-full bg-indigo-500 transition-all"
                style={{ width: `${value * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
