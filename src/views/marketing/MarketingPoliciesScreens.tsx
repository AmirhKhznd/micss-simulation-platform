import React, { useState } from 'react';
import { HelpCircle, RotateCcw, Save } from 'lucide-react';
import { useMicss } from '../../state/MicssContext';
import { ProductId } from '../../types/micss';
import { validateProductParameters } from '../../utils/calculations';
import { FidelityNote } from '../../components/common/FidelityNote';

export const MarketingPoliciesScreens: React.FC = () => {
  const {
    activeSubScreen,
    activeScenario,
    updateProductParameters,
    updateMarketingLinks,
    setActiveModal,
    setActiveSubScreen,
  } = useMicss();

  const [draftParams, setDraftParams] = useState<
    Record<ProductId, { qlt: number; price: number; safetyStock: number; redLineTime: number }>
  >(() => {
    const init = {} as Record<
      ProductId,
      { qlt: number; price: number; safetyStock: number; redLineTime: number }
    >;
    for (const p of activeScenario.products) {
      init[p.id] = {
        qlt: p.qlt,
        price: p.price,
        safetyStock: p.safetyStock,
        redLineTime: p.redLineTime,
      };
    }
    return init;
  });

  const [linksDraft, setLinksDraft] = useState(activeScenario.marketingLinks);
  const [errorMsg, setErrorMsg] = useState<string>('');

  if (activeSubScreen === 'productParameters') {
    const handleFieldChange = (
      id: ProductId,
      field: 'qlt' | 'price' | 'safetyStock' | 'redLineTime',
      raw: string
    ) => {
      const val = Number(raw);
      setErrorMsg('');
      setDraftParams((prev) => ({
        ...prev,
        [id]: { ...prev[id], [field]: Number.isNaN(val) ? 0 : val },
      }));
    };

    const handleSave = (e: React.FormEvent) => {
      e.preventDefault();
      for (const pid of Object.keys(draftParams) as ProductId[]) {
        const err = validateProductParameters(draftParams[pid]);
        if (err) {
          setErrorMsg(`${pid}: ${err}`);
          return;
        }
      }
      updateProductParameters(draftParams);
      setActiveSubScreen('main');
    };

    const handleReset = () => {
      const next = {} as typeof draftParams;
      for (const p of activeScenario.products) {
        next[p.id] = {
          qlt: p.qlt,
          price: p.price,
          safetyStock: p.safetyStock,
          redLineTime: p.redLineTime,
        };
      }
      setDraftParams(next);
      setErrorMsg('');
    };

    return (
      <form
        onSubmit={handleSave}
        className="bg-white border border-slate-200 rounded-lg p-5 space-y-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Edit Product Parameters</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Marketing View | Policies | Product Parameters (Figure B.5, p. 284)
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveModal({ type: 'help', topicId: 'marketing' })}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-md hover:bg-slate-100"
          >
            <HelpCircle className="w-3.5 h-3.5 text-sky-700" />
            Help
          </button>
        </div>

        {errorMsg && (
          <div role="alert" className="px-3.5 py-2.5 text-xs font-medium text-red-800 bg-red-50 border border-red-200 rounded-md">
            {errorMsg}
          </div>
        )}

        <div className="overflow-x-auto border border-slate-200 rounded-md">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-700">
                <th className="py-2.5 px-3 font-semibold">Product</th>
                <th className="py-2.5 px-3 font-semibold">Quoted Lead Time (Work Days)</th>
                <th className="py-2.5 px-3 font-semibold">Price ($/Unit)</th>
                <th className="py-2.5 px-3 font-semibold">Safety Stock (Units)</th>
                <th className="py-2.5 px-3 font-semibold">Red Line Time (Work Days)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {activeScenario.products.map((p) => {
                const row = draftParams[p.id];
                return (
                  <tr key={p.id}>
                    <td className="py-2.5 px-3 font-bold text-slate-900">{p.id}</td>
                    <td className="py-2 px-3">
                      <input
                        type="number"
                        aria-label={`${p.id} Quoted Lead Time`}
                        value={row.qlt}
                        onChange={(e) => handleFieldChange(p.id, 'qlt', e.target.value)}
                        className="w-28 px-2.5 py-1.5 font-mono-num text-right border border-slate-300 rounded focus:border-sky-600 focus:outline-none"
                      />
                    </td>
                    <td className="py-2 px-3">
                      <input
                        type="number"
                        aria-label={`${p.id} Price`}
                        value={row.price}
                        onChange={(e) => handleFieldChange(p.id, 'price', e.target.value)}
                        className="w-28 px-2.5 py-1.5 font-mono-num text-right border border-slate-300 rounded focus:border-sky-600 focus:outline-none"
                      />
                    </td>
                    <td className="py-2 px-3">
                      <input
                        type="number"
                        aria-label={`${p.id} Safety Stock`}
                        value={row.safetyStock}
                        onChange={(e) => handleFieldChange(p.id, 'safetyStock', e.target.value)}
                        className="w-28 px-2.5 py-1.5 font-mono-num text-right border border-slate-300 rounded focus:border-sky-600 focus:outline-none"
                      />
                    </td>
                    <td className="py-2 px-3">
                      <input
                        type="number"
                        aria-label={`${p.id} Red Line Time`}
                        value={row.redLineTime}
                        onChange={(e) => handleFieldChange(p.id, 'redLineTime', e.target.value)}
                        className="w-28 px-2.5 py-1.5 font-mono-num text-right border border-slate-300 rounded focus:border-sky-600 focus:outline-none"
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Source-documented Parameter Explanations (pages 283-285) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs border-t border-slate-200 pt-4">
          <div className="space-y-1">
            <div className="font-semibold text-slate-800">Quoted Lead Time (QLT) & Price</div>
            <p className="text-slate-600 leading-relaxed">
              QLTs are expressed in 5-day work weeks (35 days = 7 weeks; C1/C2 = 30 days). The market responds inversely: increasing QLT or Price reduces orders; decreasing them increases orders.
            </p>
          </div>
          <div className="space-y-1">
            <div className="font-semibold text-slate-800">Safety Stock & Red-Line Time</div>
            <p className="text-slate-600 leading-relaxed">
              Safety Stock maintains finished units above firm orders to buffer shop delays. Red-line Time colors a product identifier red when an order is within that many work days of shipping without sufficient FG.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-slate-200">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Draft
          </button>
          <button
            type="button"
            onClick={() => setActiveSubScreen('main')}
            className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-sky-700 rounded-md hover:bg-sky-800"
          >
            <Save className="w-3.5 h-3.5" />
            OK / Save Parameters
          </button>
        </div>
      </form>
    );
  }

  if (activeSubScreen === 'marketingProductionLinks') {
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
        <div className="border-b border-slate-200 pb-3">
          <h2 className="text-base font-semibold text-slate-900">Marketing-Production Links</h2>
          <p className="text-xs text-slate-500">
            Menu entry confirmed in Figure B.4 (p. 284)
          </p>
        </div>

        <div className="space-y-3 text-sm">
          <label className="flex items-start gap-3 p-3 border border-slate-200 rounded-md cursor-pointer hover:bg-slate-50">
            <input
              type="checkbox"
              checked={linksDraft.autoSyncForecastWithMps}
              onChange={(e) =>
                setLinksDraft((d) => ({ ...d, autoSyncForecastWithMps: e.target.checked }))
              }
              className="mt-0.5 rounded text-sky-700"
            />
            <div>
              <div className="font-semibold text-slate-900 text-xs">
                Synchronize Marketing Forecast with Master Production Schedule
              </div>
              <div className="text-xs text-slate-600 mt-0.5">
                Links demand projections to production planning visibility.
              </div>
            </div>
          </label>

          <label className="flex items-start gap-3 p-3 border border-slate-200 rounded-md cursor-pointer hover:bg-slate-50">
            <input
              type="checkbox"
              checked={linksDraft.prioritizeSafetyStockReplenishment}
              onChange={(e) =>
                setLinksDraft((d) => ({ ...d, prioritizeSafetyStockReplenishment: e.target.checked }))
              }
              className="mt-0.5 rounded text-sky-700"
            />
            <div>
              <div className="font-semibold text-slate-900 text-xs">
                Generate Production Requirements for Safety Stock Targets
              </div>
              <div className="text-xs text-slate-600 mt-0.5">
                Triggers shop-floor replenishment when FG dips below configured safety stock.
              </div>
            </div>
          </label>

          <label className="flex items-start gap-3 p-3 border border-slate-200 rounded-md cursor-pointer hover:bg-slate-50">
            <input
              type="checkbox"
              checked={linksDraft.shareRedLineAlertsWithFloor}
              onChange={(e) =>
                setLinksDraft((d) => ({ ...d, shareRedLineAlertsWithFloor: e.target.checked }))
              }
              className="mt-0.5 rounded text-sky-700"
            />
            <div>
              <div className="font-semibold text-slate-900 text-xs">
                Share Red-Line Delivery Warnings with Production Floor
              </div>
              <div className="text-xs text-slate-600 mt-0.5">
                Connects Marketing Red-Line Time alerts with Production Red Level Policy expediting.
              </div>
            </div>
          </label>
        </div>

        <FidelityNote
          tag="inferred"
          text="'Marketing-production links' appears as the second item in Figure B.4 (p. 284). Because the dialog itself is not screenshotted in Appendix B, these toggles represent an engineering interpretation of marketing-to-production coordination."
        />

        <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
          <button
            type="button"
            onClick={() => setActiveSubScreen('main')}
            className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              updateMarketingLinks(linksDraft);
              setActiveSubScreen('main');
            }}
            className="px-4 py-2 text-xs font-semibold text-white bg-sky-700 rounded-md hover:bg-sky-800"
          >
            Save Link Settings
          </button>
        </div>
      </div>
    );
  }

  return null;
};
