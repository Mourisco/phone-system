import { X } from 'lucide-react';
import type { Phone } from '../types/phone';
import { BatteryComparisonChart } from './BatteryComparisonChart';

interface CompareSectionProps {
  phones: Phone[];
  onRemoveCompare: (id: number) => void;
  onInspectPhone: (phone: Phone) => void;
}

export function CompareSection({
  phones,
  onRemoveCompare,
  onInspectPhone,
}: CompareSectionProps) {
  return (
    <section id="compare" className="py-16 border-t border-[#E5E5E0]">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-950">
            Side-by-Side Hardware Comparison
          </h2>
          <p className="mt-1.5 text-sm text-zinc-600 max-w-2xl">
            Compare up to three phone varieties across display panel, silicon, optics, battery reserve, and durability rating.
          </p>
        </div>
      </div>

      {phones.length === 0 ? (
        <div className="p-8 rounded-xl bg-white border border-[#E5E5E0] text-center">
          <p className="text-sm font-medium text-zinc-900">No devices selected for comparison</p>
          <p className="text-xs text-zinc-500 mt-1">
            Use the Compare button on any phone card above to inspect specs side by side.
          </p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto bg-white rounded-xl border border-[#E5E5E0]">
            <table className="w-full text-left border-collapse min-w-[640px]">
              <thead>
                <tr className="border-b border-[#E5E5E0]">
                  <th className="p-4 w-44 text-xs font-medium text-zinc-500 align-bottom">
                    Specification
                  </th>
                  {phones.map((phone) => (
                    <th key={phone.id} className="p-4 align-top border-l border-[#E5E5E0]">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-xs font-normal text-zinc-500">
                            {phone.brand} · {phone.category}
                          </div>
                          <button
                            type="button"
                            onClick={() => onInspectPhone(phone)}
                            className="text-sm font-semibold text-zinc-950 hover:text-[#1D4ED8] text-left transition-colors"
                          >
                            {phone.name}
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveCompare(phone.id)}
                          aria-label={`Remove ${phone.name} from comparison`}
                          className="w-7 h-7 inline-flex items-center justify-center rounded-md text-zinc-400 hover:text-zinc-800 hover:bg-[#F7F7F5]"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E5E0] text-sm">
                <tr>
                  <td className="p-4 text-xs font-medium text-zinc-500">Starting Price</td>
                  {phones.map((p) => (
                    <td key={p.id} className="p-4 border-l border-[#E5E5E0] font-semibold text-zinc-950 tabular-nums">
                      ${p.basePrice.toLocaleString()}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 text-xs font-medium text-zinc-500">Display</td>
                  {phones.map((p) => (
                    <td key={p.id} className="p-4 border-l border-[#E5E5E0] text-zinc-800">
                      {p.displaySpec}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 text-xs font-medium text-zinc-500">Processor</td>
                  {phones.map((p) => (
                    <td key={p.id} className="p-4 border-l border-[#E5E5E0] text-zinc-800">
                      {p.processorSpec}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 text-xs font-medium text-zinc-500">Camera System</td>
                  {phones.map((p) => (
                    <td key={p.id} className="p-4 border-l border-[#E5E5E0] text-zinc-800">
                      {p.cameraSpec}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 text-xs font-medium text-zinc-500">Battery & Charge</td>
                  {phones.map((p) => (
                    <td key={p.id} className="p-4 border-l border-[#E5E5E0] text-zinc-800">
                      {p.batterySpec}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 text-xs font-medium text-zinc-500">Durability</td>
                  {phones.map((p) => (
                    <td key={p.id} className="p-4 border-l border-[#E5E5E0] text-zinc-800">
                      {p.durabilitySpec}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 text-xs font-medium text-zinc-500">Weight</td>
                  {phones.map((p) => (
                    <td key={p.id} className="p-4 border-l border-[#E5E5E0] text-zinc-800 tabular-nums">
                      {p.weightSpec}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>

          <BatteryComparisonChart phones={phones} />
        </>
      )}
    </section>
  );
}
