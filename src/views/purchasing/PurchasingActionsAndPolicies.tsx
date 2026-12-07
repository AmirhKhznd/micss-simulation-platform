import React, { useState } from 'react';
import { HelpCircle, Save } from 'lucide-react';
import { useMicss } from '../../state/MicssContext';
import { MaterialId } from '../../types/micss';
import { ModalShell } from '../../components/common/ModalShell';
import { formatCurrency, validateMaterialParameters } from '../../utils/calculations';

export const ManualOrderModal: React.FC<{
  defaultMaterial?: MaterialId;
  onClose: () => void;
}> = ({ defaultMaterial = 'W1', onClose }) => {
  const { activeScenario, placePurchaseOrder } = useMicss();
  const [material, setMaterial] = useState<MaterialId>(defaultMaterial);
  const [supplier, setSupplier] = useState<'Abc' | 'Fast'>('Abc');
  const [qty, setQty] = useState<string>('1000');
  const [error, setError] = useState('');

  const selectedSup = activeScenario.suppliers.find((s) => s.name === supplier)!;
  const parsedQty = Number(qty);
  const unitPrice = selectedSup.prices[material];
  const totalCost =
    Number.isFinite(parsedQty) && parsedQty > 0
      ? parsedQty * unitPrice + selectedSup.shippingCharge
      : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!Number.isFinite(parsedQty) || parsedQty < 1 || parsedQty > 20000) {
      setError('Order quantity must be between 1 and 20,000 units.');
      return;
    }
    placePurchaseOrder(material, supplier, Math.round(parsedQty));
    onClose();
  };

  return (
    <ModalShell
      title="Manual Material Order"
      subtitle="Purchasing View | Actions | Order (p. 301)"
      onClose={onClose}
      helpTopicId="purchasing"
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="order-mat" className="block font-medium text-slate-700 mb-1">
              Raw Material
            </label>
            <select
              id="order-mat"
              value={material}
              onChange={(e) => setMaterial(e.target.value as MaterialId)}
              className="w-full px-3 py-2 border border-slate-300 rounded-md bg-white"
            >
              {activeScenario.materials.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.id} (Stock: {m.stock})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="order-sup" className="block font-medium text-slate-700 mb-1">
              Supplier
            </label>
            <select
              id="order-sup"
              value={supplier}
              onChange={(e) => setSupplier(e.target.value as 'Abc' | 'Fast')}
              className="w-full px-3 py-2 border border-slate-300 rounded-md bg-white"
            >
              {activeScenario.suppliers.map((s) => (
                <option key={s.id} value={s.name}>
                  {s.name} (QLT {s.qltDays}d · ${s.prices[material]}/u)
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="order-qty" className="block font-medium text-slate-700 mb-1">
            Order Quantity (Units)
          </label>
          <input
            id="order-qty"
            type="number"
            min={1}
            max={20000}
            value={qty}
            onChange={(e) => {
              setQty(e.target.value);
              setError('');
            }}
            className="w-full px-3 py-2 font-mono-num border border-slate-300 rounded-md"
          />
          {error && <p className="text-red-600 mt-1">{error}</p>}
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-md p-3 space-y-1.5">
          <div className="flex justify-between">
            <span className="text-slate-600">Unit Price ({material} from {supplier})</span>
            <span className="font-mono-num font-medium">{formatCurrency(unitPrice)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-600">Shipping Charge (S.C.)</span>
            <span className="font-mono-num font-medium">{formatCurrency(selectedSup.shippingCharge)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-600">Quoted Delivery Lead Time</span>
            <span className="font-mono-num font-medium">{selectedSup.qltDays} work days</span>
          </div>
          <div className="flex justify-between border-t border-slate-200 pt-1.5 font-semibold text-slate-900">
            <span>Estimated Order Total</span>
            <span className="font-mono-num">{formatCurrency(totalCost)}</span>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 font-semibold text-white bg-sky-700 rounded-md hover:bg-sky-800"
          >
            Submit Order
          </button>
        </div>
      </form>
    </ModalShell>
  );
};

export const PurchasingActionsAndPolicies: React.FC = () => {
  const {
    activeSubScreen,
    activeScenario,
    setDefaultSupplierForMaterial,
    updateMaterialParameters,
    setActiveSubScreen,
    setActiveModal,
  } = useMicss();

  const [matDraft, setMatDraft] = useState<
    Record<MaterialId, { maxLevel: number; orderLevel: number; redLineLevel: number }>
  >(() => {
    const init = {} as Record<MaterialId, { maxLevel: number; orderLevel: number; redLineLevel: number }>;
    for (const m of activeScenario.materials) {
      init[m.id] = {
        maxLevel: m.maxLevel,
        orderLevel: m.orderLevel,
        redLineLevel: m.redLineLevel,
      };
    }
    return init;
  });
  const [err, setErr] = useState('');

  if (activeSubScreen === 'suppliers') {
    const mats: MaterialId[] = ['W1', 'W2', 'W3'];
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Suppliers</h2>
            <p className="text-xs text-slate-500">
              Purchasing View | Actions | Suppliers (Figure B.25, p. 303) · Click a price cell to set the primary supplier of choice (C)
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveModal({ type: 'manualOrder' })}
            className="px-3 py-1.5 text-xs font-semibold text-white bg-sky-700 rounded-md hover:bg-sky-800"
          >
            Manual Order from Supplier
          </button>
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-md">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-700">
                <th className="py-2.5 px-3 font-semibold">#</th>
                <th className="py-2.5 px-3 font-semibold">Name</th>
                <th className="py-2.5 px-3 font-semibold text-right">S.C ($)</th>
                <th className="py-2.5 px-3 font-semibold text-right">QLT (Days)</th>
                <th className="py-2.5 px-3 font-semibold text-right">W1</th>
                <th className="py-2.5 px-3 font-semibold text-right">W2</th>
                <th className="py-2.5 px-3 font-semibold text-right">W3</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {activeScenario.suppliers.map((sup) => (
                <tr key={sup.id}>
                  <td className="py-2.5 px-3 font-mono-num">{sup.id}</td>
                  <td className="py-2.5 px-3 font-semibold text-slate-900">{sup.name}</td>
                  <td className="py-2.5 px-3 font-mono-num text-right">{sup.shippingCharge}</td>
                  <td className="py-2.5 px-3 font-mono-num text-right">{sup.qltDays}</td>
                  {mats.map((m) => {
                    const isCurrent = sup.isDefaultFor[m];
                    return (
                      <td key={m} className="py-2 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => setDefaultSupplierForMaterial(m, sup.name)}
                          className={`px-2.5 py-1 rounded font-mono-num transition-colors ${
                            isCurrent
                              ? 'bg-sky-700 text-white font-semibold'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          {isCurrent ? `(C) ${sup.prices[m]}` : sup.prices[m]}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="text-xs text-slate-500">
          Instructions (Figure B.25): Click any material-supplier cell to change the current supplier of choice (C). You can also place one-off manual orders from the alternate supplier without changing your default.
        </p>
      </div>
    );
  }

  if (activeSubScreen === 'materialParameters') {
    const handleSave = (e: React.FormEvent) => {
      e.preventDefault();
      for (const id of Object.keys(matDraft) as MaterialId[]) {
        const msg = validateMaterialParameters(matDraft[id]);
        if (msg) {
          setErr(`${id}: ${msg}`);
          return;
        }
      }
      updateMaterialParameters(matDraft);
      setActiveSubScreen('main');
    };

    return (
      <form onSubmit={handleSave} className="bg-white border border-slate-200 rounded-lg p-5 space-y-5">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Edit Material Parameters</h2>
            <p className="text-xs text-slate-500">Purchasing View | Policies | Material Parameters (Figure B.27, p. 304)</p>
          </div>
          <button
            type="button"
            onClick={() => setActiveModal({ type: 'help', topicId: 'purchasing' })}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-md"
          >
            <HelpCircle className="w-3.5 h-3.5 text-sky-700" />
            Help
          </button>
        </div>

        {err && (
          <div role="alert" className="px-3.5 py-2 text-xs text-red-800 bg-red-50 border border-red-200 rounded-md">
            {err}
          </div>
        )}

        <div className="overflow-x-auto border border-slate-200 rounded-md">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-700">
                <th className="py-2.5 px-3 font-semibold">Material</th>
                <th className="py-2.5 px-3 font-semibold">Max Level (Units)</th>
                <th className="py-2.5 px-3 font-semibold">Order Level / Reorder Point</th>
                <th className="py-2.5 px-3 font-semibold">Red Line Level</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {activeScenario.materials.map((m) => {
                const row = matDraft[m.id];
                return (
                  <tr key={m.id}>
                    <td className="py-2.5 px-3 font-bold text-slate-900">{m.id}</td>
                    <td className="py-2 px-3">
                      <input
                        type="number"
                        aria-label={`${m.id} Max Level`}
                        value={row.maxLevel}
                        onChange={(e) => {
                          setErr('');
                          setMatDraft((d) => ({
                            ...d,
                            [m.id]: { ...d[m.id], maxLevel: Number(e.target.value) || 0 },
                          }));
                        }}
                        className="w-32 px-2.5 py-1.5 font-mono-num text-right border border-slate-300 rounded"
                      />
                    </td>
                    <td className="py-2 px-3">
                      <input
                        type="number"
                        aria-label={`${m.id} Order Level`}
                        value={row.orderLevel}
                        onChange={(e) => {
                          setErr('');
                          setMatDraft((d) => ({
                            ...d,
                            [m.id]: { ...d[m.id], orderLevel: Number(e.target.value) || 0 },
                          }));
                        }}
                        className="w-32 px-2.5 py-1.5 font-mono-num text-right border border-slate-300 rounded"
                      />
                    </td>
                    <td className="py-2 px-3">
                      <input
                        type="number"
                        aria-label={`${m.id} Red Line Level`}
                        value={row.redLineLevel}
                        onChange={(e) => {
                          setErr('');
                          setMatDraft((d) => ({
                            ...d,
                            [m.id]: { ...d[m.id], redLineLevel: Number(e.target.value) || 0 },
                          }));
                        }}
                        className="w-32 px-2.5 py-1.5 font-mono-num text-right border border-slate-300 rounded"
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <p className="text-xs text-slate-600 leading-relaxed">
          When stock drops below <strong>Order Level</strong>, an automatic replenishment order is generated up to <strong>Max Level</strong>. When stock falls below <strong>Red Line Level</strong>, a Material Red Flag appears in the global Status Band.
        </p>

        <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
          <button
            type="button"
            onClick={() => setActiveSubScreen('main')}
            className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-sky-700 rounded-md hover:bg-sky-800"
          >
            <Save className="w-3.5 h-3.5" />
            OK / Save Material Parameters
          </button>
        </div>
      </form>
    );
  }

  return null;
};
