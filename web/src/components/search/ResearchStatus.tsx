import type { ResearchJob } from "../../types/database";

interface Props {
  job: ResearchJob;
}

const STATUS_CONFIG = {
  pending: {
    label: "Preparando investigación...",
    color: "text-yellow-400",
    animate: true,
  },
  researching: {
    label: "Investigando civilizaciones...",
    color: "text-blue-400",
    animate: true,
  },
  needs_review: {
    label: "Requiere revisión manual",
    color: "text-red-400",
    animate: false,
  },
  completed: {
    label: "Investigación completada",
    color: "text-green-400",
    animate: false,
  },
};

export default function ResearchStatus({ job }: Props) {
  const config = STATUS_CONFIG[job.status];

  return (
    <div className="mt-8 p-6 bg-gray-800/50 border border-gray-700 rounded-xl text-center">
      <p className="text-gray-400 mb-2">
        No se encontraron resultados para "{job.myth_topic}"
      </p>
      <div className="flex items-center justify-center gap-3">
        {config.animate && (
          <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        )}
        <p className={`text-lg font-medium ${config.color}`}>
          {config.label}
        </p>
      </div>
      {job.status === "needs_review" && job.error_message && (
        <p className="mt-3 text-sm text-red-300 bg-red-900/20 p-3 rounded-lg">
          {job.error_message}
        </p>
      )}
    </div>
  );
}
