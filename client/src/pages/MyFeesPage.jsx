import React, { useEffect, useState } from "react";
import AppLayout from "../components/AppLayout";
import { getMyFees } from "../api";

export default function MyFeesPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await getMyFees();
        setData(res.data);
      } catch (err) {
        console.error(err);
        alert("Failed to load fee details");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto">
        <h1 className="text-xl font-semibold text-slate-900 mb-4">
          My Fees
        </h1>

        {loading ? (
          <p className="text-sm text-slate-500">Loading...</p>
        ) : !data ? (
          <p className="text-sm text-red-500">
            Could not load fee information.
          </p>
        ) : (
          <>
            {/* Summary */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-4">
              <p className="text-sm font-semibold text-slate-800 mb-1">
                Summary
              </p>
              <p className="text-xs text-slate-500 mb-3">
                {data.student.name}{" "}
                {data.student.className && (
                  <>
                    • Class{" "}
                    <span className="font-semibold text-slate-800">
                      {data.student.className}
                    </span>
                  </>
                )}
              </p>
              <div className="grid grid-cols-3 gap-3 text-sm">
                <div>
                  <p className="text-xs text-slate-500">Total due</p>
                  <p className="text-lg font-semibold text-slate-900">
                    ₹{data.totalDue}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Total paid</p>
                  <p className="text-lg font-semibold text-emerald-700">
                    ₹{data.totalPaid}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Outstanding</p>
                  <p className="text-lg font-semibold text-rose-700">
                    ₹{data.outstanding}
                  </p>
                </div>
              </div>
            </div>

            {/* Records */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4">
              <p className="text-sm font-semibold text-slate-800 mb-2">
                Fee records
              </p>

              {data.fees.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No fee records yet.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs md:text-sm">
                    <thead>
                      <tr className="bg-slate-50 text-slate-500">
                        <th className="text-left px-3 py-2 font-medium">
                          Academic year
                        </th>
                        <th className="text-left px-3 py-2 font-medium">
                          Term
                        </th>
                        <th className="text-left px-3 py-2 font-medium">
                          Due date
                        </th>
                        <th className="text-left px-3 py-2 font-medium">
                          Amount
                        </th>
                        <th className="text-left px-3 py-2 font-medium">
                          Paid
                        </th>
                        <th className="text-left px-3 py-2 font-medium">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.fees.map((f) => {
                        const statusColor =
                          f.status === "PAID"
                            ? "bg-emerald-50 text-emerald-700"
                            : f.status === "PARTIAL"
                            ? "bg-amber-50 text-amber-700"
                            : "bg-rose-50 text-rose-700";

                        return (
                          <tr
                            key={f.id}
                            className="border-t border-slate-50"
                          >
                            <td className="px-3 py-2">{f.academicYear}</td>
                            <td className="px-3 py-2">{f.term}</td>
                            <td className="px-3 py-2">
                              {f.dueDate
                                ? new Date(f.dueDate).toLocaleDateString()
                                : "-"}
                            </td>
                            <td className="px-3 py-2">₹{f.amountDue}</td>
                            <td className="px-3 py-2">₹{f.amountPaid}</td>
                            <td className="px-3 py-2">
                              <span
                                className={
                                  "inline-flex px-2 py-0.5 rounded-full text-[11px] font-medium " +
                                  statusColor
                                }
                              >
                                {f.status}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
}
